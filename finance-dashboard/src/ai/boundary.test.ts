// A06 (docs/08-test-plan.md): a screen that imports the AI module fails the build, through the
// lint rule in eslint.config.js. Only the emails and assistant features may import it.
import { ESLint } from 'eslint';

const CODE =
  "import { AiClientContext } from '@/ai/AiClient';\nexport const x = AiClientContext;\n";

async function aiImportErrors(filePath: string): Promise<string[]> {
  const eslint = new ESLint();
  const [result] = await eslint.lintText(CODE, { filePath });
  return (result?.messages ?? [])
    .filter((m) => m.ruleId === 'no-restricted-imports')
    .map((m) => m.message);
}

describe('AI import boundary', () => {
  it('A06: refuses an import of src/ai from a screen', async () => {
    const errors = await aiImportErrors('src/screens/Placeholder.tsx');
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(
      'Only src/features/assistant and src/features/emails may import from src/ai.',
    );
  });

  it('allows it from the emails feature', async () => {
    expect(await aiImportErrors('src/features/emails/AiRewrite.tsx')).toEqual([]);
  });
}, 60_000);
