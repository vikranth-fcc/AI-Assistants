// Prints the result table of the latest run (or the folder given): the newest result of each case (a case run again later replaces its earlier result), and pass rate per persona.
// Run: npm run summary [-- <results folder>]
import * as fs from 'node:fs';
import * as path from 'node:path';

const root = process.env.HR_E2E_ROOT || path.join(process.env.LOCALAPPDATA || '.', 'HrAgentTests');
const folder = process.argv[2] || (() => {
  const all = fs.readdirSync(path.join(root, 'results')).filter((n) => /^\d{8}-\d{6}$/.test(n)).sort();
  return path.join(root, 'results', all[all.length - 1]);
})();

type Row = { id: string; persona: string; channel: string; try: number; pass: boolean; failures: string[]; reply: string; expected: string };
const rows: Row[] = fs.readFileSync(path.join(folder, 'results.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const last = new Map<string, Row>();
for (const r of rows) {
  const key = r.channel + '|' + r.id;
  last.set(key, r); // results.jsonl is in run order, so the last line of a case is its newest result
}
const final = [...last.values()].sort((a, b) => (a.channel + a.id).localeCompare(b.channel + b.id));
const short = (s: string, n = 160) => s.replace(/\s+/g, ' ').replace(/\|/g, '/').slice(0, n);

console.log(`Results: ${folder}\n`);
console.log('| Case | Persona | Channel | Result | Reply (short) | Failed check |');
console.log('|---|---|---|---|---|---|');
for (const r of final) {
  console.log(`| ${r.id} | ${r.persona} | ${r.channel} | ${r.pass ? 'Pass' : 'Fail'}${r.try > 1 ? ' (retry)' : ''} | ${r.pass ? '' : short(r.reply)} | ${short(r.failures.join('; '), 200)} |`);
}
const by = new Map<string, { pass: number; all: number }>();
for (const r of final) {
  const k = r.channel + ' ' + r.persona;
  const v = by.get(k) || { pass: 0, all: 0 };
  v.all++; if (r.pass) v.pass++;
  by.set(k, v);
}
console.log('\n| Channel and persona | Passed | Run |');
console.log('|---|---|---|');
for (const [k, v] of [...by.entries()].sort()) console.log(`| ${k} | ${v.pass} | ${v.all} |`);
