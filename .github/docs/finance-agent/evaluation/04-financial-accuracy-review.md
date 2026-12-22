# Finance Agent evaluation: financial accuracy review

> Status: **Partly tested**, 2026-12-22. Morning: checks against D365 tables. Afternoon: EV-27 fixed and retested (FIN-75); R1 to R9 compared with D365 pages on samples (dataset values from the service call the agent uses), R10 seen. No figure or definition is approved.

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
| R1 | `AP.VendorAging` | Vendor aging report, *Settle transactions* for a discounted invoice | 0.00 per bucket | Vendor 1002 on its Vendor transactions page: 8 open invoices of 2017 total 19,763.34, all over 90 days, and one unapplied payment of 1,302.99 leaves 18,460.35; the dataset gives the same three figures. Match. The dataset's original cash discount (513.07) was not checked on *Settle transactions*, and the printed aging report was not run |
| R2 | `AP.VendorTransactions`, `AP.VendorBalances` | Vendor balance report | 0.00 | One vendor on the page: US-102 207,015.12 owed equals the Vendor balance page (-207,015.12 there; the dataset shows an amount owed as positive). Match |
| R3 | `BANK.Balances` | Bank account balance | 0.00 per account | All three accounts equal their Balance page: USMF OPER 1,543,621.56, USMF PAYRL 232,660.84 (USD), USMF EUR 100,000.00 (EUR). Match. The USD value of the EUR account (posted amounts) not checked on a page |
| R4 | `BANK.Reconciliations` | Bank reconciliation list | exact status | Worksheets 00001 to 00003 and imported statements 000001, 000002 are on the D365 pages with the same accounts and dates. **Differences:** D365 shows the worksheets' workflow status Draft, which the dataset does not return; the dataset calls the two imported statements Pending where D365 shows Confirmed, not posted. 47 older statements not checked |
| R5 | `AR.CustomerAging`, `AR.CustomerBalances` | Customer aging report | 0.00 | One customer on the page: US-012 33,490.00 equals the Customer balance page; D365 aging (30, 60, 90, 180 days by transaction date) puts it all in 180 and over, the dataset over 90. Match. The bucket view was not compared |
| R6 | `AR.PaymentHistory` | Settlement history | exact | US-001 on its Customer transactions page: CIV-000639 settled by ARPM000660 (347,962.97), CIV-000668 by ARPM000814 (356,969.82), CIV-000582 by ARPM000630 (119,406.58 of a 134,269.28 receipt) and ARPM000627 (200,000.00); the three open items 268.13, 20.00 and 321.75 equal the dataset's 609.88. Match. By its definition the dataset leaves out four general journal debits (128,454.00) and an unapplied payment (268.13); the customer balance dataset's net 128,795.75 equals the page |
| R7 | `GL.Balances` | Trial balance page | 0.00 per account | 2026-01-01 to 2026-12-22: debit and credit of all 15 accounts with movements and the totals (607,697.09 each) equal the page. **Difference (EV-33):** the page opens every account at 0.00 (no year-end close in DEV); the dataset carries every earlier year, profit and loss accounts included, so 140200 closes at 4,859.11 on the page and 13,135,926.53 in the dataset |
| R8 | `GL.Expenses` | Trial balance by period | 0.00 | August 2026 movements of 500100 (808.50), 500150 (0.00), 600180 (25,000.00), 600500 (-1,914.00), 600510 (-73.50) and 600522 (-408.00) equal the Trial balance page for 2026-08-01 to 2026-08-31; 510500 (-50.00 in April) is that page's opening. Match. Other periods and years not checked |
| R9 | `AP.VendorPayments` | Posted payment journal, bank transactions | 0.00 | Vendor 1002 since 2017: payments APPM001197, 001201, 001205 and 001207 on its Vendor transactions page total 8,236.24; the dataset gives 8,236.24 from 4 payments. Match. The split by bank account and method of payment was not checked |
| R10 | Sub-ledger to ledger | AP and AR control accounts | document differences | Seen, not reconciled: bank account USMF OPER 1,543,621.56 against main account 110110 at 67,133,613.46 in the ledger (demo data). AP and AR control accounts not compared |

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
