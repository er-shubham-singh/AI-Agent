import type { RequestHandler } from 'express';
import { env, isProd } from '../../config/env';
import { HttpError } from '../../utils/http-error';
import { sendMail } from '../../utils/mailer';
import { DUMMY_HASH, hashPassword, verifyPassword } from '../../utils/password';
import {
  buildMobileResetUrl,
  buildResetUrl,
  createResetToken,
  hashResetToken,
  resetTokenExpiry,
} from '../../utils/reset-token';
import { clearAuthCookie, setAuthCookie, signToken, wantsBearerToken } from '../../utils/token';
import { toPublicUser, User } from '../users/user.model';
import {
  changePasswordSchema,
  firebaseLoginSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.schemas';
import { verifyFirebaseIdToken } from './firebase-auth';
import { PasswordResetToken } from './password-reset.model';
import { resetPasswordEmail } from './reset-email';
import { logger } from '../../utils/logger';

export const register: RequestHandler = async (req, res) => {
  const { name, email, password } = registerSchema.parse(req.body);

  if (await User.exists({ email })) {
    throw HttpError.conflict('An account with this email already exists');
  }

  // The role is never taken from the request. Public sign-ups are always viewers.
  const user = await User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
    hasPassword: true,
    role: 'viewer',
  });

  // Sign the new account in straight away. Without this the client has to make
  // a second login request, which doubles the wait (two bcrypt operations).
  const token = signToken(String(user._id));
  setAuthCookie(res, token);
  res.status(201).json({
    user: toPublicUser(user),
    // Native clients have no cookie jar, so they get the token in the body.
    ...(wantsBearerToken(req) ? { token } : {}),
  });
};

export const login: RequestHandler = async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await User.findOne({ email }).select('+passwordHash');
  // Always run one bcrypt comparison, even for unknown emails, so timing reveals nothing.
  const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (user && !user.passwordHash) {
    throw HttpError.unauthorized(
      'This account uses Google sign-in. Continue with Google or reset your password.',
    );
  }
  if (!user || !valid) throw HttpError.unauthorized('Invalid email or password');

  const token = signToken(String(user._id));
  setAuthCookie(res, token);
  res.json({
    user: toPublicUser(user),
    // Native clients have no cookie jar, so they get the token in the body.
    ...(wantsBearerToken(req) ? { token } : {}),
  });
};

export const firebaseLogin: RequestHandler = async (req, res) => {
  const { idToken } = firebaseLoginSchema.parse(req.body);
  if (!env.FIREBASE_PROJECT_ID) {
    throw new HttpError(
      503,
      'Google sign-in is not configured on the server (FIREBASE_PROJECT_ID is missing).',
    );
  }

  const verified = await verifyFirebaseIdToken(idToken, env.FIREBASE_PROJECT_ID);

  let user = await User.findOne({
    $or: [{ firebaseUid: verified.uid }, { email: verified.email }],
  }).select('+passwordHash');

  if (user) {
    let dirty = false;
    if (!user.firebaseUid) {
      user.firebaseUid = verified.uid;
      dirty = true;
    }
    if (!user.avatarFileId && verified.picture && user.externalAvatarUrl !== verified.picture) {
      user.externalAvatarUrl = verified.picture;
      dirty = true;
    }
    if (dirty) await user.save();
  } else {
    // Public Google sign-ups always start as viewers, just like email sign-ups.
    user = await User.create({
      name: verified.name,
      email: verified.email,
      firebaseUid: verified.uid,
      authProvider: 'google',
      hasPassword: false,
      externalAvatarUrl: verified.picture ?? undefined,
      role: 'viewer',
    });
  }

  const token = signToken(String(user._id));
  setAuthCookie(res, token);
  res.json({
    user: toPublicUser(user),
    ...(wantsBearerToken(req) ? { token } : {}),
  });
};

export const logout: RequestHandler = (_req, res) => {
  clearAuthCookie(res);
  res.status(204).end();
};

export const changePassword: RequestHandler = async (req, res) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

  const user = await User.findById(req.user?.id).select('+passwordHash');
  if (!user) throw HttpError.unauthorized();

  if (user.passwordHash) {
    if (!currentPassword) {
      throw HttpError.badRequest('Current password is required');
    }

    // Always run a comparison so a wrong password is not answered any faster.
    const valid = await verifyPassword(currentPassword, user.passwordHash);
    // 400, not 401: a 401 makes the frontend treat the session as expired and sign the user out.
    if (!valid) throw HttpError.badRequest('Current password is incorrect');

    if (await verifyPassword(newPassword, user.passwordHash)) {
      throw HttpError.badRequest('New password must be different from the current one');
    }
  }

  user.passwordHash = await hashPassword(newPassword);
  user.hasPassword = true;
  await user.save();

  res.status(204).end();
};

export const me: RequestHandler = (req, res) => {
  res.json({ user: req.user });
};

/**
 * Starts a password reset. The answer is the same whether or not the address has
 * an account, so this endpoint cannot be used to find out who is registered.
 */
export const forgotPassword: RequestHandler = async (req, res) => {
  const { email } = forgotPasswordSchema.parse(req.body);

  const user = await User.findOne({ email });
  let resetUrl: string | undefined;
  let mobileResetUrl: string | null = null;
  let emailed = false;

  if (user) {
    // A new request replaces any earlier one, so only the newest link works.
    await PasswordResetToken.deleteMany({ userId: user._id });

    const { token, tokenHash } = createResetToken();
    await PasswordResetToken.create({
      userId: user._id,
      tokenHash,
      expiresAt: resetTokenExpiry(),
    });

    resetUrl = buildResetUrl(token);
    mobileResetUrl = buildMobileResetUrl(token);
    const mail = resetPasswordEmail(user.email, user.name, resetUrl, mobileResetUrl);

    if (isProd) {
      // Send in the background. A slow or blocked mail server can then never hold the
      // request open, and the response time no longer reveals whether the account exists.
      // The link itself is never logged: anyone who can read the logs could use it.
      void sendMail(mail)
        .then((sent) => {
          if (!sent) logger.warn({ userId: String(user._id) }, 'Password reset email could not be sent');
        })
        .catch((err) => logger.error({ err, userId: String(user._id) }, 'Password reset email failed'));
    } else {
      // Local development: race mail sending against a 5s cap so slow/blocked SMTP
      // never stalls the request past the client timeout; always return resetUrl.
      emailed = await Promise.race([
        sendMail(mail),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 5_000)),
      ]);
      if (!emailed) console.warn(`[password-reset] No email sent to ${email}. Reset link: ${resetUrl}`);
    }
  }

  // Outside production, return the link only when email delivery did not succeed,
  // so local testing without a mailbox works while real emailed tokens stay private.
  res.status(202).json({
    ok: true,
    ...(isProd
      ? {}
      : {
          resetUrl: emailed ? null : (resetUrl ?? null),
          mobileResetUrl: emailed ? null : mobileResetUrl,
          emailed,
        }),
  });
};

/** Sets a new password from a reset link. The link only works once. */
export const resetPassword: RequestHandler = async (req, res) => {
  const { token, password } = resetPasswordSchema.parse(req.body);

  const record = await PasswordResetToken.findOne({ tokenHash: hashResetToken(token) });
  if (!record) throw HttpError.badRequest('This reset link is invalid.');
  if (record.usedAt) throw HttpError.badRequest('This reset link has already been used.');
  if (record.expiresAt.getTime() <= Date.now()) {
    throw HttpError.badRequest('This reset link has expired. Request a new one.');
  }

  const user = await User.findById(record.userId).select('+passwordHash');
  if (!user) {
    // The link is still good, so it is given back.
    await PasswordResetToken.updateOne({ _id: record._id }, { $unset: { usedAt: 1 } });
    throw HttpError.badRequest('This reset link is no longer valid.');
  }

  // Claim the link before the password is stored. The claim is atomic, so two
  // requests with the same link cannot both use it: only the first one finds
  // the record that is still unused.
  const claimed = await PasswordResetToken.findOneAndUpdate(
    { _id: record._id, usedAt: { $exists: false } },
    { $set: { usedAt: new Date() } },
    { returnDocument: 'after' },
  );
  if (!claimed) throw HttpError.badRequest('This reset link has already been used.');

  try {
    user.passwordHash = await hashPassword(password);
    user.hasPassword = true;
    await user.save();
  } catch (err) {
    // The password was not stored, so the link is still good.
    await PasswordResetToken.updateOne({ _id: record._id }, { $unset: { usedAt: 1 } });
    throw err;
  }

  res.status(204).end();
};

const ALLOWED_MOBILE_REDIRECT_PREFIXES = [
  'exp://',
  'exps://',
  'bookmywarehouse://',
  'http://localhost',
  'http://127.0.0.1',
];

function parseSafeMobileRedirect(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 512) return null;
  const lower = trimmed.toLowerCase();
  if (!ALLOWED_MOBILE_REDIRECT_PREFIXES.some((prefix) => lower.startsWith(prefix))) {
    return null;
  }
  return trimmed;
}

/**
 * Browser handoff endpoint for native mobile Google Sign-In via expo-web-browser.
 * Serves the Firebase Google auth bridge when web SDK keys are configured on the
 * backend, otherwise forwards to the frontend /mobile-google bridge page.
 */
export const mobileGooglePage: RequestHandler = (req, res) => {
  const redirect = parseSafeMobileRedirect(req.query.redirect);
  if (!redirect) {
    throw HttpError.badRequest('A valid mobile redirect URL is required.');
  }

  const hasFirebaseWebConfig = Boolean(
    env.FIREBASE_API_KEY &&
      env.FIREBASE_AUTH_DOMAIN &&
      env.FIREBASE_PROJECT_ID &&
      env.FIREBASE_APP_ID,
  );

  if (!hasFirebaseWebConfig) {
    const clientOrigin = (env.CLIENT_ORIGIN.split(',')[0] ?? '').trim().replace(/\/+$/, '');
    if (!clientOrigin) {
      throw new HttpError(
        503,
        'Google mobile bridge is not configured yet (set CLIENT_ORIGIN or FIREBASE_* web keys).',
      );
    }
    res.redirect(302, `${clientOrigin}/mobile-google?redirect=${encodeURIComponent(redirect)}`);
    return;
  }

  const configJson = JSON.stringify({
    apiKey: env.FIREBASE_API_KEY,
    authDomain: env.FIREBASE_AUTH_DOMAIN,
    projectId: env.FIREBASE_PROJECT_ID,
    ...(env.FIREBASE_STORAGE_BUCKET ? { storageBucket: env.FIREBASE_STORAGE_BUCKET } : {}),
    ...(env.FIREBASE_MESSAGING_SENDER_ID
      ? { messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID }
      : {}),
    appId: env.FIREBASE_APP_ID,
    ...(env.FIREBASE_MEASUREMENT_ID ? { measurementId: env.FIREBASE_MEASUREMENT_ID } : {}),
  });
  const redirectJson = JSON.stringify(redirect);

  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' https://www.gstatic.com https://apis.google.com https://*.firebaseapp.com https://accounts.google.com; script-src 'self' 'unsafe-inline' https://www.gstatic.com https://apis.google.com; style-src 'self' 'unsafe-inline'; connect-src *; frame-src https://*.firebaseapp.com https://accounts.google.com;",
  );
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Sign in with Google · Nexora.ai</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#fdf7f7;color:#1f1415}
    .card{width:100%;max-width:380px;background:#fffdfd;border:1px solid #e5d8d8;border-radius:24px;padding:28px;text-align:center;box-shadow:0 16px 40px rgba(179,59,117,.12)}
    h1{margin:0 0 8px;font-size:20px}
    p{margin:0 0 20px;font-size:14px;color:#6b5c5d;line-height:1.45}
    button{width:100%;display:inline-flex;align-items:center;justify-content:center;gap:10px;border:1px solid #e5d8d8;background:#fff;color:#1f1415;border-radius:999px;padding:13px 18px;font-size:15px;font-weight:600;cursor:pointer}
    button:disabled{opacity:.6;cursor:wait}
    .err{margin-top:14px;color:#c90d23;font-size:13px;display:none}
  </style>
</head>
<body>
  <div class="card">
    <h1>Continue with Google</h1>
    <p id="status">Tap below to choose your Google account and return to the app.</p>
    <button id="btn" type="button">Continue with Google</button>
    <div id="err" class="err"></div>
  </div>
  <script type="module">
    import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
    import { GoogleAuthProvider, getAuth, getRedirectResult, signInWithPopup, signInWithRedirect } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';

    const redirectUri = ${redirectJson};
    const app = initializeApp(${configJson});
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    const btn = document.getElementById('btn');
    const status = document.getElementById('status');
    const errEl = document.getElementById('err');

    function finishWithToken(idToken) {
      const sep = redirectUri.includes('?') ? '&' : '?';
      window.location.replace(redirectUri + sep + 'idToken=' + encodeURIComponent(idToken));
    }

    function showError(msg) {
      errEl.textContent = msg;
      errEl.style.display = 'block';
      btn.disabled = false;
      btn.textContent = 'Continue with Google';
    }

    getRedirectResult(auth)
      .then(async (res) => {
        if (res && res.user) {
          status.textContent = 'Signed in. Returning to the app...';
          btn.disabled = true;
          finishWithToken(await res.user.getIdToken());
        }
      })
      .catch((e) => showError(e?.message || 'Google sign-in failed.'));

    btn.addEventListener('click', async () => {
      errEl.style.display = 'none';
      btn.disabled = true;
      btn.textContent = 'Connecting...';
      try {
        const res = await signInWithPopup(auth, provider);
        status.textContent = 'Signed in. Returning to the app...';
        finishWithToken(await res.user.getIdToken());
      } catch (e) {
        const code = e?.code;
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
          await signInWithRedirect(auth, provider);
          return;
        }
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
          showError('Sign-in was cancelled. Tap to try again.');
          return;
        }
        showError(e?.message || 'Google sign-in failed.');
      }
    });
  </script>
</body>
</html>`);
};