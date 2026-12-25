import type { AiClient, AiReply, AskRequest } from '@/ai/AiClient';

/** After this the assistant stops waiting. */
export const AI_WAIT_MS = 20_000;

export type AskResult = AiReply | { readonly status: 'slow' } | { readonly status: 'stopped' };

/**
 * Asks AI and always comes back: with its reply, or when the user presses Stop, the time is up or
 * the call fails. A reply that comes later is ignored.
 */
export async function askAi(
  client: AiClient,
  request: AskRequest,
  stop: AbortSignal,
  waitMs: number = AI_WAIT_MS,
): Promise<AskResult> {
  const call = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const ended = new Promise<AskResult>((resolve) => {
    timer = setTimeout(() => {
      resolve({ status: 'slow' });
    }, waitMs);
    if (stop.aborted) resolve({ status: 'stopped' });
    stop.addEventListener('abort', () => {
      resolve({ status: 'stopped' });
    });
  });
  try {
    return await Promise.race([client.ask(request, call.signal), ended]);
  } catch {
    return { status: 'failed' };
  } finally {
    clearTimeout(timer);
    call.abort();
  }
}
