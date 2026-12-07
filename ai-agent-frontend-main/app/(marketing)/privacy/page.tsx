import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDocument, type LegalSection } from '@/components/shared/legal-document';
import { SUPPORT_EMAIL, supportMailto } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description:
    'What Nexora.ai collects, why we collect it, who else sees it, how long we keep it, and the rights you have over your data.',
};

const UPDATED = '30 November 2026';

const sections: LegalSection[] = [
  {
    id: 'who-we-are',
    title: 'Who we are',
    blocks: [
      {
        type: 'p',
        text: 'This policy explains what Nexora.ai collects, why we collect it, who else sees it, and what you can ask us to do with it. It covers the app and the public pages on the same address.',
      },
      {
        type: 'p',
        text: 'If you have read our terms, you will know that this is a tool for running AI agents under human supervision. The details below describe what that actually involves.',
      },
    ],
  },
  {
    id: 'what-we-collect',
    title: 'What we collect',
    blocks: [
      {
        type: 'p',
        text: 'We only collect what the Platform needs to work, and what you choose to give it.',
      },
      {
        type: 'h3',
        text: 'Account information',
      },
      {
        type: 'p',
        text: 'Your name, email address, role, and a hashed password. Your password is never stored — we keep only a one-way hash of it, so we cannot read it and cannot send it back to you.',
      },
      {
        type: 'h3',
        text: 'Your session',
      },
      {
        type: 'p',
        text: 'Signing in sets a single cookie named "token". It holds a signed session reference, expires after seven days, and is marked httpOnly so scripts in your browser cannot read it. It exists only to keep you signed in.',
      },
      {
        type: 'h3',
        text: 'Workspace content',
      },
      {
        type: 'p',
        text: 'The tickets you create, the workflows and agent prompts you write, the runs those workflows produce, every tool output, and each approval or rejection a person made. This is the working record of the Platform, and it is what the audit trail is built from.',
      },
      {
        type: 'h3',
        text: 'Uploaded documents',
      },
      {
        type: 'p',
        text: 'A document you upload is processed to extract fields from it. In this version the file itself is not kept after processing — only the extracted fields and the file name and size are stored.',
      },
      {
        type: 'h3',
        text: 'Role requests',
      },
      {
        type: 'p',
        text: 'If you ask for a different role, we record the role you asked for, any note you add, who approved or rejected it, and when. The request itself, and the resulting role, are part of the account record.',
      },
    ],
  },
  {
    id: 'how-we-use-it',
    title: 'How we use it',
    blocks: [
      {
        type: 'ul',
        items: [
          'To run the Platform: sign you in, execute your runs, show you your workspace, and enforce the permissions attached to your role.',
          'To send a password reset link, and to answer you when you get in touch.',
          'To keep the service safe and working: server logs, rate limiting, and investigating misuse.',
          'To see, in aggregate, which features get used, so we can improve them.',
        ],
      },
      {
        type: 'p',
        text: 'We do not use your workspace content to train models, and we do not sell your data to anyone.',
      },
    ],
  },
  {
    id: 'ai-and-model-providers',
    title: 'AI agents and model providers',
    blocks: [
      {
        type: 'p',
        text: 'To produce a step, the prompt and the surrounding run context are sent over the network to a third-party language model provider — by default a hosted provider such as Groq. That provider processes the data under its own terms and privacy policy, and we rely on it to do so on our instructions.',
      },
      {
        type: 'p',
        text: 'This has a practical consequence: if you put confidential or personal information into a prompt or a ticket, it is passed to that provider. Only put in what you are allowed to share. If your organisation requires a particular provider, region or retention policy, contact us and we will help you configure it.',
      },
      {
        type: 'p',
        text: 'If you configure your own model provider, that provider receives the data instead.',
      },
    ],
  },
  {
    id: 'cookies-and-local-storage',
    title: 'Cookies and local storage',
    blocks: [
      {
        type: 'ul',
        items: [
          'One cookie: the session cookie described above, needed to keep you signed in.',
          'Your theme choice, which notifications you have already read, and your assistant chat history are kept in your browser’s local storage. They stay on your device, are not sent to us, and you can clear them at any time.',
        ],
      },
      {
        type: 'p',
        text: 'We do not use advertising cookies, cross-site trackers, or third-party analytics cookies.',
      },
    ],
  },
  {
    id: 'who-we-share-it-with',
    title: 'Who we share it with',
    blocks: [
      {
        type: 'p',
        text: 'We share data only with the service providers that run the Platform for us: the cloud host, the database provider, the email provider, and the model provider. They act on our instructions and are not allowed to use your data for their own purposes.',
      },
      {
        type: 'p',
        text: 'We do not sell your data, and we do not share it for anyone else’s advertising. We may disclose data where the law requires it, or where we need to do so to protect the rights and safety of the Platform, our users, or the public.',
      },
    ],
  },
  {
    id: 'retention',
    title: 'How long we keep it',
    blocks: [
      {
        type: 'ul',
        items: [
          'Account and workspace data: for as long as your account is open, then deleted within 30 days of closure, unless you ask us to keep it for longer.',
          'Server logs: 30 days.',
          'Password reset tokens: 30 minutes, after which the link cannot be used.',
          'Contact form messages: while we are dealing with them, then deleted within 12 months.',
        ],
      },
    ],
  },
  {
    id: 'security',
    title: 'How we protect it',
    blocks: [
      {
        type: 'ul',
        items: [
          'Passwords are hashed with bcrypt and never stored in plain text.',
          'The session cookie is httpOnly, so scripts cannot read it, and is marked Secure in production.',
          'Permissions are checked on the server for every request. Hiding a button in the interface is a convenience, not the protection.',
          'Access to the workspace is limited by role, and every approval is recorded.',
        ],
      },
      {
        type: 'p',
        text: 'No system is perfectly secure. If a breach affects your data, we will tell you and the other affected users, and we will tell you what we did about it.',
      },
    ],
  },
  {
    id: 'international-transfers',
    title: 'Data held outside your country',
    blocks: [
      {
        type: 'p',
        text: 'Our providers may process data in countries other than your own. Where that happens, we rely on the standard contractual protections that come with those services. If you need data to stay in a particular region, ask us before you put it in.',
      },
    ],
  },
  {
    id: 'your-rights',
    title: 'Your rights',
    blocks: [
      {
        type: 'p',
        text: 'You can ask us to:',
      },
      {
        type: 'ul',
        items: [
          'give you a copy of the data we hold about you',
          'correct anything that is wrong',
          'delete your account and its data',
          'export your workspace so you can keep it',
          'object to, or restrict, certain uses of your data',
          'withdraw your consent where we relied on it',
          'complain to your data protection authority',
        ],
      },
      {
        type: 'p',
        text: 'Email us and we will deal with it. We answer within 30 days, and we will not charge you for making a request.',
      },
    ],
  },
  {
    id: 'children',
    title: 'Children',
    blocks: [
      {
        type: 'p',
        text: 'The Platform is a business tool and is not directed at children under 18. We do not knowingly collect data from children. If you think a child has given us personal information, tell us and we will delete it.',
      },
    ],
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    blocks: [
      {
        type: 'p',
        text: 'We will update this page and change the date at the top when we make a change. Material changes are announced in the app and by email to account holders.',
      },
    ],
  },
  {
    id: 'contact',
    title: 'Contact',
    blocks: [
      {
        type: 'p',
        text: 'For any privacy question, to make a request, or to reach the person who looks after this policy:',
      },
      {
        type: 'ul',
        items: [SUPPORT_EMAIL],
      },
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy policy"
      updated={UPDATED}
      intro={
        <>
          <p>
            This policy explains what Nexora.ai collects, why, who else sees it, and what you can
            ask us to do about it.
          </p>
          <p className="mt-3">
            Plain-language summary: we keep your account, your workspace and an audit trail; we pass
            prompts to a model provider so agents can work; we sell nothing; and you can ask us for
            a copy or for deletion at any time.
          </p>
        </>
      }
      sections={sections}
      footer={
        <p>
          See also our{' '}
          <Link href="/terms" className="font-medium text-foreground underline underline-offset-4">
            Terms and conditions
          </Link>{' '}
          for the rules that apply to your use of the Platform. Or{' '}
          <a
            href={supportMailto('Privacy question')}
            className="font-medium text-foreground underline underline-offset-4"
          >
            email us
          </a>
          .
        </p>
      }
    />
  );
}
