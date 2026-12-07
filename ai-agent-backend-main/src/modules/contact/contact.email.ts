/** The email the contact form sends to the team. */
export function contactMessageEmail(
  to: string,
  message: { name: string; email: string; subject: string; message: string },
) {
  const subject = `[Contact] ${message.subject}`;

  const text = [
    `Name: ${message.name}`,
    `Email: ${message.email}`,
    `Subject: ${message.subject}`,
    '',
    message.message,
  ].join('\n');

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f6f5f3;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1c1917;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #e7e5e4;overflow:hidden;">
      <div style="height:4px;background:linear-gradient(90deg,#7c3aed,#2563eb);"></div>
      <div style="padding:32px;">
        <h1 style="margin:0 0 20px;font-size:19px;line-height:1.3;font-weight:600;">${escapeHtml(message.subject)}</h1>
        <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.6;">
          <tr>
            <td style="padding:6px 12px 6px 0;color:#78716c;white-space:nowrap;vertical-align:top;">From</td>
            <td style="padding:6px 0;">${escapeHtml(message.name)}</td>
          </tr>
          <tr>
            <td style="padding:6px 12px 6px 0;color:#78716c;white-space:nowrap;vertical-align:top;">Email</td>
            <td style="padding:6px 0;"><a href="mailto:${escapeHtml(message.email)}" style="color:#7c3aed;">${escapeHtml(message.email)}</a></td>
          </tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#fafaf9;border:1px solid #e7e5e4;border-radius:12px;font-size:14px;line-height:1.7;white-space:pre-wrap;">${escapeHtml(message.message)}</div>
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
