/** App-wide settings. Stored in Dataverse from step 13; defaults are used until then. */
export interface AppSettings {
  /** Turns every AI feature on or off. Off by default (docs/10-programming-first.md). */
  readonly aiEnabled: boolean;
}

export const defaultSettings: AppSettings = Object.freeze({
  aiEnabled: false,
});
