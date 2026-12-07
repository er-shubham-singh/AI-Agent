import { SUPPORT_EMAIL } from './contact';

export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] };

export type LegalSection = {
  id: string;
  title: string;
  blocks: LegalBlock[];
};

export const TERMS_UPDATED = '30 November 2026';
export const PRIVACY_UPDATED = '30 November 2026';

export const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'the-service',
    title: 'The service',
    blocks: [
      {
        type: 'p',
        text: 'The AI Agent Platform (the "Platform") is a workspace where AI agents work customer support tickets and pull structured data out of documents, under human supervision. It lets you build workflows, run them, and watch every step as it happens.',
      },
      {
        type: 'p',
        text: 'A workflow is an ordered list of agents. Each agent has a role, a set of instructions, and only the tools it needs. When you start a run, the platform works through the steps one at a time. Before a step that could change money or contact a customer, the run pauses and waits for a person to approve or reject it. Every decision is written to the run history.',
      },
      {
        type: 'p',
        text: 'What you can do depends on your role. Viewers read, agents operate the workspace, and admins manage people and workflows. These permissions are enforced by the server on every request, not just hidden in the interface.',
      },
    ],
  },
  {
    id: 'your-account',
    title: 'Your account',
    blocks: [
      {
        type: 'p',
        text: 'One person, one account. Please do not share your login with anyone, and do not create accounts on behalf of other people without their agreement.',
      },
      {
        type: 'p',
        text: 'You are responsible for everything that happens under your account, so keep your password to yourself and tell us promptly if you think someone else has access. You can change your password from Settings, and request a password reset from the sign-in page if you forget it.',
      },
      {
        type: 'p',
        text: 'New accounts start as viewers. If you need a different role, use the "Request role" button and an admin will approve or decline it. Your current role stays in place until they do.',
      },
    ],
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    blocks: [
      {
        type: 'p',
        text: 'You agree not to use the Platform:',
      },
      {
        type: 'ul',
        items: [
          'for anything unlawful, or in a way that infringes someone else’s rights',
          'to send or store content you do not have the right to use',
          'to reach into another person’s workspace, probe the service for weaknesses without our written permission, or work around the rate limits',
          'to send unsolicited bulk email, or to make decisions about people with no human in the loop',
          'to upload documents you are not entitled to process',
        ],
      },
      {
        type: 'p',
        text: 'We may suspend an account that breaks these rules, or that puts the Platform, another user, or a third party at risk. If we do, we will tell you why.',
      },
    ],
  },
  {
    id: 'ai-agents',
    title: 'AI agents, and what they are not',
    blocks: [
      {
        type: 'p',
        text: 'The agents are software. What they produce is a proposal, not a decision.',
      },
      {
        type: 'ul',
        items: [
          'A language model can be wrong, out of date, or confidently mistaken. Treat every proposal as a draft written by a fast but fallible colleague, and read it before you approve it.',
          'The run history records which agent acted, which tool it used, how long it took and who approved it. That is an audit trail of what happened, not a guarantee that it was right.',
          'In this version, actions that would move money or send email are simulated after approval. Nothing is charged and no message reaches a customer. Do not rely on the Platform to move funds or contact anyone until it tells you that it does.',
          'The agents act on the tools you give them. Review the permissions and prompts in your workflows before you run them on real work.',
        ],
      },
    ],
  },
  {
    id: 'your-content',
    title: 'Your content',
    blocks: [
      {
        type: 'p',
        text: 'You keep ownership of the tickets, documents, prompts, workflows and everything else you put into the Platform. You give us a licence to host, copy, transmit and display that content, but only as far as it takes to run the Platform for you.',
      },
      {
        type: 'p',
        text: 'You are responsible for having the right to process the personal data of anyone whose information you put in. If you upload a customer list, you are telling us you are allowed to.',
      },
    ],
  },
  {
    id: 'third-party-services',
    title: 'Third-party services',
    blocks: [
      {
        type: 'p',
        text: 'We use third parties to run the Platform: a cloud host, a database provider, an email provider, and a hosted language model provider. When an agent works a step, the prompt and the surrounding run context are sent to the model provider to produce that step. The Privacy policy explains what that means for your data.',
      },
      {
        type: 'p',
        text: 'These providers are not parties to these terms. If you configure your own model provider, it — and not the default one — receives the data.',
      },
    ],
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual property',
    blocks: [
      {
        type: 'p',
        text: 'The Platform, its name, code, design and documentation belong to us. Your workflows, prompts and documents belong to you.',
      },
      {
        type: 'p',
        text: 'If you send us feedback or ideas, you allow us to use them without restriction or payment, and without owing you anything for them.',
      },
    ],
  },
  {
    id: 'confidentiality',
    title: 'Confidentiality',
    blocks: [
      {
        type: 'p',
        text: 'Each of us keeps the other’s non-public information confidential and uses it only for the Platform. This obligation lasts for as long as the information is non-public.',
      },
    ],
  },
  {
    id: 'termination',
    title: 'Ending the agreement',
    blocks: [
      {
        type: 'p',
        text: 'You can close your account at any time by emailing us. We can close or suspend an account that breaks these terms, or that risks the Platform or its users.',
      },
      {
        type: 'p',
        text: 'When an account closes, we keep the data for a short period so you can export it, and then delete it as described in the Privacy policy.',
      },
    ],
  },
  {
    id: 'disclaimers',
    title: 'No warranties',
    blocks: [
      {
        type: 'p',
        text: 'The Platform is provided "as is". We do not promise that it will be uninterrupted, error-free, or that agent output will be accurate or fit for a particular purpose. You are responsible for checking what the agents produce, and for the decisions your team takes from it.',
      },
    ],
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    blocks: [
      {
        type: 'p',
        text: 'To the extent the law allows, we are not liable for indirect or consequential loss, or for loss of profit, revenue, data or goodwill, arising from your use of the Platform.',
      },
      {
        type: 'p',
        text: 'Nothing in these terms excludes liability that cannot be excluded by law, including liability for fraud, or for death or personal injury caused by negligence.',
      },
    ],
  },
  {
    id: 'indemnity',
    title: 'Indemnity',
    blocks: [
      {
        type: 'p',
        text: 'You agree to indemnify us against claims, damages and reasonable costs arising from your content, your use of the Platform, or your breach of these terms.',
      },
    ],
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    blocks: [
      {
        type: 'p',
        text: 'We may update these terms as the Platform changes. The "last updated" date at the top changes whenever we do, and we will tell you about material changes by email or in the app. Continuing to use the Platform after a change means you accept it.',
      },
    ],
  },
  {
    id: 'governing-law',
    title: 'Governing law',
    blocks: [
      {
        type: 'p',
        text: 'These terms are governed by the laws of India, and the courts of India have exclusive jurisdiction. If you use the Platform from somewhere else, contact us and we will tell you how the terms apply where you are.',
      },
    ],
  },
  {
    id: 'contact',
    title: 'Contact',
    blocks: [
      {
        type: 'p',
        text: 'Questions about these terms, or a problem with your account? Email us and a person will answer.',
      },
      {
        type: 'ul',
        items: [SUPPORT_EMAIL],
      },
    ],
  },
];

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'who-we-are',
    title: 'Who we are',
    blocks: [
      {
        type: 'p',
        text: 'This policy explains what the AI Agent Platform collects, why we collect it, who else sees it, and what you can ask us to do with it. It covers the app and the public pages on the same address.',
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
