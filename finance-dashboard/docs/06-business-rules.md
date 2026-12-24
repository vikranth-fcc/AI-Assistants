# 6. Business rules

## Purchase order approvals

| Order value | Path |
|---|---|
| Below the high-value limit | AP Manager, Finance Manager |
| At or above the limit | AP Manager, Finance Manager, CFO |

The limit is KWD 50,000 in the sample. In live use, the path and limit come from the D365 workflow, and the app only displays them.

- Every role sees all orders, in two lists: "Waiting for you" and "With other approvers".
- A role can act only when the order is at its step.
- Changing the limit does not remove an order that has already reached the CFO.
- An order shows vendor, entity, purpose, requester, waiting time, lines, remaining budget and approval steps.
- If the order is more than the remaining budget, show a warning with the difference. It is a warning, not a block.
- Rejecting needs a comment. Approving may have one.
- Approval moves the order to the next step, or completes it. Rejection returns it to the requester.
- Waiting for more than 5 days is shown as late.

## Other approvals

Vendor invoices, journals, budget revisions, credit notes and asset disposals are shown to the Finance Manager, oldest first. The CFO sees those at or above the limit. The AP Manager sees vendor invoices.

Selecting one shows its details and a link to D365. The assistant can also prepare an approval or rejection of these items for confirmation. Payment proposals can only be opened, never approved.

## Invoices on hold (AP Manager)

| Reason | Next step shown |
|---|---|
| Price above purchase order | The buyer confirms the agreed price |
| Goods not received | The warehouse posts the product receipt |
| No purchase order | The buyer adds a purchase order or approves without one |
| Possible duplicate | Compare it with the earlier invoice from the same vendor |
| Quantity above receipt | The warehouse confirms the received quantity |

- "Message to the buyer" opens an editable draft.
- "Release to approval" removes the hold. It does not pay or approve the invoice.
- A possible duplicate cannot be released from the app.

## Emails

Each email shows the message, matched D365 facts, a draft reply and one linked action.

1. A template writes the draft from live facts. Users can switch between standard and short.
2. The user can edit it, or ask AI to rewrite it. AI may use only facts already in the draft or the D365 facts.
3. "Review and send" shows recipient, subject, text and the linked action.
4. Nothing happens until the user confirms.
5. Users can also save the draft, or finish without a reply.
6. If the linked action is switched off, warn the user to check that the reply does not promise it.

| Type | Linked action |
|---|---|
| Dispute | Open a dispute hold and pause reminders for that customer |
| Promise to pay | Record the promise and move the receipt in the cash forecast |
| Payment query | Create a task to confirm the payment date |
| Invoice on hold query | Create a task to follow up with the buyer |
| Statement | Create a reconciliation task |
| Bank notice | Create a reconciliation task |
| Deadline or audit | Create a task with a due date |
| Possible fraud | Create a task to call the vendor on the number in D365 |

**Possible fraud:** show a clear warning, offer no draft and no send button. The verification task cannot be switched off.

A draft must never invent a payment date, commitment, amount or admission of fault.

## Assistant

1. Try rules first. Clear commands and the suggested questions need no AI.
2. Use AI only when no rule matches.
3. Under each answer, say whether rules or AI produced it.
4. If AI is unavailable, answer from rules and say so.

**Can do at once (view only):** change role, entity, period or light and dark mode; open a report, item, invoice or email; open the presentation builder.

**Needs confirmation:** approve, reject, mark a close task done, draft a journal, send a payment reminder, message a buyer, release an invoice to approval, change the high-value limit.

- "Do not approve PO-7731" must never prepare an approval.
- Only the Finance Manager can mark a close task done.
- Consolidation cannot be marked done while other close tasks are open.
- A reminder is refused while the customer has a dispute hold.
- A drafted journal stays a draft. A person posts it in D365.
- Changing the limit is a prototype feature. In live use it needs an admin right.
- At most 3 actions per message.

## Undo

The prototype can undo a change. In live use, D365 workflow steps and sent emails cannot be undone. Do not show Undo for them.

## Presentations (CFO)

| Audience | Slides |
|---|---|
| Board meeting | Summary, key figures, profit, entities, cash, decisions |
| Monthly management review | Summary, key figures, profit, entities, budgets, ageing, close, decisions |
| Bank or lender meeting | Summary, key figures, cash, ageing |
| Blank | Summary |

- All slides: executive summary, key figures, cash forecast, budget to actual profit, results by entity, receivables and payables, overdue customers, department budgets, period close status, decisions needed, my own slide.
- The CFO chooses the title, entity, period, slides and order, and sees a preview.
- Slide titles state the finding. Rules write them.
- Charts are native PowerPoint charts, so they can be edited.
- Slides use the brand colours, not the user's personal palette.
- Speaker notes are optional. Each slide shows its period, scope and unit.

## Automation

| Flow | Trigger | Result |
|---|---|---|
| Approval reminder | Waiting more than 3 days | Message to the approver |
| Approval escalation | Waiting more than 5 days | Message to the approver's manager |
| Threshold alert | Daily | Cash below minimum, budget over 95%, more than 10 unreconciled bank lines |
| Promise follow-up | Promised date passed and unpaid | Task for the Finance Manager |
| CFO pack | Monthly, after close | Reports sent to the CFO |

The days and thresholds are proposals. Store them in the Setting table.
