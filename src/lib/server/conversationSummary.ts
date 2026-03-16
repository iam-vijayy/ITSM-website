/**
 * conversationSummary.ts
 *
 * Context-window optimiser — no extra AI call needed.
 *
 * Strategy:
 *  - Send the last MAX_RECENT messages verbatim as live context.
 *  - Condense older messages into a compact text summary injected
 *    into the system prompt.
 *
 * Token savings example:
 *   40 msgs × ~80 tokens = 3,200 tokens  →  compressed to ~150 tokens
 */

export interface ChatMessage {
    role: string;
    content: string;
}

/** How many recent messages to send verbatim to the model. */
const MAX_RECENT = 3;

/** Max characters captured per message in the summary. */
const SNIPPET_LEN = 40;

export interface ConversationContext {
    summary: string | null;
    recentMessages: ChatMessage[];
}

/**
 * Split a full conversation history into a compact summary + recent tail.
 * @param messages  Full history, oldest → newest.
 */
export function splitConversation(messages: ChatMessage[]): ConversationContext {
    if (messages.length <= MAX_RECENT) {
        return { summary: null, recentMessages: messages };
    }

    const older = messages.slice(0, -MAX_RECENT);
    const recentMessages = messages.slice(-MAX_RECENT);

    const lines = older.map((m) => {
        const label = m.role === 'user' ? 'User' : 'AI';
        const text = m.content.trim();
        const snippet = text.slice(0, SNIPPET_LEN);
        const tail = text.length > SNIPPET_LEN ? '...' : '';
        return `${label}: ${snippet}${tail}`;
    });

    const summary =
        `Earlier conversation (${older.length} msgs):\n` + lines.join('\n');

    return { summary, recentMessages };
}

/**
 * Merge the base system prompt with an optional conversation summary.
 */
export function buildSystemContent(base: string, summary: string | null): string {
    return summary ? `${base}\n\n${summary}` : base;
}
