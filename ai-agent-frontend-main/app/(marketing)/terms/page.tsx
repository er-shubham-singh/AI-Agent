import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDocument, type LegalSection } from '@/components/shared/legal-document';
import { SUPPORT_EMAIL, supportMailto } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Terms and conditions',
  description:
    'The terms that apply when you use Nexora.ai: accounts, acceptable use, AI agents and their limits, your content, liability, and contact.',
};

const UPDATED = '30 November 2026';

const sections: LegalSection[] = [
  {
    id: 'the-service',
    title: 'The service',
    blocks: [
      {
        type: 'p',
        text: 'Nexora.ai (the "Platform") is a workspace where AI agents work customer support tickets and pull structured data out of documents, under human supervision. It lets you build workflows, run them, and watch every step as it happens.',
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

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms and conditions"
      updated={UPDATED}
      intro={
        <>
          <p>
            These terms govern your use of Nexora.ai. By creating an account or using the Platform
            you agree to them. If you do not agree, please do not use the Platform.
          </p>
          <p className="mt-3">
            Plain-language summary: you keep your data, we keep the service running, the agents are
            software that can be wrong, and a person approves anything risky.
          </p>
        </>
      }
      sections={sections}
      footer={
        <p>
          See also our{' '}
          <Link
            href="/privacy"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Privacy policy
          </Link>{' '}
          for what we collect and how to get it back or deleted. Or{' '}
          <a
            href={supportMailto('Terms and conditions question')}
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
