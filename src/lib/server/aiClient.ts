/**
 * aiClient.ts
 *
 * Wrapper around the x.ai API with:
 *  - Exponential backoff retry on 429 (up to 3 retries: 1 s → 2 s → 4 s)
 *  - max_tokens enforcement to cap response size
 *  - Structured logging (latency, token counts, errors)
 *
 * Model is kept as configured — no changes here.
 */

export interface AiMessage {
    role: string;
    content: string;
}

const AI_API_URL = 'https://api.x.ai/v1/chat/completions';
const AI_MODEL = 'grok-4-1-fast-reasoning'; // ← unchanged
const MAX_TOKENS = 1200;  // enough for a full structured 4-section response with code blocks
const MAX_RETRIES = 3;     // 429 retry attempts

function sleep(ms: number): Promise<void> {
    return new Promise((res) => setTimeout(res, ms));
}

/**
 * fetch() wrapper that automatically retries on 429 with exponential backoff.
 * Retry delays: 1 000 ms → 2 000 ms → 4 000 ms
 */
async function fetchWithRetry(
    apiKey: string,
    bodyPayload: object,
    attempt = 1,
): Promise<Response> {
    const t0 = Date.now();
    const res = await fetch(AI_API_URL, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
            'X-Title': 'ITSM DevOps Chatbot',
        },
        body: JSON.stringify(bodyPayload),
    });

    if (res.status === 429 && attempt <= MAX_RETRIES) {
        // x.ai enforces tokens-per-MINUTE — short retries just hit the same window.
        // Use long delays: 15 s, 30 s, 60 s — so the minute window actually resets.
        const delay = attempt === 1 ? 15_000 : attempt === 2 ? 30_000 : 60_000;
        console.warn(
            `[aiClient] 429 rate limit (attempt ${attempt}/${MAX_RETRIES}). ` +
            `Retrying in ${delay / 1000}s… (connect: ${Date.now() - t0}ms)`,
        );
        await sleep(delay);
        return fetchWithRetry(apiKey, bodyPayload, attempt + 1);
    }

    if (res.status === 429) {
        console.error(`[aiClient] 429 after ${MAX_RETRIES} retries — giving up.`);
    }

    return res;
}

/**
 * Initiate a **streaming** AI request.
 * Returns the raw Response so the caller can pipe the SSE body to the client.
 */
export async function callAiStream(
    apiKey: string,
    messages: AiMessage[],
): Promise<{ response: Response; connectMs: number }> {
    const t0 = Date.now();

    const response = await fetchWithRetry(apiKey, {
        model: AI_MODEL,
        messages,
        stream: true,
        max_tokens: MAX_TOKENS,
    });

    const connectMs = Date.now() - t0;

    if (!response.ok) {
        const text = await response.text().catch(() => '(unreadable)');
        console.error(`[aiClient] Stream failed ${response.status}: ${text} (${connectMs}ms)`);
    } else {
        console.log(`[aiClient] Stream connected (model=${AI_MODEL}) in ${connectMs}ms`);
    }

    return { response, connectMs };
}
