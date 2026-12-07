import { MessageSquare, ShieldCheck, Sparkles } from 'lucide-react';

import { ChatWorkspace } from '@/components/chat/chat-workspace';
import { PageGuide } from '@/components/layout/page-guide';
import { PageHeader } from '@/components/layout/page-header';

export default function ChatPage() {
  return (
    <>
      <PageHeader
        icon={MessageSquare}
        title="AI assistant"
        description="Ask anything about your workspace. The assistant reads the live tickets, runs, workflows, and extractions before it answers."
      />
      <PageGuide
        steps={[
          {
            icon: Sparkles,
            title: 'Ask in your own words',
            description: 'A plain question is enough. The assistant works out which records it needs.',
          },
          {
            icon: ShieldCheck,
            title: 'Read-only by design',
            description: 'The assistant can look at your data but never change it. Every action stays yours.',
          },
          {
            icon: MessageSquare,
            title: 'Every chat is saved',
            description: 'Chats are kept per person, so you can pick up where you left off.',
          },
        ]}
      />
      <ChatWorkspace />
    </>
  );
}
