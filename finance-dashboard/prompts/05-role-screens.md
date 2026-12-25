# Step 5. Role screens

**Plan first.** Needs D365: no.

## Prompt

Read `docs/01-requirements.md` and `docs/02-screens-and-kpis.md`.

Build the Finance Manager, AP Manager and CFO screens with the components and charts we have. Use the prototype for layout and order.

1. Load each section separately, with its own loading, empty and error state.
2. Apply the entity and period filters to every section that supports them. Label the ones that cover all entities.
3. Write headlines and the CFO commentary with the rules from step 2. Do not use AI.
4. Mark figures as provisional while the period is open.
5. Leave labelled placeholders for purchase orders, invoices on hold, emails, reports and the assistant. Later steps fill them.
6. Remember the role in the address, so a screen can be linked.

## Done when

- Every figure on screen matches `docs/08-test-plan.md`, checked with browser tests
- One failing section leaves the others working
- You have compared screenshots of all three screens with the prototype and listed the differences
