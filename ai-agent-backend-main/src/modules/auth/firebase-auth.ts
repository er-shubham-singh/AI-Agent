import jwt from 'jsonwebtoken';
import { HttpError } from '../../utils/http-error';

const CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

let certCache: CertCache | null = null;

function parseMaxAge(cacheControl: string | null): number {
  const match = cacheControl?.match(/max-age=(\d+)/i);
  const seconds = match ? Number(match[1]) : 3600;
  return Number.isFinite(seconds) && seconds > 0 ? seconds : 3600;
}

async function getFirebaseCerts(forceRefresh = false): Promise<Record<string, string>> {
  if (!forceRefresh && certCache && Date.now() < certCache.expiresAt) {
    return certCache.certs;
  }

  const res = await fetch(CERTS_URL);
  if (!res.ok) {
    throw new HttpError(503, 'Could not fetch Firebase signing certificates.');
  }
  const certs = (await res.json()) as Record<string, string>;
  const maxAgeMs = parseMaxAge(res.headers.get('cache-control')) * 1000;
  certCache = { certs, expiresAt: Date.now() + maxAgeMs };
  return certs;
}

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  name: string;
  picture: string | null;
}

/**
 * Verifies a Firebase ID token against Google's public RS256 certificates
 * and validates issuer, audience, subject, and verified email claims.
 */
export async function verifyFirebaseIdToken(
  idToken: string,
  projectId: string,
): Promise<VerifiedFirebaseUser> {
  const decoded = jwt.decode(idToken, { complete: true });
  const kid =
    decoded && typeof decoded === 'object' && decoded.header && typeof decoded.header.kid === 'string'
      ? decoded.header.kid
      : null;
  const alg =
    decoded && typeof decoded === 'object' && decoded.header && typeof decoded.header.alg === 'string'
      ? decoded.header.alg
      : null;

  if (!kid || alg !== 'RS256') {
    throw HttpError.unauthorized('Invalid Google sign-in token.');
  }

  let certs = await getFirebaseCerts();
  if (!certs[kid]) {
    certs = await getFirebaseCerts(true);
  }
  const cert = certs[kid];
  if (!cert) {
    throw HttpError.unauthorized('Google sign-in token key is no longer valid.');
  }

  let payload: jwt.JwtPayload;
  try {
    const verified = jwt.verify(idToken, cert, {
      algorithms: ['RS256'],
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
    });
    if (typeof verified === 'string') {
      throw new Error('Unexpected token payload');
    }
    payload = verified;
  } catch {
    throw HttpError.unauthorized('Google sign-in session expired or is invalid. Try again.');
  }

  const uid = typeof payload.sub === 'string' ? payload.sub.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const emailVerified = payload.email_verified === true;
  const authTime = typeof payload.auth_time === 'number' ? payload.auth_time : 0;

  if (!uid || uid.length > 128) {
    throw HttpError.unauthorized('Invalid Google account identifier.');
  }
  if (authTime > Math.floor(Date.now() / 1000) + 60) {
    throw HttpError.unauthorized('Invalid Google sign-in timestamp.');
  }
  if (!email || !emailVerified) {
    throw HttpError.unauthorized('Your Google account must have a verified email address.');
  }

  const rawName = typeof payload.name === 'string' ? payload.name.trim() : '';
  const fallbackName = email.split('@')[0] || 'User';
  const name = (rawName.length >= 2 ? rawName : fallbackName.padEnd(2, '_')).slice(0, 80);

  const rawPicture = typeof payload.picture === 'string' ? payload.picture.trim() : '';
  const picture =
    rawPicture && rawPicture.length <= 512 && /^https:\/\//i.test(rawPicture)
      ? rawPicture
      : null;

  return { uid, email, name, picture };
}
