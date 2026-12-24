// The one way into AI (docs/10-programming-first.md). Only src/features/emails and
// src/features/assistant may import this folder; a lint rule fails the build otherwise.
// No real AI service is connected yet. Where AI runs is open decision D10: AI stays off until
// client IT security agrees it.
import { createContext } from 'react';
import type { Role } from '@/domain/types';

/** A plain fact the AI may use, such as "Overdue: KWD 138,000.000". */
export interface AiFact {
  readonly label: string;
  readonly value: string;
}

/**
 * A request to rewrite a draft reply. It carries only the draft and the D365 facts: never the
 * received email, so text in it cannot reach the AI as an instruction.
 */
export interface RewriteRequest {
  readonly draft: string;
  /** What the user asked for, such as "make it firmer". */
  readonly instruction: string;
  readonly facts: readonly AiFact[];
}

/**
 * A question no rule understands. It carries only figures the user's role can see and the question
 * needs: never email text, and nothing that can change data.
 */
export interface AskRequest {
  readonly question: string;
  readonly role: Role;
  readonly facts: readonly AiFact[];
}

/** What came back. `text` is untrusted until code has checked it. */
export type AiReply =
  | { readonly status: 'ok'; readonly text: unknown }
  | { readonly status: 'failed' }
  | { readonly status: 'limit' };

/** AI returns text only. It has no tool or connection that can change data. */
export interface AiClient {
  rewriteDraft(request: RewriteRequest): Promise<AiReply>;
  /** Should return `{ reply, actions }`. Code checks it: see src/domain/rules/assistant/aiAnswer.ts. */
  ask(request: AskRequest, signal: AbortSignal): Promise<AiReply>;
}

/** Null means no AI service: every AI feature stays hidden, even when aiEnabled is on. */
export const AiClientContext = createContext<AiClient | null>(null);
