---
name: do-it-yourself
description: Do every step that Claude has a tool for, instead of asking the user to do it. Use BEFORE writing any message that asks the user to open, click, sign in, run, check, copy, compare, or confirm something, and when planning tests, deployments, or portal steps in testapp.
---

# Do it yourself

Author rule, 2026-12-25: "whatever you can do, do it yourself. do not ask me to do what you can do."

## Before asking the user for anything

1. Can a tool do it? Shell, files, SQL (read only), browser, screenshots, D365 pages, scripts. If yes, do it.
2. Can you find the answer? Look in the code, documents, database, logs, memory, and earlier messages. If yes, do not ask.
3. Is it a small choice with a sensible default? Take the default and say so.
4. If one way fails, try another safe way before asking.
5. Still blocked? Ask for that one thing only, and finish everything that does not depend on it.

## Signing in

- Open the browser window, go to the page, type the user ID, and select **Next**. The user types only the password and any approval code.
- Use a private window for a test user, so the user's own sign-in stays. Private windows of one browser share a sign-in, so use a second browser for a second user.
- First check whether a window is already signed in.
- After the sign-in, continue without being told: check the page yourself.

## What stays with the user

- Passwords, codes, CAPTCHAs, payment details, and any other step the safety rules reserve for them.
- A yes before an action that needs one: deploying, assigning roles, changing settings, deleting, sending, publishing, committing. Ask once, name the action and its target, then do all of it yourself. This skill never replaces that yes.
- Business decisions and judging the look of the result.

## Report

Say what you did and what you saw. Never end with a list of steps for the user that you could have done.
