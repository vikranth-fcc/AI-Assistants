# 4. Data and integration

## Data the screens need

Entity names are not listed as facts here, because they vary by version and by client customisation. Step 12 finds and confirms them from the sandbox metadata, then fills in the last column.

| Data | Used by | Source | Confirmed entity |
|---|---|---|---|
| Workflow items assigned to the user | All | D365, live | `WorkflowWorkItems` (documented, test it) |
| Purchase order header and lines | All | D365, live | To confirm |
| Remaining budget for an order | All | D365, live | To confirm |
| Vendor invoices on hold, with reason | AP | D365, live | To confirm |
| Payment proposal summary | AP, FM | D365, live | To confirm |
| Period close tasks | FM, CFO | D365, live | To confirm |
| Bank accounts and unreconciled lines | FM | D365, live | To confirm |
| Customers and vendors with contact emails | Emails | D365, live | To confirm |
| User's security roles and legal entities | All | D365, live | To confirm |
| Revenue, cost and budget by month and entity | CFO | Reporting store | To design |
| Receivables and payables ageing | FM, AP, CFO | Reporting store | To design |
| Cash forecast by week | CFO | Reporting store | To design |
| Days to approve an invoice, by month | AP | Reporting store | To design |
| Loan facilities, repayments, interest and operating cash flow; covenant definitions | CFO | To decide (D14) | To confirm |

If no standard entity gives the data, the options are, in order: a custom data entity, a small X++ service, or leaving the item out of version 1.

## Dataverse tables

Use the publisher prefix agreed with the client. All tables have standard created and modified fields.

| Table | Main columns | Notes |
|---|---|---|
| Setting | key, legal entity, value | High-value limit, thresholds, escalation days |
| Theme | name, type (client, company, default), legal entity, logo, main colour, accent colour, warm colour, font | Client first, then company, then default |
| User preference | user, palette, mode, language, pinned reports | A user reads and edits only their own |
| Report link | role, name, type, target, order, accepts filters | Admin maintained |
| Promise to pay | customer, legal entity, amount, promised date, source email ID, status | Moves the receipt in the cash forecast |
| Dispute hold | customer, legal entity, invoice, status | Pauses reminders |
| Priority sender | address or domain, role, label | Used to choose emails to show |
| Activity | time, user, role, action, record, summary, source (user, rule, AI), result, error | Nobody can edit or delete |

## Workflow approvals

Microsoft documents this pattern for completing a work item from outside D365:

1. Find the work item in `WorkflowWorkItems`.
2. Call its **Validate** action.
3. Call its **Complete** action with the response.

The workflow type's action manager class must implement `IValidateWorkflowWorkItemAction`. The standard class does, but some document types have their own. An older community post reports a purchase order workflow failing for this reason, so **test purchase orders first**. If they fail, a D365 developer must extend the class or provide a small service.

Rules:

- Complete the item as the signed-in user, never as a service account.
- Read the work item again just before completing it. If it has moved on, say so and change nothing.
- Never update the purchase order's status directly. Only the workflow changes it.

Reference: https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/business-events/business-events-workflow

## Outlook

- Use the signed-in user's connection and mailbox.
- Load only messages that match a known contact, a document number or the priority sender list. Do not load the whole inbox.
- Do not store message bodies in Dataverse or logs. Store only the message ID, subject and linked record.
- Reply to the original message, so the conversation stays together.

**Matching order**

1. A document number in the subject or body that exists in D365
2. The exact sender address on a customer or vendor contact
3. The priority sender list
4. No match: show the email as unmatched. Never guess

**Fraud flag:** the display name or signature matches a vendor but the address does not, or the message asks to change bank details.

## Assistant

Preferred: the existing Copilot Studio agent, called with the user's identity. Microsoft's pages did not clearly confirm how a code app calls a Copilot Studio agent, so step 12 tests it. Fallback: a Power Automate flow added to the app.

## Refresh

| Data | When |
|---|---|
| Approvals, held invoices, close tasks | On load, after each change, and every 5 minutes while visible |
| Emails | On load and every 5 minutes while visible |
| Reporting data | On the store's schedule. Show the last refresh time |
