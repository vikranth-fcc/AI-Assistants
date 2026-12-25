# Step 15. Automation

**Plan first. Use a mode that asks before acting.** Needs D365: yes, development and sandbox only.

## Prompt

Read the Automation section of `docs/06-business-rules.md` and the Service account section of `docs/05-security.md`.

Build scheduled automation with fixed rules. Do not use AI.

1. For each item, choose the simplest reliable tool: D365 alerts, D365 batch jobs, workflow escalation or Power Automate. Explain each choice. Do not rebuild what D365 already does.
2. Build the flows in the solution, with connection references and settings from Dataverse.
3. Use the service account. Show me the exact permissions it needs.
4. Make each flow safe to run twice, so nobody gets the same reminder again.
5. Respect weekends and holidays for each legal entity.
6. Log failures and alert the admin.
7. Send only to test mailboxes until I approve the wording.

If a flow cannot be created safely from the command line, write exact steps for a person to follow.

## Done when

- Each flow has a tested success, no-data and failure case
- Running a flow twice sends one message
- The service account cannot approve or change finance records
