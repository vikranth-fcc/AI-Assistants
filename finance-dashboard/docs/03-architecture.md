# 3. Architecture

See `diagrams/technical-architecture.png`.

## Layers

| Layer | Technology | Job |
|---|---|---|
| Host | D365 F&O form with a `WebsiteHostControl` | Shows the app in an iframe |
| Sign-in | Microsoft Entra ID | Identifies the user in every layer |
| App | React code app on Power Platform | Screens, calculations, confirmations |
| App data | Dataverse | Settings, themes, pins, promises, activity log |
| D365 access | Dataverse virtual entities | Live approvals, invoices and master data |
| Email | Office 365 Outlook connector | Read and send from the user's mailbox |
| Reporting | Microsoft Fabric through the SQL connector | Trends, ageing, KPIs |
| AI | Copilot Studio agent | Optional. Off by default. Free-form questions and draft rewrites |
| Automation | Power Automate | Reminders, escalations, scheduled reports |

## App structure

```text
src/
  app/          shell, routing, role switch, providers
  screens/      fm, ap, cfo
  features/     approvals, invoices, emails, reports, deck, assistant, activity, appearance
  components/   Panel, KpiTile, DataTable, ConfirmStep, Drawer, StatusTag
  charts/       ECharts wrapper and one file per chart
  domain/
    types.ts    all business types
    calc/       pure calculations
    actions/    every change: check, describe, run
    rules/      email matching, assistant commands, headlines
  data/
    DataService.ts        the interface
    sample/               sample data and SampleDataService
    live/                 LiveDataService (from step 13)
  theme/        tokens, brands, palettes, contrast helpers
  i18n/         en.json, ar.json
  ai/           AiClient, the only place that may call AI
  generated/    created by the Power Apps CLI, never edited
```

## The data service

All screens use one interface. This lets steps 1 to 11 run without D365 and keeps tests fast.

```ts
interface DataService {
  getUserContext(): Promise<UserContext>;            // roles and legal entities
  getApprovals(q: Scope): Promise<Approval[]>;
  getPurchaseOrder(id: string): Promise<PurchaseOrderDetail>;
  getHeldInvoices(q: Scope): Promise<HeldInvoice[]>;
  getPaymentsDue(q: Scope): Promise<PaymentsDue[]>;
  getCloseTasks(q: Scope): Promise<CloseTask[]>;
  getResults(q: Scope): Promise<EntityResults[]>;
  getAgeing(q: Scope): Promise<Ageing[]>;
  getCashForecast(q: Scope): Promise<CashForecast[]>;
  getBudgets(q: Scope): Promise<DepartmentBudget[]>;
  getEmails(role: Role): Promise<EmailItem[]>;
  getSettings(): Promise<Settings>;
  getActivity(): Promise<ActivityEntry[]>;
  runAction(a: ConfirmedAction): Promise<ActionResult>;
}
```

This is a starting point. Extend it when a screen needs more, and keep connector types out of it.

## The action pattern

Every change is one object in `src/domain/actions`:

```ts
interface ActionDefinition<T> {
  type: string;
  check(input: T, ctx: ActionContext): string | null;     // a reason it is not allowed, or null
  describe(input: T, ctx: ActionContext): ChangeSummary;  // what the user confirms
  run(input: T, ctx: ActionContext): Promise<ActionResult>;
}
```

`check` runs twice: before the summary is shown, and again after the user confirms. A `ConfirmedAction` can be created only by the `ConfirmStep` component.

## Environments

Use separate development, test and production Power Platform environments, each linked to its matching D365 environment. Move the app with solutions and connection references, not by hand.

## Known platform limits

Checked on Microsoft Learn in December 2026. Check again before step 12.

- Every user needs a Power Apps Premium licence.
- Code apps do not run in the Power Apps mobile app.
- An embedded code app opens only for users in the same tenant.
- The default framing policy allows only Power Apps pages. An environment admin must add the D365 address.
- The code app command line has changed: older pages show `pac code` or `power-apps`, newer ones show `pa app`. Use what the current quickstart shows.
