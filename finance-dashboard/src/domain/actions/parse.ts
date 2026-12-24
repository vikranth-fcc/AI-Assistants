// Small readers for untrusted action input. Input may come from a screen, the assistant or an AI
// proposal, so nothing is trusted until it has the right shape.
import type { Role } from '@/domain/types';

export type Fields = Readonly<Record<string, unknown>>;

export const asFields = (value: unknown): Fields | null =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Fields) : null;

export const asText = (value: unknown): string | null => (typeof value === 'string' ? value : null);

export const asId = (value: unknown): string | null =>
  typeof value === 'string' && /^[A-Za-z0-9-]{1,40}$/.test(value) ? value : null;

export const asAmount = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

const ROLES: readonly string[] = ['fm', 'ap', 'cfo'];
export const asRole = (value: unknown): Role | null =>
  typeof value === 'string' && ROLES.includes(value) ? (value as Role) : null;

/** The ID field of any action input, for the log and the blocked check. */
export const inputId = (input: unknown): string | null => asId(asFields(input)?.id);
