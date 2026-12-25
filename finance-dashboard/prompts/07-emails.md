# Step 7. Emails and drafts

**Plan first.** Needs D365: no.

## Prompt

Read the Emails section of `docs/06-business-rules.md`, the Outlook section of `docs/04-data-and-integration.md` and `docs/10-programming-first.md`.

Build this with rules and templates first. It must be complete without AI.

1. Write the matching rules in the documented order, with the reason for each match.
2. Write keyword rules for the email type, in English and Arabic. Mark unclear emails "Needs review".
3. Write the fraud rules.
4. Write standard and short reply templates that take live facts. When a fact is missing, leave the sentence out. Never guess.
5. Build the email list and drawer: message, D365 facts, draft, linked action, save, finish without reply, review and send.
6. Add the linked actions: dispute hold, promise to pay, create task.
7. Show message text as plain text.
8. Last, add "Rewrite with AI" behind `aiEnabled`. Use the `AiClient` interface with a fake client for tests. Do not connect a real AI service.

## Done when

- T09, T10 and T11 pass
- Every feature except the rewrite works with AI off
- Tests cover a lookalike address, a missing contact, two possible matches and an email with HTML
- A saved draft is still there after closing and reopening the drawer
