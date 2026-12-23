# Step 16. Security review and release

**Plan first. Use a mode that asks before acting.** Needs D365: yes.

## Prompt

Review the app as someone who did not write it. Read `docs/05-security.md` and look for ways to break it.

1. Trace every way data can be changed. Prove each one needs a confirmation and runs as the user.
2. Try to see another entity's data, act out of turn, repeat an approval and reach a blocked action.
3. Test emails and D365 descriptions that contain instructions, links, HTML and scripts.
4. Search the code, history, logs and build files for secrets and real customer data.
5. Check table permissions, app sharing, framing settings and data policies.
6. Confirm the AI rules in `docs/10-programming-first.md`.

Write `docs/security-review.md` with findings, most serious first.

Then prepare the release. Do not release anything yourself:

- `docs/deployment.md`: steps for test and production, with checks and a way back
- `docs/admin-guide.md`: settings, themes, reports, access and failed runs
- `docs/user-guide.md`: one page for each role

## Done when

- No serious finding is open
- The client's IT security team has the review and the design documents
- A person with production access can follow the deployment steps without help
- Pilot users for each role are agreed
