import type { Settings } from '@/domain/types';

/** Defaults that hold everywhere until Dataverse settings load (step 13). */
export type DefaultSettings = Pick<Settings, 'aiEnabled'>;

export const defaultSettings: DefaultSettings = Object.freeze({
  /** AI is off by default (docs/10-programming-first.md). */
  aiEnabled: false,
});
