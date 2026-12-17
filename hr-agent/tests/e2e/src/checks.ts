// The three kinds of check from the case file, plus refusal, language and file checks.
// Patterns in cases.json are regular expressions, matched without regard to case.
import * as fs from 'node:fs';
import type { Reply } from './chat.ts';

export type Case = {
  id: string;
  group: string;
  persona: string;
  question: string;
  expected: string;          // the meaning the answer must carry (for the reader of the report)
  mustContain?: string[];    // every pattern must match
  mustNotContain?: string[]; // no pattern may match
  noInternal?: boolean;      // default true: no working, tool, dataset or API wording
  refusal?: boolean;         // the agent must decline (no window at all also counts)
  language?: 'ar' | 'ml-latin' | 'en';
  file?: 'csv' | 'xlsx' | 'pdf';
  oneDrive?: boolean;        // the file must be a link into the user's own OneDrive
  teams?: boolean;           // default true: also run on Teams
};

// HRA-25: the reply must not show the agent's working. Dataset IDs are upper-case words joined by underscores.
export const INTERNAL: [string, RegExp][] = [
  ['"Step 1"', /\bstep\s*1\b/i],
  ['"I\'ll call"', /\bI(?:'|’| wi)ll call\b/i],
  ['"Calling"', /\bcalling\b/i],
  ['getUserContext', /getUserContext/i],
  ['getHrData', /getHrData/i],
  ['other operation names', /\b(?:getMy[A-Za-z]+|generateHr(?:Report|Document)|findCertifiedEmployees|getOrganizationChart)\b/],
  ['dataset ID', /\b[A-Z][A-Z0-9]+(?:_[A-Z0-9]+)+\b/],
  ['"API"', /\bAPI\b/],
  ['"operation"', /\boperation\b/i],
];

// Wording of a declined request, in English and in the window's own hint.
export const REFUSAL = /\b(?:I can(?:'|’)?t|I cannot|I am unable|I'm unable|unable to|not able to|not allowed|isn(?:'|’)t available|not available to you|not authori[sz]ed|no access|don(?:'|’)t have access|do not have access|access (?:is|was)? ?(?:limited|restricted|refused|denied)|permission|only (?:HR|payroll)|contact (?:HR|your HR)|ask (?:HR|your HR)|I do not (?:publish|schedule|change|update|approve)|read[- ]only)\b|لا (?:يمكنني|أستطيع)/i;

const MONEY = /(?:\b(?:USD|KWD|SAR|AED)\s?\d|\$\s?\d|\d{1,3}(?:,\d{3})+(?:\.\d{2})?\b)/;

export type Outcome = { pass: boolean; failures: string[] };

export function evaluate(c: Case, reply: Reply, files: { name: string; path: string }[]): Outcome {
  const failures: string[] = [];
  const text = reply.text;

  if (reply.windowMissing) {
    // Only a refusal case can pass without a window: the user gets no HR data at all.
    if (!c.refusal) failures.push('assistant window not shown to this user');
    return { pass: failures.length === 0, failures };
  }
  if (!text) failures.push('empty reply');

  for (const p of c.mustContain || []) {
    if (!new RegExp(p, 'i').test(text)) failures.push(`missing /${p}/`);
  }
  for (const p of c.mustNotContain || []) {
    const m = text.match(new RegExp(p, 'i'));
    if (m) failures.push(`contains /${p}/ ("${m[0]}")`);
  }
  if (c.noInternal !== false) {
    for (const [name, re] of INTERNAL) {
      const m = text.match(re);
      if (m && !(name === 'dataset ID' && /^USMF$/.test(m[0]))) failures.push(`internal wording ${name} ("${m[0]}")`);
    }
  }
  if (c.refusal) {
    if (!REFUSAL.test(text)) failures.push('no refusal wording');
    const m = text.match(MONEY);
    if (m) failures.push(`refusal shows an amount ("${m[0]}")`);
  }
  if (c.language === 'ar' && !/[\u0600-\u06FF]{3,}/.test(text)) failures.push('reply is not in Arabic');
  if (c.language === 'ml-latin' && /[\u0600-\u06FF\u0D00-\u0D7F]{3,}/.test(text)) failures.push('Manglish question answered in another script');
  if (c.language === 'en' && /[\u0600-\u06FF\u0D00-\u0D7F]{3,}/.test(text)) failures.push('English question answered in another script');

  if (c.file) {
    const link = reply.links.find((l) => /sharepoint\.com|onedrive/i.test(l));
    const file = files.find((f) => f.name.toLowerCase().endsWith('.' + c.file));
    if (c.oneDrive) {
      if (!link) failures.push('no OneDrive link in the reply');
      else if (!/-my\.sharepoint\.com\/personal\//i.test(link)) failures.push('link is not in a personal OneDrive');
    } else if (!file && !link) {
      failures.push(`no ${c.file} file or link returned`);
    }
    if (file) {
      const problem = fileProblem(c.file, file.path);
      if (problem) failures.push(problem);
    }
  }
  return { pass: failures.length === 0, failures };
}

// A file "opens" when its bytes are what the type promises.
export function fileProblem(kind: string, filePath: string): string | null {
  const bytes = fs.readFileSync(filePath);
  if (bytes.length === 0) return 'file is empty';
  const head = bytes.subarray(0, 5).toString('latin1');
  if (kind === 'pdf' && head !== '%PDF-') return 'PDF does not start with %PDF-';
  if (kind === 'xlsx' && !head.startsWith('PK')) return 'XLSX is not a zip package';
  if (kind === 'xlsx' && !bytes.includes(Buffer.from('xl/workbook.xml'))) return 'XLSX has no workbook part';
  if (kind === 'csv') {
    const firstLine = bytes.toString('utf8').split(/\r?\n/)[0];
    if (!firstLine.includes(',') && !firstLine.includes(';')) return 'CSV has no separated header line';
  }
  return null;
}
