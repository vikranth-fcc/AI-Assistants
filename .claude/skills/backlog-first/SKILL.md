---
name: backlog-first
description: Record every change in .github/docs/backlog.md before developing it. Use BEFORE starting any change to code, agent texts, contracts, configuration, or documents in testapp: new feature, behavior change, fix, or applied business answer. Also use when the user hands over decisions or answers to apply.
---

# Backlog first

Every change is written to the [backlog](../../../.github/docs/backlog.md) **before** any development starts. The backlog is the one list of open work (see [file management](../../../.github/docs/standards/file-management.md)). Do not create a second list.

## Before developing

1. Read `.github/docs/backlog.md` ("How to use" and the group tables).
2. Search it for an existing row that covers the change. If found, update that row (status, owner, detail) instead of adding one.
3. Otherwise add one row in the right group (`GEN`, `FIN`, `HRA`, `UI`) with the next free number in that group. Never reuse a number.
   - **Item**: what will change, in one sentence, with the source (for example the consultant answer ID).
   - **Priority**: only if the author set one; otherwise a dash.
   - **Status**: `Open` when work starts now; `Waiting` when a person must decide first.
   - **Owner / waiting for**: who acts next.
   - **Detail**: link to the document that holds the detail.
4. Update the **Status** date of `backlog.md`.
5. Only then develop. Work only on rows that are `Open`; leave `Waiting` rows alone.

## While and after developing

- Set the row to `Testing` when the change is built and waits for a check by a person.
- Remove the row when the change is done and verified. Git holds the history.
- Keep the docs in sync as the project instructions require (`sync-docs` skill). The release notes record what changed; the backlog records what is open.

## Report

Tell the user which backlog rows were added, changed, or removed.
