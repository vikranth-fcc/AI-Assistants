// One test per case in cases.json, each in a fresh browser context and a fresh conversation,
// signed in as the case's persona. Reply text, screenshot and files are saved for every case.
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { askD365, askTeams, type Reply } from '../src/chat.ts';
import { evaluate, type Case } from '../src/checks.ts';
import { authFile, hasAuth, runFolder, selectedCases, selectedPersonas, teamsAppUrl, type Persona } from '../src/env.ts';

const cases: Case[] = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'cases.json'), 'utf8'));

for (const c of cases) {
  test(`${c.id} [${c.persona}] ${c.question.slice(0, 60)}`, async ({ browser }, info) => {
    const channel = info.project.name as 'd365' | 'teams';
    const persona = c.persona as Persona;
    test.skip(!selectedPersonas.includes(persona), 'persona not selected');
    test.skip(selectedCases.length > 0 && !selectedCases.includes(c.id), 'case not selected');
    test.skip(channel === 'teams' && (c.teams === false || !teamsAppUrl), 'Teams link not set or case is D365 only');
    test.skip(!hasAuth(persona), `no stored sign-in for ${persona}: run npm run sign-in`);

    const folder = path.join(runFolder, channel, `${c.id}-try${info.retry + 1}`);
    fs.mkdirSync(folder, { recursive: true });
    const context = await browser.newContext({ storageState: authFile(persona), acceptDownloads: true });
    const page = await context.newPage();
    let reply: Reply | undefined;
    const files: { name: string; path: string }[] = [];
    try {
      reply = channel === 'teams' ? await askTeams(page, c.question) : await askD365(page, c.question);
      for (const d of reply.downloads) {
        const target = path.join(folder, d.suggestedFilename());
        await d.saveAs(target);
        files.push({ name: d.suggestedFilename(), path: target });
      }
    } finally {
      await page.screenshot({ path: path.join(folder, 'screen.png'), fullPage: false }).catch(() => undefined);
      fs.writeFileSync(path.join(folder, 'reply.txt'), reply?.windowMissing ? '(assistant window not shown)' : reply?.text ?? '(no reply)', 'utf8');
      await context.close();
    }

    const outcome = evaluate(c, reply!, files);
    const row = {
      id: c.id, group: c.group, persona, channel, try: info.retry + 1, pass: outcome.pass,
      failures: outcome.failures, expected: c.expected, question: c.question,
      reply: reply!.windowMissing ? '(assistant window not shown)' : reply!.text,
      links: reply!.links.length, files: files.map((f) => f.name),
    };
    fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify(row, null, 1), 'utf8');
    fs.appendFileSync(path.join(runFolder, 'results.jsonl'), JSON.stringify(row) + '\n', 'utf8');
    await info.attach('reply', { body: row.reply, contentType: 'text/plain' });
    if (!outcome.pass) throw new Error(outcome.failures.join('; '));
  });
}
