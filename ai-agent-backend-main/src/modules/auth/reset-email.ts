/** The password reset email, in plain text and in HTML. */
export function resetPasswordEmail(
  to: string,
  name: string,
  resetUrl: string,
  mobileUrl?: string | null,
) {
  const subject = 'Reset your AI Agent Platform password';

  const text = [
    `Hi ${name},`,
    '',
    'Someone asked to reset the password for your AI Agent Platform account.',
    'Open the link below to choose a new password:',
    '',
    resetUrl,
    ...(mobileUrl ? ['', 'Or open the link in the mobile app:', '', mobileUrl] : []),
    '',
    'The link expires in 30 minutes and can only be used once.',
    '',
    'If you did not ask for this, ignore this email. Your password stays as it is.',
  ].join('\n');

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f6f5f3;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1c1917;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #e7e5e4;overflow:hidden;">
      <div style="height:4px;background:linear-gradient(90deg,#7c3aed,#2563eb);"></div>
      <div style="padding:32px;">
        <h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;font-weight:600;">Reset your password</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#44403c;">
          Hi ${escapeHtml(name)}, someone asked to reset the password for your AI Agent Platform account.
        </p>
        <p style="margin:0 0 24px;">
          <a href="${resetUrl}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;font-size:15px;font-weight:500;padding:12px 22px;border-radius:10px;">Choose a new password</a>
        </p>
        <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#78716c;">
          Or paste this link into your browser:
        </p>
        <p style="margin:0 0 24px;font-size:13px;line-height:1.6;word-break:break-all;">
          <a href="${resetUrl}" style="color:#7c3aed;">${resetUrl}</a>
        </p>
        ${
          mobileUrl
            ? `<p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#78716c;">
          Or open it in the mobile app:
        </p>
        <p style="margin:0 0 24px;font-size:13px;line-height:1.6;word-break:break-all;">
          <a href="${mobileUrl}" style="color:#7c3aed;">${mobileUrl}</a>
        </p>`
            : ''
        }
        <p style="margin:0;font-size:13px;line-height:1.6;color:#78716c;">
          The link expires in 30 minutes and can only be used once. If you did not ask for this, ignore this email. Your password stays as it is.
        </p>
      </div>
      <div style="padding:16px 32px;background:#fafaf9;border-top:1px solid #e7e5e4;font-size:12px;color:#a8a29e;">
        AI Agent Platform &middot; Sent to ${escapeHtml(to)}
      </div>
    </div>
  </body>
</html>`;

  return { to, subject, text, html };
}

/** Keeps a name or address from breaking out of the HTML. */
function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
