export const chatRoles = ['user', 'assistant'] as const;
export type ChatRole = (typeof chatRoles)[number];

export type ChatConversation = {
  id: string;
  title: string;
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string; // ISO date
};

export type ChatConversationDetail = {
  conversation: ChatConversation;
  messages: ChatMessage[];
};

/** The events the API sends while it streams an answer. */
export type ChatStreamEvent =
  | { type: 'user_message'; message: ChatMessage }
  | { type: 'delta'; text: string }
  | { type: 'tool'; name: string }
  | { type: 'done'; message: ChatMessage; conversation: ChatConversation }
  | { type: 'error'; message: string };

/** Turns the tool name the API sends into something a person can read. */
export const chatToolLabels: Record<string, string> = {
  get_overview: 'Checking the workspace',
  list_tickets: 'Looking at the tickets',
  get_ticket: 'Reading the ticket',
  list_runs: 'Looking at the agent runs',
  list_workflows: 'Looking at the workflows',
  list_extractions: 'Looking at the extractions',
};

export function chatToolLabel(name: string) {
  return chatToolLabels[name] ?? 'Looking something up';
}
