# Step 9. Assistant

**Plan first.** Needs D365: no.

## Prompt

Read the Assistant section of `docs/06-business-rules.md` and `docs/10-programming-first.md`.

Build a rule-based assistant first. Treat AI as an optional last resort.

1. Build a list of commands. Each has patterns, a handler and example phrases, so new ones are easy to add.
2. Cover every command and suggested question in the prototype. Also cover the common ways to ask about cash, profit, approvals, purchase orders, holds, payments due, overdue customers, budgets and the close.
3. Refuse to act on negative or uncertain wording, such as "do not", "should I" or "what if".
4. Reuse the actions from step 6. Add draft journal, send reminder and change limit.
5. Show the confirmation inside the chat.
6. If no rule matches and AI is off, show the closest suggestions.
7. If AI is on, call `AiClient`. Check the answer against a fixed schema. Drop anything unknown. Send proposals through the normal check and confirmation.
8. Label each answer "Answered by rules" or "Answered by AI". Count both, without storing the question.

Use a fake AI client. Do not connect a real one.

## Done when

- T12, T13, T14 and A01 to A07 pass
- At least 60 test phrases are answered by rules, including spelling variations
- You have listed the phrases that rules cannot answer
