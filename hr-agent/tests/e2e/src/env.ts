// Settings come from environment variables only; nothing environment-specific is stored in the repository.
//   HR_E2E_D365_URL       https address of the D365 environment (required for the d365 and sign-in projects)
//   HR_E2E_TEAMS_APP_URL  Teams link that opens the HR agent chat (optional; without it the teams project is skipped)
//   HR_E2E_ROOT           private folder for sign-ins and results (default %LOCALAPPDATA%\HrAgentTests)
//   HR_E2E_PERSONAS       comma-separated personas to sign in or test (default: all)
//   HR_E2E_CASES          comma-separated case ids to run (default: all)
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

export const PERSONAS = [
  'employee', 'manager', 'hrreader', 'hrmanager', 'payroll',
  'recruiter', 'compensation', 'executive', 'caseowner', 'norole',
] as const;
export type Persona = (typeof PERSONAS)[number];

function list(name: string): string[] {
  return (process.env[name] || '').split(',').map((s) => s.trim()).filter(Boolean);
}

export const selectedPersonas: Persona[] = (() => {
  const wanted = list('HR_E2E_PERSONAS');
  const unknown = wanted.filter((p) => !(PERSONAS as readonly string[]).includes(p));
  if (unknown.length) throw new Error('Unknown personas in HR_E2E_PERSONAS: ' + unknown.join(', '));
  return (wanted.length ? wanted : [...PERSONAS]) as Persona[];
})();

export const selectedCases = list('HR_E2E_CASES');

export const root = process.env.HR_E2E_ROOT || path.join(process.env.LOCALAPPDATA || os.homedir(), 'HrAgentTests');

export function authFile(persona: Persona): string {
  return path.join(root, 'auth', persona + '.json');
}

export function hasAuth(persona: Persona): boolean {
  return fs.existsSync(authFile(persona));
}

export function d365Url(company = 'USMF'): string {
  const base = (process.env.HR_E2E_D365_URL || '').replace(/\/+$/, '');
  if (!base.startsWith('https://')) throw new Error('Set HR_E2E_D365_URL to the https address of the D365 environment.');
  return `${base}/?cmp=${company}&mi=DefaultDashboard`;
}

export const teamsAppUrl = process.env.HR_E2E_TEAMS_APP_URL || '';

// One results folder per run; Playwright workers share it through the variable set in playwright.config.ts.
export const runFolder = process.env.HR_E2E_RUN_FOLDER || path.join(root, 'results', 'adhoc');
