import { Router } from 'express';
import { env } from '../../config/env';
import { contactLimiter } from '../../middleware/rate-limit';
import { sendMail } from '../../utils/mailer';
import { contactMessageEmail } from './contact.email';
import { ContactMessage } from './contact.model';
import { contactSchema } from './contact.schemas';

export const contactRouter = Router();

// Public endpoint (the contact form), so it is not behind authenticate.
contactRouter.post('/', contactLimiter, async (req, res) => {
  const { name, email, subject, message, website } = contactSchema.parse(req.body ?? {});

  // Spam trap field filled in: pretend it worked.
  if (website) {
    res.status(201).json({ ok: true });
    return;
  }

  await ContactMessage.create({ name, email, subject, message });

  // The message is saved either way, so a mail failure must not fail the
  // request. It falls back to the dashboard's contact list.
  const to = env.CONTACT_TO_EMAIL ?? env.MAIL_USER;
  if (to) {
    const sent = await sendMail(contactMessageEmail(to, { name, email, subject, message }));
    if (!sent) console.warn(`[contact] No email sent for the message from ${email}.`);
  } else {
    console.warn(`[contact] No email sent for the message from ${email}. No mail service is set up.`);
  }

  res.status(201).json({ ok: true });
});
