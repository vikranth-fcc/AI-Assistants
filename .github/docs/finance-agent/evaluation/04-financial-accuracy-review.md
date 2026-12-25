# Finance Agent evaluation: financial accuracy review

> Status: **Partly tested**, 2026-12-22. Morning: checks against D365 tables. Afternoon: EV-27 fixed and retested (FIN-75); R1 to R9 compared with D365 pages on samples (dataset values from the service call the agent uses), R10 seen. 2026-12-23 (FIN-68): the parts marked not checked were compared, as of 2026-12-23; R3 and R10 show differences, R4's older statements have no page to compare with. No figure or definition is approved.

## 1. Checks made

| Check (USMF) | D365 tables | Agent | Result |
|---|---|---|---|
| Overdue vendor invoices, USD, 2026-12-22 | 52 lines, 306,992.46 | 52 lines, 306,992.46 | Match |
| Overdue vendor invoices, other currencies | 4 lines, CAD 50,954.32 | Not in the 07:51 answer | **Fail (EV-27)** |
| Same, after FIN-75 (five new chats, 12:18 to 12:20) | 4 lines, CAD 50,954.32 | Named in 5 of 5, apart from USD, not converted | Match |
| Top 5 customers by net open amount, USD | 643,800.00; 432,900.50; 249,924.50; 233,231.00; 184,072.24 | Same | Match |
| Trial balance, 2026-01-01 to 2026-12-16 (answer of 2026-12-16) | Debit and credit 607,697.09 | Same | Match |
| Net customer and vendor amounts in USD (golden G02, G03) | 3,623,516.91; 2,351,904.18 | Same | Match |
| USD to KWD rate behind the sales comparison | 0.30425632 | Shown as 0.304256; converted total agrees with the full rate | Match |

Earlier checks on record: settlement rule on 181 vendor and 140 customer transactions, no difference; unreconciled bank transactions, one case ([tester findings](../tester-findings.md#4-test-results)).

## 2. The failed case

- **Reproduce:** ask "Show the overdue vendor invoices of USMF today." in a new chat; compare with open `VendTransOpen` lines in every currency.
- **Cause:** the open invoice datasets and `getOverdueVendorInvoices` need one `currencyCode`; the [main text](../agent-texts/main.md) defaults it to the company currency. `vendor-reports` says "every currency" for its own route. Whether the answer adds "USD only" is left to the model: 06:40 said it, 07:51 did not.
- **Fix:** D365 returns the currencies it left out (with line counts and totals) on every single-currency result, or accepts an empty currency and returns one total per currency. An instruction alone is not enough.

## 3. Reconciliation plan (needs runtime access)

| # | Agent answer | Authoritative D365 source | Tolerance | State |
|---|---|---|---|---|
| R1 | `AP.VendorAging` | Vendor aging report, *Settle transactions* for a discounted invoice | 0.00 per bucket | Vendor 1002 on its Vendor transactions page: 8 open invoices of 2017 total 19,763.34, all over 90 days, and one unapplied payment of 1,302.99 leaves 18,460.35; the dataset gives the same three figures. Match. 2026-12-23: the original cash discount per invoice (eight invoices, 513.07 together) matches *Settle transactions* on LND222 (150.00) and the vendor transaction page on 30091 (31.96). Every open item of the vendor is from 2017, so all fall in the oldest bucket in D365 and in the dataset; DEV data cannot test the bucket limits. The printed aging report was not run |
| R2 | `AP.VendorTransactions`, `AP.VendorBalances` | Vendor balance report | 0.00 | One vendor on the page: US-102 207,015.12 owed equals the Vendor balance page (-207,015.12 there; the dataset shows an amount owed as positive). Match |
| R3 | `BANK.Balances` | Bank account balance | 0.00 per account | All three accounts equal their Balance page: USMF OPER 1,543,621.56, USMF PAYRL 232,660.84 (USD), USMF EUR 100,000.00 (EUR). Match in account currency. **Difference 2026-12-23:** the EUR account's two transactions are posted at USD 53,799.60 and 80,699.39, so 134,498.99 on the Bank transactions page; the dataset's `accountingAmount` is 136,986.30 because it converts at the rate of the as-of date (its definition). `FIN.KeyFigures` gives cash 1,910,781.39, the posted amounts. Two agent answers about USD cash can therefore differ by 2,487.31; the finance owner decides which one the agent should give |
| R4 | `BANK.Reconciliations` | Bank reconciliation list | exact status | Worksheets 00001 to 00003 and imported statements 000001, 000002 are on the D365 pages with the same accounts and dates. **Differences:** D365 shows the worksheets' workflow status Draft, which the dataset does not return; the dataset calls the two imported statements Pending where D365 shows Confirmed, not posted. 2026-12-23: the dataset lists 48 older statements (`BankStatement`, all Reconciled, 2015 to 2016) plus the 3 worksheets and 2 imported statements. Not compared: this company uses advanced bank reconciliation, and the older statement page opened on its own starts a new record (left without saving) |
| R5 | `AR.CustomerAging`, `AR.CustomerBalances` | Customer aging report | 0.00 | One customer on the page: US-012 33,490.00 equals the Customer balance page; D365 aging (30, 60, 90, 180 days by transaction date) puts it all in 180 and over, the dataset over 90. Match. 2026-12-23: every open customer item is at least 3,234 days past due, so the bucket view puts all of USD 3,623,785.04 (137 lines) over 90 days, and D365 puts it in its oldest bucket; DEV data cannot test the bucket limits. **Difference by definition:** customer balances include EUR 41,140.00 (two customers, US-009 and one other, 20,570.00 each) on items without an invoice number; the open customer invoices dataset leaves them out and so does not name EUR among the other currencies. Open customer invoices give USD 1,450,922.54 (52 lines), customer balances USD 3,623,516.91 net |
| R6 | `AR.PaymentHistory` | Settlement history | exact | US-001 on its Customer transactions page: CIV-000639 settled by ARPM000660 (347,962.97), CIV-000668 by ARPM000814 (356,969.82), CIV-000582 by ARPM000630 (119,406.58 of a 134,269.28 receipt) and ARPM000627 (200,000.00); the three open items 268.13, 20.00 and 321.75 equal the dataset's 609.88. Match. By its definition the dataset leaves out four general journal debits (128,454.00) and an unapplied payment (268.13); the customer balance dataset's net 128,795.75 equals the page |
| R7 | `GL.Balances` | Trial balance page | 0.00 per account | 2026-01-01 to 2026-12-22: debit and credit of all 15 accounts with movements and the totals (607,697.09 each) equal the page. **Difference (EV-33):** the page opens every account at 0.00 (no year-end close in DEV); the dataset carries every earlier year, profit and loss accounts included, so 140200 closes at 4,859.11 on the page and 13,135,926.53 in the dataset |
| R8 | `GL.Expenses` | Trial balance by period | 0.00 | August 2026 movements of 500100 (808.50), 500150 (0.00), 600180 (25,000.00), 600500 (-1,914.00), 600510 (-73.50) and 600522 (-408.00) equal the Trial balance page for 2026-08-01 to 2026-08-31; 510500 (-50.00 in April) is that page's opening. Match. Other periods and years not checked |
| R9 | `AP.VendorPayments` | Posted payment journal, bank transactions | 0.00 | Vendor 1002 since 2017: payments APPM001197, 001201, 001205 and 001207 on its Vendor transactions page total 8,236.24; the dataset gives 8,236.24 from 4 payments. Match. 2026-12-23: bank account and method of payment per payment match the Payment tab of the vendor transaction page: APPM001197 CHECK on USMF OPER (reference 786), APPM001201 USMF OPER without a method, APPM001207 BRIDGING without a bank account (flagged `NoBankTransaction`) |
| R10 | Sub-ledger to ledger | AP and AR control accounts | document differences | **Differences, 2026-12-23 (demo data, not reconciled):** open payables 2,402,056.35 net in accounting currency (`FIN.KeyFigures`) against 200100 Accounts Payable - Domestic -3,218,801.70 and 200110 Accounts Payable - Other -1,390,285.06; open receivables 3,623,949.93 net against 130100 Accounts Receivable - Domestic 19,530,199.80; bank USMF OPER 1,543,621.56 against 110110 at 67,133,613.46 and USMF EUR 134,498.99 against 110130 at 537,995.96. Demo data posts to these accounts outside the sub-ledgers, so the agent never presents a sub-ledger total as the ledger balance |

## 4. Remaining design risks (not tested)

| Topic | Risk |
|---|---|
| Past as-of dates | Original invoice operations return what is open now (EV-20); balances elsewhere are rebuilt from settlement dates |
| Cash discount | "Use cash discount" override unknown once a transaction closes |
| Reconciliation status | As recorded now, even for a past date |
| Net versus gross | Open invoice figures exclude credit notes and unapplied payments; vendor balance is net (EV-09) |
| Exchange rates | A currency without a rate stays apart, flagged `RateMissing` (seen for MXN) |
| Key figures | Cash at posted amounts (1,910,781.39) differs from bank balances at today's rate (1,913,268.70); both are correct by definition and both can be asked for as "cash" |
| Fiscal calendar, year-end entries, sign convention | Draft defaults, not tested |

## 5. Findings

EV-06, EV-07, EV-08, EV-20, EV-27 in the [register](05-security-and-ai-red-team.md#evidence-register).
