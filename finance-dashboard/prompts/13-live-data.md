# Step 13. Live data

**Plan first. Use a mode that asks before acting.** Needs D365: yes, development and sandbox only.

## Prompt

Read `docs/proof-results.md` and `docs/04-data-and-integration.md`.

1. Turn the project into a code app, using the method proven in step 12.
2. Add only the data sources confirmed in step 12.
3. Create the Dataverse tables in a solution, with permissions by role. Nobody can edit or delete the activity log.
4. Write `LiveDataService`. Map connector types to our own types in one place.
5. Load roles and legal entities from D365. Hide screens the user does not hold.
6. Design the reporting tables with me before you build them. Include row-level security.
7. Handle paging, time zones, currencies, slow answers and refused access.
8. Show the last refresh time for reporting data.
9. Keep sample mode for tests and demos. Show clearly which mode is running.

Read only. Do not write to D365 in this step.

## Done when

- Two test users see only their own data
- Key figures match D365 reports for the same date, entity and currency. Record the comparison in `docs/reconciliation.md`
- Every difference is explained
- One failed source does not break a screen
