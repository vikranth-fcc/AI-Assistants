# Arabic review

**Status:** First draft, 2026-12-24. Not final. A native speaker must review it before Arabic is used by the client.

## How to use this file

- Write a better Arabic text in the **Correction** column. Leave it empty when the text is right.
- **Source** says where a term comes from:
  - `Microsoft` and a label number: the same Arabic text is in Microsoft's Arabic (Kuwait) label files for D365 Finance. Check that it also fits here.
  - `Review`: no match was found in Microsoft's files. Please check these with the most care.
- Keep the parts in braces, such as `{amount}`. The app puts a value there. You may move them.
- Keep `D365` and `PowerPoint` as they are.
- Arabic has six plural forms. The key says which numbers a form is for.

There are 189 texts from Microsoft and 955 to review, plus 717 words the assistant understands.

## Questions for the reviewer

| # | Question | Used now | Answer |
|---|---|---|---|
| 1 | Is "ألف" right for thousands in tables and charts, or is a short form better? | 671 ألف | |
| 2 | Is "د.ك" after the amount right? | 41,200.000 د.ك | |
| 3 | Are Western digits right, with a comma for thousands and a point for decimals? | 1,234.500 | |
| 4 | Are Gulf month names right? | يناير، فبراير، مارس | |
| 5 | Is "مدير الإدارة المالية" right for Finance Manager, beside "المدير المالي" for CFO? | مدير الإدارة المالية | |
| 6 | Is "فترة تأخر المورد" (Microsoft's term) clear for the vendor ageing report, or is "أعمار ديون الموردين" better? | فترة تأخر المورد | |
| 7 | Should the app speak to one person ("موافقتك") on the screens? Email replies use the polite plural ("رسالتكم"). | Both, as described | |
| 8 | Should time in charts run from left to right? | Left to right | |

## Texts in the app

### App

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `app.title` | Finance dashboard | لوحة المعلومات المالية | Review | |

### Common

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `common.close` | Close | إغلاق | Microsoft `WAX:CloseLabel` | |
| `common.listSeparator` | ,  | ،  | Microsoft `Res:AssignmentDetailsFormatComma` | |

### Roles

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `roles.fm` | Finance Manager | مدير الإدارة المالية | Review | |
| `roles.ap` | AP Manager | مدير الحسابات الدائنة | Review | |
| `roles.cfo` | CFO | المدير المالي | Review | |

### Header and filters

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `shell.role` | Role | الدور | Microsoft `CustHierarchy:CustHierarchyNodeRoleLabel` | |
| `shell.darkMode` | Dark mode | الوضع الداكن | Review | |
| `shell.lightMode` | Light mode | الوضع الفاتح | Review | |
| `shell.filters` | Filters | عوامل التصفية | Microsoft `Budget:PlanColumnsFilters` | |
| `shell.entity` | Legal entity | الكيان القانوني | Microsoft `AccountsPayable:LegalEntity` | |
| `shell.allEntities` | All entities | كل الكيانات | Review | |
| `shell.period` | Period | الفترة | Microsoft `Proj:Period` | |
| `shell.yearToDate` | Year to date | السنة حتى تاريخه | Microsoft `Proj:YearToDateRange` | |
| `shell.sampleData` | Sample data. Amounts in KWD. As at {date} | عينة بيانات. المبالغ بالدينار الكويتي. كما في {date} | Review | |
| `shell.liveData` | Amounts in KWD. As at {date} | المبالغ بالدينار الكويتي. كما في {date} | Review | |
| `shell.loading` | Loading your dashboard… | جارٍ تحميل لوحة المعلومات… | Review | |
| `shell.failed` | Your dashboard could not be loaded. Refresh the page to try again. | تعذر تحميل لوحة المعلومات. حدِّث الصفحة للمحاولة مرة أخرى. | Review | |
| `shell.noRole` | You do not have a role in this dashboard. Ask your administrator for access. | ليس لديك دور في لوحة المعلومات هذه. اطلب الوصول من المسؤول. | Review | |
| `shell.otherLanguage` | العربية | English | Review | |

### Screens

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `screen.keyFigures` | Key figures | أرقام أساسية | Microsoft `SYS:@SYS13770` | |
| `screen.purchaseOrders` | Purchase order approvals | الموافقة على أوامر الشراء | Review | |
| `screen.otherApprovals` | Other approvals | عمليات الموافقة الأخرى | Microsoft `SYS:@SYS323427` | |
| `screen.emails` | Emails that need action | رسائل بريد تحتاج إلى إجراء | Review | |
| `screen.reports` | Reports | التقارير | Microsoft `RET:@RET967` | |
| `screen.nothingWaiting` | Nothing is waiting for this selection. | لا شيء ينتظر الموافقة لهذا التحديد. | Review | |
| `screen.approvalName` | {type}: {party} | {type}: {party} | Review | |
| `screen.reference` | {id}, {entity} | {id}، {entity} | Review | |
| `screen.waiting`, for 1 | Waiting {count} day | ينتظر منذ يوم واحد | Review | |
| `screen.waiting`, for 0 | Waiting {count} days | ينتظر منذ اليوم | Review | |
| `screen.waiting`, for 2 | Waiting {count} days | ينتظر منذ يومين | Review | |
| `screen.waiting`, for 3 to 10 | Waiting {count} days | ينتظر منذ {count} أيام | Review | |
| `screen.waiting`, for 11 to 99 | Waiting {count} days | ينتظر منذ {count} يومًا | Review | |
| `screen.waiting`, for 100, 101, 102 | Waiting {count} days | ينتظر منذ {count} يوم | Review | |
| `screen.days`, for 1 | {count} day | يوم واحد | Review | |
| `screen.days`, for 0 | {count} days | {count} يوم | Review | |
| `screen.days`, for 2 | {count} days | يومان | Review | |
| `screen.days`, for 3 to 10 | {count} days | {count} أيام | Review | |
| `screen.days`, for 11 to 99 | {count} days | {count} يومًا | Review | |
| `screen.days`, for 100, 101, 102 | {count} days | {count} يوم | Review | |
| `screen.items`, for 1 | {count} item | عنصر واحد | Review | |
| `screen.items`, for 0 | {count} items | لا عناصر | Review | |
| `screen.items`, for 2 | {count} items | عنصران | Review | |
| `screen.items`, for 3 to 10 | {count} items | {count} عناصر | Review | |
| `screen.items`, for 11 to 99 | {count} items | {count} عنصرًا | Review | |
| `screen.items`, for 100, 101, 102 | {count} items | {count} عنصر | Review | |
| `screen.entity` | Entity | الكيان | Microsoft `DMF:@DMF44` | |
| `screen.overdue` | Overdue | متأخر | Microsoft `Proj:Overdue` | |
| `screen.oldest` | Oldest | الأقدم | Review | |
| `screen.unitScope` | KWD thousands, {scope} | بآلاف الدنانير الكويتية، {scope} | Review | |
| `screen.unitPeriod` | KWD thousands, {scope}, {period} | بآلاف الدنانير الكويتية، {scope}، {period} | Review | |
| `screen.target` | Target {target} days | المستهدف بالأيام: {target} | Review | |
| `screen.aboveTarget` | Above target | أعلى من المستهدف | Review | |
| `screen.withinTarget` | Within target | ضمن المستهدف | Review | |
| `screen.daysToPay` | Days to pay (DPO) | أيام السداد للموردين | Review | |
| `screen.fm.heatmapNote` | KWD thousands, by days waiting, {scope} | بآلاف الدنانير الكويتية، حسب أيام الانتظار، {scope} | Review | |
| `screen.fm.close` | {month} close | إقفال {month} | Review | |
| `screen.fm.tasksDone` | {done} of {total} tasks done | المهام المنجزة: {done} من {total} | Review | |
| `screen.fm.late`, for 1 | {owner}, {count} day late | {owner}، متأخرة يومًا واحدًا | Review | |
| `screen.fm.late`, for 0 | {owner}, {count} days late | {owner}، بلا تأخير | Review | |
| `screen.fm.late`, for 2 | {owner}, {count} days late | {owner}، متأخرة يومين | Review | |
| `screen.fm.late`, for 3 to 10 | {owner}, {count} days late | {owner}، متأخرة {count} أيام | Review | |
| `screen.fm.late`, for 11 to 99 | {owner}, {count} days late | {owner}، متأخرة {count} يومًا | Review | |
| `screen.fm.late`, for 100, 101, 102 | {owner}, {count} days late | {owner}، متأخرة {count} يوم | Review | |
| `screen.fm.waitingFor` | {owner}, waiting for {what} | {owner}، بانتظار {what} | Review | |
| `screen.fm.open` | {owner} | {owner} | Review | |
| `screen.fm.approvalsWaiting` | Approvals waiting | موافقات بالانتظار | Review | |
| `screen.fm.overdueReceivables` | Overdue receivables | ذمم مدينة متأخرة | Review | |
| `screen.fm.overduePayables` | Overdue payables | ذمم دائنة متأخرة | Review | |
| `screen.fm.ofReceivables` | {share} of receivables | {share} من الذمم المدينة | Review | |
| `screen.fm.ofPayables` | {share} of payables | {share} من الذمم الدائنة | Review | |
| `screen.fm.bankBalance` | Bank balance | الرصيد البنكي | Microsoft `SYS:@SYS179446` | |
| `screen.fm.accounts`, for 1 | {count} account | حساب واحد | Review | |
| `screen.fm.accounts`, for 0 | {count} accounts | لا حسابات | Review | |
| `screen.fm.accounts`, for 2 | {count} accounts | حسابان | Review | |
| `screen.fm.accounts`, for 3 to 10 | {count} accounts | {count} حسابات | Review | |
| `screen.fm.accounts`, for 11 to 99 | {count} accounts | {count} حسابًا | Review | |
| `screen.fm.accounts`, for 100, 101, 102 | {count} accounts | {count} حساب | Review | |
| `screen.fm.unreconciled` | Unreconciled bank lines | سطور بنكية غير مسواة | Review | |
| `screen.fm.aboveLimit` | Above the limit of {limit} | أعلى من الحد {limit} | Review | |
| `screen.fm.withinLimit` | Within the limit of {limit} | ضمن الحد {limit} | Review | |
| `screen.fm.otherApprovalsNote` | Oldest first, {scope} | الأقدم أولاً، {scope} | Review | |
| `screen.fm.budgetUsed` | Budget used, year to date | المستخدم من الموازنة، السنة حتى تاريخه | Review | |
| `screen.fm.budgetNote` | By department, all entities. Alert at 95% | حسب القسم، كل الكيانات. تنبيه عند 95% | Review | |
| `screen.fm.nearLimit` | Near limit | قريب من الحد | Review | |
| `screen.fm.overBudget` | Over budget | تجاوز الموازنة | Review | |
| `screen.fm.noBudgets` | No department budgets are set. | لم تُحدد موازنات للأقسام. | Review | |
| `screen.fm.bankAccounts` | Bank accounts | الحسابات البنكية | Microsoft `SYS:@SYS115283` | |
| `screen.fm.account` | Account | الحساب | Microsoft `AccountsPayable:AccountField` | |
| `screen.fm.balance` | Balance | الرصيد | Microsoft `AccountsPayable:Balance` | |
| `screen.fm.noBanks` | No bank accounts for this selection. | لا توجد حسابات بنكية لهذا التحديد. | Review | |
| `screen.ap.nextRun` | Next payment run | دورة الدفع التالية | Review | |
| `screen.ap.noRun` | No payment run is planned for this selection. | لا توجد دورة دفع مخططة لهذا التحديد. | Review | |
| `screen.ap.vendors` | Vendors | الموردون | Microsoft `RET:@RET2032` | |
| `screen.ap.proposal` | Proposal created | تم إنشاء المقترح | Review | |
| `screen.ap.bankChecked` | Bank details checked | تم التحقق من البيانات البنكية | Review | |
| `screen.ap.approval` | Approval | الموافقة | Microsoft `SYS:@SYS108667` | |
| `screen.ap.done` | Done | تم | Microsoft `WAX:WHSMobileAppStepChangeWarehouseSuccess` | |
| `screen.ap.notDone` | Not yet | ليس بعد | Review | |
| `screen.ap.notWaiting` | Not waiting | لا ينتظر الموافقة | Review | |
| `screen.ap.overduePayables` | Overdue payables | ذمم دائنة متأخرة | Review | |
| `screen.ap.dueWeekOf` | Due in the week of {date} | مستحق في أسبوع {date} | Review | |
| `screen.ap.onHold` | {amount} on hold | {amount} معلق | Review | |
| `screen.ap.nothingOnHold` | Nothing on hold | لا شيء معلق | Review | |
| `screen.ap.exceptions` | Invoices with exceptions | فواتير بها استثناءات | Review | |
| `screen.ap.inTotal` | {amount} in total | الإجمالي {amount} | Review | |
| `screen.ap.daysToApprove` | Days to approve an invoice | أيام الموافقة على الفاتورة | Review | |
| `screen.ap.allEntitiesTarget` | All entities. Target {target} days | كل الكيانات. المستهدف بالأيام: {target} | Review | |
| `screen.ap.invoicesOnHold` | Invoices on hold | فواتير معلقة | Review | |
| `screen.ap.cycleNote` | Average per month, all entities | المتوسط الشهري، كل الكيانات | Review | |
| `screen.ap.invoicesWaiting` | Invoices waiting for approval | فواتير بانتظار الموافقة | Review | |
| `screen.ap.overdueVendors` | Largest overdue vendors | أكبر أرصدة الموردين المتأخرة | Review | |
| `screen.ap.vendor` | Vendor | المورد | Microsoft `RET:@RET1515` | |
| `screen.ap.noOverdueVendors` | No vendors are overdue for this selection. | لا توجد أرصدة متأخرة للموردين لهذا التحديد. | Review | |
| `screen.cfo.revenue` | Revenue | الإيراد | Microsoft `Budget:RegisterEntryTemplateRevenue` | |
| `screen.cfo.grossMargin` | Gross margin | إجمالي هامش الربح | Microsoft `Proj:GrossMarginChart` | |
| `screen.cfo.netProfit` | Net profit | صافي الربح | Review | |
| `screen.cfo.againstBudget` | {value} against budget | {value} مقارنة بالموازنة | Review | |
| `screen.cfo.trend` | {measure} by month this year | {measure} حسب الشهر هذا العام | Review | |
| `screen.cfo.daysToCollect` | Days to collect (DSO) | أيام التحصيل من العملاء | Review | |
| `screen.cfo.yearToDate` | January to {month} | من يناير إلى {month} | Review | |
| `screen.cfo.provisional` | {period}. {month} is provisional: the close is {percent} complete. | {period}. أرقام {month} مؤقتة: اكتمل {percent} من الإقفال. | Review | |
| `screen.cfo.final` | {period}. The close is complete. | {period}. اكتمل الإقفال. | Review | |
| `screen.cfo.entityNote` | KWD thousands, all entities, {period}. Select a bar to show that entity | بآلاف الدنانير الكويتية، كل الكيانات، {period}. حدد عمودًا لعرض ذلك الكيان | Review | |
| `screen.cfo.commentary` | Commentary for review | تعليق للمراجعة | Review | |
| `screen.cfo.draft` | Draft | مسودة | Microsoft `Warranty:WarrantyGroupStatusDraft` | |
| `screen.cfo.commentaryNote` | Every figure here is calculated by rules. In the live version, AI only improves the wording, and you approve it before use. | كل رقم هنا محسوب بالقواعد. في الإصدار الفعلي، يحسّن الذكاء الاصطناعي الصياغة فقط، وتوافق عليها أنت قبل استخدامها. | Review | |
| `screen.cfo.highValue` | Other high-value approvals | موافقات أخرى عالية القيمة | Review | |
| `screen.cfo.highValueNote` | At or above {limit}, KWD thousands | بقيمة {limit} أو أكثر، بآلاف الدنانير الكويتية | Review | |
| `screen.cfo.overdueCustomers` | Largest overdue customers | أكبر أرصدة العملاء المتأخرة | Review | |
| `screen.cfo.customer` | Customer | العميل | Microsoft `AccountsReceivable:CustInvoiceJournalTemplateCustomer` | |
| `screen.cfo.noOverdueCustomers` | No customers are overdue for this selection. | لا توجد أرصدة متأخرة للعملاء لهذا التحديد. | Review | |

### Debt and covenants

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `debt.title` | Debt and covenants | الديون والتعهدات المصرفية | Review | |
| `debt.scope` | Debt and facilities: {scope}, as at {date} | الديون والتسهيلات: {scope}، حتى {date} | Review | |
| `debt.total` | Total debt | إجمالي الدين | Review | |
| `debt.undrawn` | Undrawn facilities | التسهيلات غير المسحوبة | Review | |
| `debt.nextRepayment` | Next repayment | السداد القادم | Review | |
| `debt.repaymentOn` | {amount} on {date} | {amount} في {date} | Review | |
| `debt.noRepayment` | No repayment is due for this selection. | لا توجد دفعة سداد مستحقة لهذا التحديد. | Review | |
| `debt.covenantScope` | Covenants are tested for all entities together, over the twelve months to {month}. The Period filter does not change them. | تُختبر التعهدات لكل الكيانات معًا، عن الاثني عشر شهرًا المنتهية في {month}. ولا يغيرها عامل تصفية الفترة. | Review | |
| `debt.covenants` | Covenants | التعهدات | Review | |
| `debt.covenant` | Covenant | التعهد | Review | |
| `debt.actual` | Actual | الفعلي | Review | |
| `debt.limit` | Limit | الحد | Review | |
| `debt.headroom` | Headroom | الهامش المتاح | Review | |
| `debt.status` | Status | الحالة | Review | |
| `debt.certificate` | Next certificate due | موعد الشهادة القادمة | Review | |
| `debt.maximum` | At most {value} | بحد أقصى {value} | Review | |
| `debt.minimum` | At least {value} | بحد أدنى {value} | Review | |
| `debt.times` | {n}x | {n} مرة | Review | |
| `debt.formula` | {top} ÷ {bottom} | {top} ÷ {bottom} | Review | |
| `debt.statuses.met` | Met | مستوفى | Review | |
| `debt.statuses.nearLimit` | Near the limit | قريب من الحد | Review | |
| `debt.statuses.breached` | Breached | تم تجاوز الحد | Review | |
| `debt.measures.totalDebt` | Total debt | إجمالي الدين | Review | |
| `debt.measures.cash` | Cash | النقد | Review | |
| `debt.measures.ebitda` | EBITDA | الربح قبل الفوائد والضرائب والإهلاك | Review | |
| `debt.measures.interest` | Interest | الفوائد | Review | |
| `debt.measures.principal` | Principal repaid | أصل الدين المسدد | Review | |
| `debt.measures.operatingCashFlow` | Operating cash flow | التدفق النقدي التشغيلي | Review | |
| `debt.notAvailable` | Not available | غير متوفر | Review | |
| `debt.noCovenants` | No covenants are set. | لم تُحدد أي تعهدات. | Review | |
| `debt.sampleNote` | Sample data. Covenant definitions and limits are examples, not from a loan agreement. EBITDA is revenue less direct, staff and other costs. | بيانات تجريبية. تعريفات التعهدات وحدودها أمثلة وليست من اتفاقية قرض. الربح قبل الفوائد والضرائب والإهلاك هو الإيراد ناقص التكاليف المباشرة وتكاليف الموظفين والتكاليف الأخرى. | Review | |
| `debt.note` | Latest position, not the certified test. | الوضع الحالي، وليس الاختبار المعتمد. | Review | |

### Loading and errors

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `section.loading` | Loading… | جارٍ التحميل… | Review | |
| `section.failed` | This section could not be loaded. The rest of the page still works. Refresh the page to try again. | تعذر تحميل هذا القسم. بقية الصفحة تعمل. حدِّث الصفحة للمحاولة مرة أخرى. | Review | |

### Key figures

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `kpi.noData` | No data | بلا بيانات | Microsoft `RET:@RET712` | |

### Confirming a change

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `confirm.confirm` | Confirm | تأكيد | Microsoft `CashManagement:Confirm` | |
| `confirm.cancel` | Cancel | إلغاء | Microsoft `AccountsReceivable:CancelButton` | |
| `confirm.working` | Working… | جارٍ التنفيذ… | Review | |
| `confirm.refused` | This change is no longer allowed: {reason} | لم يعد هذا التغيير مسموحًا به: {reason} | Review | |
| `confirm.done` | Done. | تم. | Microsoft `WAX:WHSMobileAppStepChangeWarehouseSuccess` | |
| `confirm.notDone` | Not done: {reason} | لم يتم: {reason} | Review | |
| `confirm.error` | Something went wrong. Nothing was changed. | حدث خطأ. لم يتغير شيء. | Review | |

### Appearance

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `appearance.title` | Appearance | المظهر | Microsoft `SYS:@SYS120256` | |
| `appearance.mode` | Light or dark | فاتح أو داكن | Review | |
| `appearance.modes.light` | Light | فاتح | Microsoft `WAX:MobileAppDisplayColorThemeLight` | |
| `appearance.modes.dark` | Dark | داكن | Microsoft `WAX:MobileAppDisplayColorThemeDark` | |
| `appearance.modes.auto` | Automatic | تلقائي | Microsoft `AccountsPayable:PrepaymentApplicationAutomatic` | |
| `appearance.palette` | Colour palette | لوحة الألوان | Review | |
| `appearance.brandColours` | Brand | العلامة التجارية | Microsoft `GBR:@GBR245` | |
| `appearance.paletteNote` | Your palette changes your own screen only. Presentations keep the brand colours. | تغيّر لوحة الألوان شاشتك فقط. تحتفظ العروض التقديمية بألوان العلامة التجارية. | Review | |
| `appearance.brand` | Brand | العلامة التجارية | Microsoft `GBR:@GBR245` | |
| `appearance.inUse` | In use | قيد الاستخدام | Microsoft `RET:@RET2579` | |
| `appearance.editBrand` | Edit this brand | تحرير هذه العلامة التجارية | Review | |
| `appearance.name` | Name | الاسم | Microsoft `AccountsPayable:VendAgingDataStorageName` | |
| `appearance.mainColour` | Main colour | اللون الرئيسي | Review | |
| `appearance.accentColour` | Accent colour | اللون المميز | Review | |
| `appearance.logo` | Logo (PNG, JPEG or SVG, under 500 KB) | الشعار (PNG أو JPEG أو SVG، أقل من 500 كيلوبايت) | Review | |
| `appearance.readableNote` | Text and chart colours adjust by themselves to stay readable. Red and green always mean the same thing. | تتكيف ألوان النص والمخططات تلقائيًا لتبقى مقروءة. للأحمر والأخضر المعنى نفسه دائمًا. | Review | |
| `appearance.restore` | Restore original | استعادة الأصل | Review | |
| `appearance.messages.type` | That file is not a PNG, JPEG or SVG. Choose another logo. | هذا الملف ليس PNG أو JPEG أو SVG. اختر شعارًا آخر. | Review | |
| `appearance.messages.size` | That file is over 500 KB. Choose a smaller logo. | حجم هذا الملف أكبر من 500 كيلوبايت. اختر شعارًا أصغر. | Review | |
| `appearance.messages.empty` | That file is empty. Choose another logo. | هذا الملف فارغ. اختر شعارًا آخر. | Review | |
| `appearance.messages.unreadable` | That file could not be read. Choose another logo. | تعذرت قراءة هذا الملف. اختر شعارًا آخر. | Review | |
| `appearance.messages.logoSaved` | Logo updated. | تم تحديث الشعار. | Review | |
| `appearance.messages.notSaved` | Your choices could not be saved on this device. They last until you close the page. | تعذر حفظ اختياراتك على هذا الجهاز. تبقى حتى تغلق الصفحة. | Review | |

### Brands

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `brands.client` | Client brand (placeholder colours) | علامة العميل (ألوان مؤقتة) | Review | |
| `brands.company` | Company brand (placeholder colours) | علامة الشركة (ألوان مؤقتة) | Review | |
| `brands.default` | Default brand | العلامة الافتراضية | Review | |

### Colour palettes

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `palettes.gulf` | Gulf blue and sand | أزرق خليجي ورملي | Review | |
| `palettes.emerald` | Emerald and gold | زمردي وذهبي | Review | |
| `palettes.pearl` | Turquoise and pearl | فيروزي ولؤلؤي | Review | |
| `palettes.royal` | Royal blue and gold | أزرق ملكي وذهبي | Review | |
| `palettes.burgundy` | Burgundy and sand | عنابي ورملي | Review | |
| `palettes.palm` | Date palm | نخيل التمر | Review | |
| `palettes.sky` | Sky and ivory | سماوي وعاجي | Review | |
| `palettes.plum` | Plum and rose | برقوقي ووردي | Review | |
| `palettes.stone` | Stone | حجري | Review | |

### Charts

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `charts.legend` | Key | المفتاح | Microsoft `CLMIntegration:ServiceOperationKey` | |
| `charts.showTable` | Show table | عرض الجدول | Review | |
| `charts.showChart` | Show chart | عرض المخطط | Review | |
| `charts.failed` | This chart could not be drawn. Use Show table to see the figures. | تعذر رسم هذا المخطط. استخدم "عرض الجدول" لرؤية الأرقام. | Review | |
| `charts.unit` | KWD thousands | بآلاف الدنانير الكويتية | Review | |
| `charts.heatmap.title` | Approval value by type and waiting time | قيمة الموافقات حسب النوع ومدة الانتظار | Review | |
| `charts.ring.title` | Period close | إقفال الفترة | Microsoft `SYS:@SYS329979` | |
| `charts.due.title` | Payments due by week | المدفوعات المستحقة حسب الأسبوع | Review | |
| `charts.cash.title` | 13-week cash forecast | تقدير النقدية لمدة 13 أسبوعًا | Review | |
| `charts.bridge.title` | Budget to actual profit | من الموازنة إلى الربح الفعلي | Review | |
| `charts.entity.title` | Net profit by entity | صافي الربح حسب الكيان | Review | |
| `charts.ageing.title` | Receivables and payables by age | الذمم المدينة والدائنة حسب العمر | Review | |
| `charts.holds.title` | Reasons for holds | أسباب التعليق | Review | |
| `charts.cycle.title` | Days to approve by month | أيام الموافقة حسب الشهر | Review | |
| `charts.trend.title` | Revenue by month | الإيراد حسب الشهر | Review | |
| `charts.heatmap.label` | Approval value by type and days waiting, in KWD thousands. {count} approvals worth {amount} are waiting. | قيمة الموافقات حسب النوع وأيام الانتظار، بآلاف الدنانير الكويتية. عدد الموافقات بالانتظار: {count}، بقيمة {amount}. | Review | |
| `charts.heatmap.empty` | No approvals are waiting. | لا توجد موافقات بالانتظار. | Review | |
| `charts.heatmap.type` | Type | النوع | Microsoft `Budget:ElementType` | |
| `charts.ring.label` | {done} of {total} close tasks done, {percent}. | تم إنجاز {done} من {total} من مهام الإقفال، {percent}. | Review | |
| `charts.ring.empty` | There are no close tasks for this period. | لا توجد مهام إقفال لهذه الفترة. | Review | |
| `charts.ring.status` | Tasks | المهام | Microsoft `DMP:@DMP1168` | |
| `charts.ring.count` | Number | العدد | Microsoft `CashManagement:InvoiceNumber` | |
| `charts.ring.done` | Done | تم | Microsoft `WAX:WHSMobileAppStepChangeWarehouseSuccess` | |
| `charts.ring.open` | Open | مفتوحة | Microsoft `AccountsReceivable:PrepaymentInvoiceStatusOpen` | |
| `charts.cash.label` | Cash forecast by week, in KWD thousands. The minimum is {minimum}. The lowest point is {lowest} in the week of {date}. | تقدير النقدية حسب الأسبوع، بآلاف الدنانير الكويتية. الحد الأدنى {minimum}. أدنى نقطة {lowest} في أسبوع {date}. | Review | |
| `charts.cash.empty` | There is no cash forecast for this selection. | لا يوجد تقدير للنقدية لهذا التحديد. | Review | |
| `charts.cash.balance` | Forecast balance | الرصيد المتوقع | Review | |
| `charts.cash.minimum` | Minimum {amount} | الحد الأدنى {amount} | Review | |
| `charts.cash.lowest` | Lowest {amount} | الأدنى {amount} | Review | |
| `charts.cash.week` | Week starting | بداية الأسبوع | Review | |
| `charts.cash.status` | Against minimum | مقارنة بالحد الأدنى | Review | |
| `charts.cash.below` | Below minimum | أقل من الحد الأدنى | Review | |
| `charts.cash.notBelow` | At or above minimum | عند الحد الأدنى أو أعلى | Review | |
| `charts.bridge.label` | Net profit from budget to actual, in KWD thousands. Budget {budget}, actual {actual}. | صافي الربح من الموازنة إلى الفعلي، بآلاف الدنانير الكويتية. الموازنة {budget}، الفعلي {actual}. | Review | |
| `charts.bridge.empty` | There are no results for this selection. | لا توجد نتائج لهذا التحديد. | Review | |
| `charts.bridge.budget` | Budget | الموازنة | Microsoft `Budget:Budget` | |
| `charts.bridge.actual` | Actual | الفعلي | Microsoft `DMP:@DMP1435` | |
| `charts.bridge.step` | Step | الخطوة | Microsoft `Instruction:MRGuideTypeStep` | |
| `charts.bridge.amount` | Amount | المبلغ | Microsoft `AccountsReceivable:CustCollectionsAgedBalancesChartDataTitle` | |
| `charts.bridge.effect` | Effect | الأثر | Review | |
| `charts.bridge.netProfit` | Net profit | صافي الربح | Review | |
| `charts.bridge.helps` | Helps profit | يزيد الربح | Review | |
| `charts.bridge.reduces` | Reduces profit | يخفض الربح | Review | |
| `charts.bridge.none` | No effect | بلا أثر | Review | |
| `charts.entity.label` | Net profit by entity against budget, in KWD thousands. Select a bar to show that entity. | صافي الربح حسب الكيان مقارنة بالموازنة، بآلاف الدنانير الكويتية. حدد عمودًا لعرض ذلك الكيان. | Review | |
| `charts.entity.empty` | There are no results for this selection. | لا توجد نتائج لهذا التحديد. | Review | |
| `charts.entity.entity` | Entity | الكيان | Microsoft `DMF:@DMF44` | |
| `charts.entity.budget` | Budget | الموازنة | Microsoft `Budget:Budget` | |
| `charts.entity.actual` | Actual | الفعلي | Microsoft `DMP:@DMP1435` | |
| `charts.entity.show` | Show {entity} | عرض {entity} | Review | |
| `charts.entity.showing` | Showing | معروض الآن | Review | |
| `charts.entity.filter` | Filter | عامل التصفية | Microsoft `Budget:BudgetInquiryFilterButtonText` | |
| `charts.ageing.label` | Receivables and payables by age, in KWD thousands. | الذمم المدينة والدائنة حسب العمر، بآلاف الدنانير الكويتية. | Review | |
| `charts.ageing.empty` | There are no open receivables or payables. | لا توجد ذمم مدينة أو دائنة مفتوحة. | Review | |
| `charts.ageing.age` | Age | العمر | Microsoft `SYS:@SYS10445` | |
| `charts.ageing.receivables` | Receivables | الذمم المدينة | Review | |
| `charts.ageing.payables` | Payables | الذمم الدائنة | Review | |
| `charts.due.label` | Payments due by week, ready to pay and on hold, in KWD thousands. | المدفوعات المستحقة حسب الأسبوع، الجاهزة للدفع والمعلقة، بآلاف الدنانير الكويتية. | Review | |
| `charts.due.empty` | No payments are due. | لا توجد مدفوعات مستحقة. | Review | |
| `charts.due.overdue` | Overdue | متأخر | Microsoft `Proj:Overdue` | |
| `charts.due.ready` | Ready to pay | جاهز للدفع | Microsoft `SYS:@SYS101297` | |
| `charts.due.onHold` | On hold | معلق | Review | |
| `charts.due.total` | Total | الإجمالي | Microsoft `Bank:Total` | |
| `charts.due.week` | Week starting | بداية الأسبوع | Review | |
| `charts.holds.label` | Value of invoices on hold by reason, in KWD thousands. | قيمة الفواتير المعلقة حسب السبب، بآلاف الدنانير الكويتية. | Review | |
| `charts.holds.empty` | No invoices are on hold. | لا توجد فواتير معلقة. | Review | |
| `charts.holds.reason` | Reason | السبب | Microsoft `TRX:@TRX467` | |
| `charts.holds.count` | Invoices | الفواتير | Microsoft `AccountsPayable:Invoices` | |
| `charts.holds.amount` | Amount | المبلغ | Microsoft `AccountsReceivable:CustCollectionsAgedBalancesChartDataTitle` | |
| `charts.cycle.label` | Average days to approve a vendor invoice by month, against a target of {target} days. | متوسط أيام الموافقة على فاتورة المورد حسب الشهر. المستهدف بالأيام: {target}. | Review | |
| `charts.cycle.empty` | There is no approval history yet. | لا يوجد سجل موافقات حتى الآن. | Review | |
| `charts.cycle.average` | Average days | متوسط الأيام | Review | |
| `charts.cycle.target` | Target {target} | المستهدف {target} | Review | |
| `charts.cycle.month` | Month | الشهر | Microsoft `Res:Month` | |
| `charts.trend.empty` | No trend yet. | لا يوجد اتجاه حتى الآن. | Review | |
| `charts.trend.month` | Month | الشهر | Microsoft `Res:Month` | |

### Approval types

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `approvalTypes.vendorInvoice` | Vendor invoice | فاتورة المورد | Microsoft `AccountsPayable:CapturedInvoiceTargetInvoiceTypePendingVendorInvoice` | |
| `approvalTypes.paymentProposal` | Payment proposal | مقترح الدفع | Review | |
| `approvalTypes.journal` | Journal | دفتر اليومية | Microsoft `FixedAssets:AssetBatchJournal` | |
| `approvalTypes.purchaseOrder` | Purchase order | أمر الشراء | Microsoft `ProcurementAndSourcing:PurchRootConsistencyCheck_Description` | |
| `approvalTypes.budgetRevision` | Budget revision | مراجعة الموازنة | Microsoft `Budget:BudgetRevisionCreateButton` | |
| `approvalTypes.customerCreditNote` | Customer credit note | إشعار دائن للعميل | Review | |
| `approvalTypes.assetDisposal` | Asset disposal | التخلص من أصل | Review | |

### Waiting time groups

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `waitingGroups.0-2` | 0–2 days | حتى يومين | Review | |
| `waitingGroups.3-5` | 3–5 days | من 3 إلى 5 أيام | Review | |
| `waitingGroups.6-8` | 6–8 days | من 6 إلى 8 أيام | Review | |
| `waitingGroups.9+` | 9+ days | 9 أيام فأكثر | Review | |

### Reasons for a hold

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `holdReasons.priceAbovePurchaseOrder` | Price above purchase order | السعر أعلى من أمر الشراء | Review | |
| `holdReasons.goodsNotReceived` | Goods not received | البضاعة غير مستلمة | Review | |
| `holdReasons.noPurchaseOrder` | No purchase order | لا يوجد أمر شراء | Review | |
| `holdReasons.possibleDuplicate` | Possible duplicate | احتمال تكرار الفاتورة | Review | |
| `holdReasons.quantityAboveReceipt` | Quantity above receipt | الكمية أعلى من المستلم | Review | |

### Ageing groups

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `ageingGroups.notDue` | Not due | غير مستحق | Review | |
| `ageingGroups.days1to30` | 1 to 30 days | من 1 إلى 30 يومًا | Review | |
| `ageingGroups.days31to60` | 31 to 60 days | من 31 إلى 60 يومًا | Review | |
| `ageingGroups.days61to90` | 61 to 90 days | من 61 إلى 90 يومًا | Review | |
| `ageingGroups.over90` | Over 90 days | أكثر من 90 يومًا | Review | |

### Profit lines

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `profitLines.revenue` | Revenue | الإيراد | Microsoft `Budget:RegisterEntryTemplateRevenue` | |
| `profitLines.directCost` | Direct cost | التكلفة المباشرة | Microsoft `GBR:@GBR928` | |
| `profitLines.staffCost` | Staff cost | تكلفة الموظفين | Review | |
| `profitLines.otherCost` | Other cost | تكلفة أخرى | Microsoft `RET:@RET1025` | |

### Chart test page

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `gallery.title` | Charts | المخططات | Microsoft `CostManagement:CostManagement_CostCalculationCompareDialog_CostCalculationCompareChartsTabPage` | |
| `gallery.note` | A page for checking the charts during development. It is not part of the app. | صفحة لفحص المخططات أثناء التطوير. ليست جزءًا من التطبيق. | Review | |
| `gallery.empty` | Show charts without data | عرض المخططات بلا بيانات | Review | |

### Terms used inside sentences

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `terms.revenue` | revenue | الإيراد | Microsoft `Budget:RegisterEntryTemplateRevenue` | |
| `terms.directCost` | direct cost | التكلفة المباشرة | Microsoft `GBR:@GBR928` | |
| `terms.staffCost` | staff cost | تكلفة الموظفين | Review | |
| `terms.otherCost` | other cost | التكلفة الأخرى | Review | |

### Sentences written by the rules

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `rules.profit.below` | Net profit is {amount}, {difference} below budget. | صافي الربح {amount}، أقل من الموازنة بمقدار {difference}. | Review | |
| `rules.profit.above` | Net profit is {amount}, {difference} above budget. | صافي الربح {amount}، أعلى من الموازنة بمقدار {difference}. | Review | |
| `rules.profit.onBudget` | Net profit is {amount}, on budget. | صافي الربح {amount}، مطابق للموازنة. | Review | |
| `rules.cause.largest` | The largest negative effect is {line}, at {amount}. | أكبر أثر سلبي هو {line}، بمبلغ {amount}. | Review | |
| `rules.cause.none` | Every line is at or better than budget. | كل البنود مطابقة للموازنة أو أفضل منها. | Review | |
| `rules.entity.behind` | {entity} is furthest behind, {amount} under its profit budget with gross margin at {actualMargin} against {budgetMargin}. | {entity} هي الأبعد عن الموازنة، بربح أقل بمقدار {amount} وإجمالي هامش ربح {actualMargin} مقابل {budgetMargin}. | Review | |
| `rules.entity.behindNoMargin` | {entity} is furthest behind, {amount} under its profit budget. | {entity} هي الأبعد عن الموازنة، بربح أقل بمقدار {amount}. | Review | |
| `rules.entity.onBudget` | {entity} is on its profit budget. | ربح {entity} مطابق للموازنة. | Review | |
| `rules.entity.ahead` | {entity} is {amount} ahead of its profit budget. | ربح {entity} أعلى من الموازنة بمقدار {amount}. | Review | |
| `rules.cash.below` | Cash falls below the {minimum} minimum in the week of {date}. | تنخفض النقدية عن الحد الأدنى {minimum} في أسبوع {date}. | Review | |
| `rules.cash.above`, for 1 | Cash stays above the {minimum} minimum for {count} week. | تبقى النقدية أعلى من الحد الأدنى {minimum} لمدة أسبوع واحد. | Review | |
| `rules.cash.above`, for 0 | Cash stays above the {minimum} minimum for {count} weeks. | تبقى النقدية أعلى من الحد الأدنى {minimum}. | Review | |
| `rules.cash.above`, for 2 | Cash stays above the {minimum} minimum for {count} weeks. | تبقى النقدية أعلى من الحد الأدنى {minimum} لمدة أسبوعين. | Review | |
| `rules.cash.above`, for 3 to 10 | Cash stays above the {minimum} minimum for {count} weeks. | تبقى النقدية أعلى من الحد الأدنى {minimum} لمدة {count} أسابيع. | Review | |
| `rules.cash.above`, for 11 to 99 | Cash stays above the {minimum} minimum for {count} weeks. | تبقى النقدية أعلى من الحد الأدنى {minimum} لمدة {count} أسبوعًا. | Review | |
| `rules.cash.above`, for 100, 101, 102 | Cash stays above the {minimum} minimum for {count} weeks. | تبقى النقدية أعلى من الحد الأدنى {minimum} لمدة {count} أسبوع. | Review | |
| `rules.cash.noForecast` | There is no cash forecast for this selection. | لا يوجد تقدير للنقدية لهذا التحديد. | Review | |
| `rules.cash.lowest` | The lowest point is {amount} in the week of {date}, from {opening} today. | أدنى نقطة {amount} في أسبوع {date}، من {opening} اليوم. | Review | |
| `rules.approvals.none` | No approvals are waiting. | لا توجد موافقات بالانتظار. | Review | |
| `rules.approvals.waiting`, for 1 | {count} approval is waiting, {late} for more than {days} days. | موافقة واحدة بالانتظار. المتأخر منها أكثر من {days} أيام: {late}. | Review | |
| `rules.approvals.waiting`, for 0 | {count} approvals are waiting, {late} for more than {days} days. | لا توجد موافقات بالانتظار. المتأخر منها أكثر من {days} أيام: {late}. | Review | |
| `rules.approvals.waiting`, for 2 | {count} approvals are waiting, {late} for more than {days} days. | موافقتان بالانتظار. المتأخر منها أكثر من {days} أيام: {late}. | Review | |
| `rules.approvals.waiting`, for 3 to 10 | {count} approvals are waiting, {late} for more than {days} days. | {count} موافقات بالانتظار. المتأخر منها أكثر من {days} أيام: {late}. | Review | |
| `rules.approvals.waiting`, for 11 to 99 | {count} approvals are waiting, {late} for more than {days} days. | {count} موافقة بالانتظار. المتأخر منها أكثر من {days} أيام: {late}. | Review | |
| `rules.approvals.waiting`, for 100, 101, 102 | {count} approvals are waiting, {late} for more than {days} days. | {count} موافقة بالانتظار. المتأخر منها أكثر من {days} أيام: {late}. | Review | |
| `rules.close.late`, for 1 | {count} close task is late, which holds up the {month} consolidation. | مهمة إقفال واحدة متأخرة، وهذا يؤخر توحيد {month}. | Review | |
| `rules.close.late`, for 0 | {count} close tasks are late, which holds up the {month} consolidation. | لا توجد مهام إقفال متأخرة لشهر {month}. | Review | |
| `rules.close.late`, for 2 | {count} close tasks are late, which holds up the {month} consolidation. | مهمتا إقفال متأخرتان، وهذا يؤخر توحيد {month}. | Review | |
| `rules.close.late`, for 3 to 10 | {count} close tasks are late, which holds up the {month} consolidation. | {count} مهام إقفال متأخرة، وهذا يؤخر توحيد {month}. | Review | |
| `rules.close.late`, for 11 to 99 | {count} close tasks are late, which holds up the {month} consolidation. | {count} مهمة إقفال متأخرة، وهذا يؤخر توحيد {month}. | Review | |
| `rules.close.late`, for 100, 101, 102 | {count} close tasks are late, which holds up the {month} consolidation. | {count} مهمة إقفال متأخرة، وهذا يؤخر توحيد {month}. | Review | |
| `rules.close.allDone` | All {month} close tasks are done. | تم إنجاز كل مهام إقفال {month}. | Review | |
| `rules.close.noneLate` | No close tasks are late. Consolidation can start. | لا توجد مهام إقفال متأخرة. يمكن بدء التوحيد. | Review | |
| `rules.payables.onHold` | {amount} of overdue payables is on hold. | {amount} من الذمم الدائنة المتأخرة معلق. | Review | |
| `rules.payables.noneOnHold` | No overdue payables are on hold. | لا توجد ذمم دائنة متأخرة معلقة. | Review | |
| `rules.payables.nothingOverdue` | No payables are overdue. | لا توجد ذمم دائنة متأخرة. | Review | |
| `rules.payables.share` | That is {share} of the {overdue} overdue. | هذا يمثل {share} من المتأخر البالغ {overdue}. | Review | |
| `rules.payables.oldest`, for 1 | The oldest hold is {id} from {vendor}, at {count} day. | أقدم فاتورة معلقة هي {id} من {vendor}، منذ يوم واحد. | Review | |
| `rules.payables.oldest`, for 0 | The oldest hold is {id} from {vendor}, at {count} days. | أقدم فاتورة معلقة هي {id} من {vendor}، منذ اليوم. | Review | |
| `rules.payables.oldest`, for 2 | The oldest hold is {id} from {vendor}, at {count} days. | أقدم فاتورة معلقة هي {id} من {vendor}، منذ يومين. | Review | |
| `rules.payables.oldest`, for 3 to 10 | The oldest hold is {id} from {vendor}, at {count} days. | أقدم فاتورة معلقة هي {id} من {vendor}، منذ {count} أيام. | Review | |
| `rules.payables.oldest`, for 11 to 99 | The oldest hold is {id} from {vendor}, at {count} days. | أقدم فاتورة معلقة هي {id} من {vendor}، منذ {count} يومًا. | Review | |
| `rules.payables.oldest`, for 100, 101, 102 | The oldest hold is {id} from {vendor}, at {count} days. | أقدم فاتورة معلقة هي {id} من {vendor}، منذ {count} يوم. | Review | |
| `rules.payables.noHolds` | No invoices with exceptions are listed. | لا توجد فواتير بها استثناءات. | Review | |
| `rules.buyerMessage` | Hi {buyer},<br><br>Invoice {id} from {vendor} ({amount}) has been on hold for {days}. Reason: {reason}. Please check it and tell me how to proceed.<br><br>Thanks | مرحبًا {buyer}،<br><br>الفاتورة {id} من {vendor} ({amount}) معلقة، والمدة: {days}. السبب: {reason}. يرجى التحقق منها وإبلاغي بكيفية المتابعة.<br><br>شكرًا | Review | |
| `rules.overdue.some` | {amount} of receivables is overdue. | {amount} من الذمم المدينة متأخر. | Review | |
| `rules.overdue.none` | No receivables are overdue. | لا توجد ذمم مدينة متأخرة. | Review | |
| `rules.overdue.share` | Customers owe {amount} past the due date, {share} of receivables. | على العملاء {amount} تجاوزت تاريخ الاستحقاق، أي {share} من الذمم المدينة. | Review | |
| `rules.collect` | Customers take {days} days to pay on average, against a target of {target}. | متوسط أيام السداد من العملاء: {days}، والمستهدف: {target}. | Review | |
| `rules.customers.largest` | {customer} has the largest overdue balance, {amount}. | لدى {customer} أكبر رصيد متأخر، {amount}. | Review | |
| `rules.customers.none` | No customers are overdue. | لا يوجد عملاء متأخرون. | Review | |
| `rules.customers.oldest`, for 1 | The oldest overdue balance is from {customer}, at {count} day. | أقدم رصيد متأخر من {customer}، منذ يوم واحد. | Review | |
| `rules.customers.oldest`, for 0 | The oldest overdue balance is from {customer}, at {count} days. | أقدم رصيد متأخر من {customer}، منذ اليوم. | Review | |
| `rules.customers.oldest`, for 2 | The oldest overdue balance is from {customer}, at {count} days. | أقدم رصيد متأخر من {customer}، منذ يومين. | Review | |
| `rules.customers.oldest`, for 3 to 10 | The oldest overdue balance is from {customer}, at {count} days. | أقدم رصيد متأخر من {customer}، منذ {count} أيام. | Review | |
| `rules.customers.oldest`, for 11 to 99 | The oldest overdue balance is from {customer}, at {count} days. | أقدم رصيد متأخر من {customer}، منذ {count} يومًا. | Review | |
| `rules.customers.oldest`, for 100, 101, 102 | The oldest overdue balance is from {customer}, at {count} days. | أقدم رصيد متأخر من {customer}، منذ {count} يوم. | Review | |
| `rules.revenue.below` | Revenue is {difference} below budget. | الإيراد أقل من الموازنة بنسبة {difference}. | Review | |
| `rules.revenue.above` | Revenue is {difference} above budget. | الإيراد أعلى من الموازنة بنسبة {difference}. | Review | |
| `rules.revenue.onBudget` | Revenue is on budget. | الإيراد مطابق للموازنة. | Review | |
| `rules.revenue.noBudget` | Revenue is {amount}. | الإيراد {amount}. | Review | |
| `rules.budgets.overOne` | {department} is over its year-to-date budget. | تجاوز قسم {department} موازنته للسنة حتى تاريخه. | Review | |
| `rules.budgets.over` | {count} departments are over their year-to-date budgets. | عدد الأقسام التي تجاوزت موازنتها للسنة حتى تاريخه: {count}. | Review | |
| `rules.budgets.nearOne` | {department} is near its year-to-date budget limit. | اقترب قسم {department} من حد موازنته للسنة حتى تاريخه. | Review | |
| `rules.budgets.near` | {count} departments are near their year-to-date budget limits. | عدد الأقسام القريبة من حد موازنتها للسنة حتى تاريخه: {count}. | Review | |
| `rules.budgets.within` | Every department is within its year-to-date budget. | كل الأقسام ضمن موازنتها للسنة حتى تاريخه. | Review | |
| `rules.budgets.none` | No department budgets are set. | لم تُحدد موازنات للأقسام. | Review | |
| `rules.close.percent` | The {month} close is {percent} complete. | اكتمل إقفال {month} بنسبة {percent}. | Review | |
| `rules.close.noTasks` | There are no {month} close tasks. | لا توجد مهام إقفال لشهر {month}. | Review | |
| `rules.decisions.needed`, for 1 | {count} item needs a CFO decision. | عنصر واحد يحتاج إلى قرار من المدير المالي. | Review | |
| `rules.decisions.needed`, for 0 | {count} items need a CFO decision. | لا عناصر تحتاج إلى قرار من المدير المالي. | Review | |
| `rules.decisions.needed`, for 2 | {count} items need a CFO decision. | عنصران يحتاجان إلى قرار من المدير المالي. | Review | |
| `rules.decisions.needed`, for 3 to 10 | {count} items need a CFO decision. | {count} عناصر تحتاج إلى قرار من المدير المالي. | Review | |
| `rules.decisions.needed`, for 11 to 99 | {count} items need a CFO decision. | {count} عنصرًا يحتاج إلى قرار من المدير المالي. | Review | |
| `rules.decisions.needed`, for 100, 101, 102 | {count} items need a CFO decision. | {count} عنصر يحتاج إلى قرار من المدير المالي. | Review | |
| `rules.decisions.none` | No items need a CFO decision. | لا عناصر تحتاج إلى قرار من المدير المالي. | Review | |
| `rules.decisions.worth` | Items that need a decision are worth {amount}. | قيمة العناصر التي تحتاج إلى قرار {amount}. | Review | |

### Changes

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `actions.blocked.payment` | Payments and payment proposals are approved and released in D365, not in this app. | تتم الموافقة على المدفوعات ومقترحات الدفع وإصدارها في D365، وليس في هذا التطبيق. | Review | |
| `actions.blocked.bankDetails` | Vendor bank details are created and changed in D365, not in this app. | يتم إنشاء البيانات البنكية للموردين وتغييرها في D365، وليس في هذا التطبيق. | Review | |
| `actions.blocked.journal` | Journals are posted in D365, not in this app. | يتم ترحيل دفاتر اليومية في D365، وليس في هذا التطبيق. | Review | |
| `actions.blocked.period` | Periods are opened and closed in D365, not in this app. | يتم فتح الفترات وإقفالها في D365، وليس في هذا التطبيق. | Review | |
| `actions.unknown` | This app cannot make that change. | لا يمكن لهذا التطبيق إجراء هذا التغيير. | Review | |
| `actions.roleNotHeld` | You do not have the role this change needs. | ليس لديك الدور المطلوب لهذا التغيير. | Review | |
| `actions.invalid` | The details of this change are not complete, so nothing was changed. | تفاصيل هذا التغيير غير مكتملة، لذلك لم يتغير شيء. | Review | |
| `actions.noData` | The latest data could not be read, so nothing was changed. Try again. | تعذرت قراءة أحدث البيانات، لذلك لم يتغير شيء. حاول مرة أخرى. | Review | |
| `actions.notConfirmed` | This change was not confirmed, so nothing was changed. | لم يتم تأكيد هذا التغيير، لذلك لم يتغير شيء. | Review | |
| `actions.alreadyRun` | This change has already been made. Nothing more was changed. | تم إجراء هذا التغيير من قبل. لم يتغير شيء آخر. | Review | |
| `actions.decide.gone` | {id} is no longer waiting for approval. Someone may have approved or rejected it. | لم يعد {id} بانتظار الموافقة. ربما تمت الموافقة عليه أو رفضه. | Review | |
| `actions.decide.changed` | {id} changed after you reviewed it. It is now {amount}. Open it again and check the new details. | تغير {id} بعد أن راجعته. قيمته الآن {amount}. افتحه مرة أخرى وتحقق من التفاصيل الجديدة. | Review | |
| `actions.decide.changedOrder` | {id} changed after you reviewed it. It is now {amount}, waiting for the {role}. Open it again and check the new details. | تغير {id} بعد أن راجعته. قيمته الآن {amount}، وهو بانتظار {role}. افتحه مرة أخرى وتحقق من التفاصيل الجديدة. | Review | |
| `actions.decide.notYourStep` | {id} is waiting for the {role}, so you cannot act on it now. | {id} بانتظار {role}، لذلك لا يمكنك اتخاذ إجراء بشأنه الآن. | Review | |
| `actions.decide.notYours` | {id} is not one of your approvals. | {id} ليس من موافقاتك. | Review | |
| `actions.decide.ownRequest` | You submitted {id}, so someone else must approve it. | أنت من أرسل {id}، لذلك يجب أن يوافق عليه شخص آخر. | Review | |
| `actions.decide.commentTooLong` | Keep the comment to {max} characters. | الحد الأقصى لطول التعليق بالأحرف: {max}. | Review | |
| `actions.approve.title` | Approve {type} {id} | الموافقة على {type} {id} | Review | |
| `actions.approve.resultNext` | Goes to the {role} | ينتقل إلى {role} | Review | |
| `actions.approve.resultComplete` | The order is fully approved and can be sent to the vendor | اكتملت الموافقة على الأمر ويمكن إرساله إلى المورد | Review | |
| `actions.approve.resultOther` | Your approval is recorded in the workflow | يتم تسجيل موافقتك في سير العمل | Review | |
| `actions.reject.title` | Reject {type} {id} | رفض {type} {id} | Review | |
| `actions.reject.needsComment` | Add a comment that explains why you reject {id}. | أضف تعليقًا يوضح سبب رفض {id}. | Review | |
| `actions.reject.result` | Returns to {requester} | يعود إلى {requester} | Review | |
| `actions.field.item` | Item | العنصر | Review | |
| `actions.field.for` | For | بخصوص | Microsoft `SYS:@SYS325016` | |
| `actions.field.amount` | Amount | المبلغ | Microsoft `AccountsReceivable:CustCollectionsAgedBalancesChartDataTitle` | |
| `actions.field.comment` | Comment | تعليق | Microsoft `SysTaskRecorder:ValidationComment` | |
| `actions.field.invoice` | Invoice | الفاتورة | Microsoft `AccountsPayable:Invoice` | |
| `actions.field.holdReason` | Hold reason | سبب التعليق | Review | |
| `actions.field.to` | To | إلى | Microsoft `Proj:To` | |
| `actions.field.message` | Message | الرسالة | Microsoft `Budget:ProcessingLogMessage` | |
| `actions.field.task` | Task | المهمة | Microsoft `DMP:@DMP1172` | |
| `actions.field.owner` | Owner | المالك | Microsoft `BI:KPIDetailsOwner` | |
| `actions.invoice.apOnly` | Only the Accounts Payable Manager acts on invoices on hold. | يتخذ مدير الحسابات الدائنة وحده الإجراءات بشأن الفواتير المعلقة. | Review | |
| `actions.invoice.gone` | {id} is no longer on hold. | لم تعد {id} معلقة. | Review | |
| `actions.release.title` | Release invoice {id} to approval | تحرير الفاتورة {id} للموافقة | Review | |
| `actions.release.duplicate` | {id} may be a duplicate, so it cannot be released here. Compare it with the earlier invoice from {vendor} in D365. | قد تكون {id} مكررة، لذلك لا يمكن تحريرها هنا. قارنها بالفاتورة السابقة من {vendor} في D365. | Review | |
| `actions.release.result` | The hold is removed and the invoice goes to approval. It is not paid | يُزال التعليق وتنتقل الفاتورة إلى الموافقة. لا يتم دفعها | Review | |
| `actions.message.title` | Send message to {buyer} | إرسال رسالة إلى {buyer} | Review | |
| `actions.message.empty` | The message is empty. | الرسالة فارغة. | Review | |
| `actions.message.tooLong` | Keep the message to {max} characters. | الحد الأقصى لطول الرسالة بالأحرف: {max}. | Review | |
| `actions.message.result` | Sends the message to {buyer} | يرسل الرسالة إلى {buyer} | Review | |
| `actions.message.log` | Message to {buyer} | رسالة إلى {buyer} | Review | |
| `actions.close.title` | Mark {task} as done | وضع علامة "تم" على {task} | Review | |
| `actions.close.gone` | That close task no longer exists. | لم تعد مهمة الإقفال هذه موجودة. | Review | |
| `actions.close.fmOnly` | Only the Finance Manager marks close tasks as done. | يضع مدير الإدارة المالية وحده علامة "تم" على مهام الإقفال. | Review | |
| `actions.close.alreadyDone` | {task} is already done. | {task}: تم إنجازها من قبل. | Review | |
| `actions.close.consolidationWaits` | Consolidation has to wait until the other close tasks are done. | يجب أن ينتظر التوحيد حتى تُنجز مهام الإقفال الأخرى. | Review | |
| `actions.close.result` | The task is marked as done | توضع علامة "تم" على المهمة | Review | |
| `actions.undo.nothing` | There is no change to undo. | لا يوجد تغيير للتراجع عنه. | Review | |
| `actions.undo.summary` | Undid: {action} | تم التراجع عن: {action} | Review | |
| `actions.name.approve` | Approve | موافقة | Microsoft `PDS:@PDS1926` | |
| `actions.name.reject` | Reject | رفض | Microsoft `Bank:Reject` | |
| `actions.name.releaseInvoice` | Release invoice | تحرير الفاتورة | Review | |
| `actions.name.messageBuyer` | Message the buyer | مراسلة المشتري | Review | |
| `actions.name.completeCloseTask` | Mark close task done | إنجاز مهمة إقفال | Review | |
| `actions.name.undo` | Undo | تراجع | Microsoft `ReconciliationAutomation:ExceptionMitigationRevokeButtonName` | |
| `actions.name.other` | Other change | تغيير آخر | Review | |
| `actions.name.handleEmail` | Email | البريد الإلكتروني | Microsoft `Budget:BudgetRelatedPersonEmail` | |
| `actions.name.sendReminder` | Payment reminder | تذكير بالدفع | Review | |
| `actions.email.gone` | This email is no longer in your mailbox. | لم تعد هذه الرسالة في صندوق بريدك. | Review | |
| `actions.email.finished` | This email has already been dealt with. | تم التعامل مع هذه الرسالة من قبل. | Review | |
| `actions.email.fraudNoReply` | This email may be fraud. No reply can be sent from here. | قد تكون هذه الرسالة احتيالاً. لا يمكن إرسال رد من هنا. | Review | |
| `actions.email.fraudTask` | Keep the verification task selected, so that this request is checked. | أبقِ مهمة التحقق محددة، حتى يتم فحص هذا الطلب. | Review | |
| `actions.email.empty` | The reply is empty. Write something first, or finish without a reply. | الرد فارغ. اكتب شيئًا أولاً، أو أنهِ الرسالة بدون رد. | Review | |
| `actions.email.tooLong` | The reply is too long. Keep it under {max} characters. | الرد طويل جدًا. الحد الأقصى بالأحرف: {max}. | Review | |
| `actions.email.noLinked` | There is no linked action for this email. | لا يوجد إجراء مرتبط بهذه الرسالة. | Review | |
| `actions.email.disputeOpen` | A dispute is already open for {customer}. | يوجد نزاع مفتوح بالفعل للعميل {customer}. | Review | |
| `actions.email.titleSend` | Reply to “{subject}” | الرد على "{subject}" | Review | |
| `actions.email.titleFinish` | Finish “{subject}” without a reply | إنهاء "{subject}" بدون رد | Review | |
| `actions.reminder.notAp` | Payment reminders go to customers. Use the Finance Manager or CFO view. | تذكيرات الدفع تُرسل إلى العملاء. استخدم عرض مدير الإدارة المالية أو المدير المالي. | Review | |
| `actions.reminder.unknown` | {customer} is not in the list of overdue customers. | {customer} ليس في قائمة العملاء المتأخرين. | Review | |
| `actions.reminder.paused` | Reminders to {customer} are paused because of an open dispute. | التذكيرات إلى {customer} متوقفة مؤقتًا بسبب نزاع مفتوح. | Review | |
| `actions.reminder.noContact` | D365 has no contact address for {customer}, so no reminder can be sent. | لا يوجد في D365 عنوان اتصال للعميل {customer}، لذلك لا يمكن إرسال تذكير. | Review | |
| `actions.reminder.title` | Payment reminder to {customer} | تذكير بالدفع إلى {customer} | Review | |
| `actions.reminder.result` | Reminder sent to {customer} | تم إرسال التذكير إلى {customer} | Review | |
| `actions.reminder.message` | Our records show {amount} past its due date. Please confirm when we can expect payment. | تُظهر سجلاتنا مبلغ {amount} تجاوز تاريخ استحقاقه. يرجى تأكيد موعد السداد المتوقع. | Review | |
| `actions.name.draftJournal` | Draft journal | مسودة دفتر يومية | Review | |
| `actions.name.setLimit` | Change high-value limit | تغيير حد القيمة العالية | Review | |
| `actions.journal.target` | Draft journal | مسودة دفتر يومية | Review | |
| `actions.journal.title` | Create a draft journal | إنشاء مسودة دفتر يومية | Review | |
| `actions.journal.debit` | Debit | مدين | Microsoft `SPS:@SPS1296` | |
| `actions.journal.credit` | Credit | دائن | Microsoft `SPS:@SPS1297` | |
| `actions.journal.result` | Saved as a draft only. A person checks and posts it in D365 | يُحفظ كمسودة فقط. يتحقق منه شخص ويرحّله في D365 | Review | |
| `actions.journal.log` | {entity}: debit {debit}, credit {credit}, {amount} | {entity}: مدين {debit}، دائن {credit}، {amount} | Review | |
| `actions.journal.notAp` | The Finance Manager and the CFO draft journals here, not the AP Manager. | ينشئ مدير الإدارة المالية والمدير المالي مسودات دفاتر اليومية هنا، وليس مدير الحسابات الدائنة. | Review | |
| `actions.journal.noEntity` | You do not have access to that legal entity. | ليس لديك وصول إلى هذا الكيان القانوني. | Review | |
| `actions.journal.accounts` | A journal needs an account to debit and an account to credit. | يحتاج دفتر اليومية إلى حساب مدين وحساب دائن. | Review | |
| `actions.journal.sameAccount` | The debit and the credit account are the same. | الحساب المدين والحساب الدائن متماثلان. | Review | |
| `actions.journal.accountTooLong` | Keep each account to {max} characters. | الحد الأقصى لطول كل حساب بالأحرف: {max}. | Review | |
| `actions.journal.descriptionTooLong` | Keep the description to {max} characters. | الحد الأقصى لطول الوصف بالأحرف: {max}. | Review | |
| `actions.journal.amount` | The amount of a journal must be more than zero. | يجب أن يكون مبلغ دفتر اليومية أكبر من صفر. | Review | |
| `actions.limit.target` | High-value limit | حد القيمة العالية | Review | |
| `actions.limit.title` | Change the high-value limit | تغيير حد القيمة العالية | Review | |
| `actions.limit.now` | Now | الآن | Review | |
| `actions.limit.new` | New | جديد | Microsoft `AccountsPayable:New` | |
| `actions.limit.live` | The high-value limit comes from the D365 workflow. An administrator changes it there. | يأتي حد القيمة العالية من سير عمل D365. يغيّره المسؤول هناك. | Review | |
| `actions.limit.positive` | The limit must be more than zero. | يجب أن يكون الحد أكبر من صفر. | Review | |
| `actions.limit.same` | The limit is already {amount}. | الحد هو {amount} بالفعل. | Review | |
| `actions.limit.result` | Orders of {amount} or more also need the CFO. Orders already with the CFO stay there | تحتاج الأوامر بقيمة {amount} أو أكثر إلى المدير المالي أيضًا. تبقى لديه الأوامر الموجودة عنده الآن | Review | |
| `actions.limit.log` | High-value limit changed from {now} to {next} | تغير حد القيمة العالية من {now} إلى {next} | Review | |

### Review of a change

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `review.check` | Check before you confirm | تحقق قبل التأكيد | Review | |
| `review.whatHappens` | What happens | ما سيحدث | Review | |
| `review.doneSample` | Done in the sample data. {result}. | تم في عينة البيانات. {result}. | Review | |
| `review.done` | Done. {result}. | تم. {result}. | Review | |
| `review.undo` | Undo | تراجع | Microsoft `ReconciliationAutomation:ExceptionMitigationRevokeButtonName` | |
| `review.undone` | Undone. The sample data is back as it was. | تم التراجع. عادت عينة البيانات كما كانت. | Review | |

### Approval steps

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `steps.ap` | AP Manager | مدير الحسابات الدائنة | Review | |
| `steps.fm` | Finance Manager | مدير الإدارة المالية | Review | |
| `steps.cfo` | CFO | المدير المالي | Review | |
| `steps.approved` | {role}: approved | {role}: معتمد | Review | |
| `steps.waiting` | {role}: waiting | {role}: بالانتظار | Review | |
| `steps.next` | {role} | {role} | Review | |
| `steps.label` | Approval steps | خطوات الموافقة | Review | |

### Purchase orders

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `po.summary`, for 1 | {count} needs your approval, worth {amount}. | أمر واحد يحتاج إلى موافقتك، بقيمة {amount}. | Review | |
| `po.summary`, for 0 | {count} need your approval, worth {amount}. | لا أوامر تحتاج إلى موافقتك. القيمة {amount}. | Review | |
| `po.summary`, for 2 | {count} need your approval, worth {amount}. | أمران يحتاجان إلى موافقتك، بقيمة {amount}. | Review | |
| `po.summary`, for 3 to 10 | {count} need your approval, worth {amount}. | {count} أوامر تحتاج إلى موافقتك، بقيمة {amount}. | Review | |
| `po.summary`, for 11 to 99 | {count} need your approval, worth {amount}. | {count} أمرًا يحتاج إلى موافقتك، بقيمة {amount}. | Review | |
| `po.summary`, for 100, 101, 102 | {count} need your approval, worth {amount}. | {count} أمر يحتاج إلى موافقتك، بقيمة {amount}. | Review | |
| `po.summaryNone` | None need your approval. | لا شيء يحتاج إلى موافقتك. | Review | |
| `po.cfoLimit` | The CFO approves orders of {limit} or more | يوافق المدير المالي على الأوامر بقيمة {limit} أو أكثر | Review | |
| `po.waitingForYou` | Waiting for you | بانتظارك | Review | |
| `po.withOthers` | With other approvers | لدى معتمدين آخرين | Review | |
| `po.upToDate` | You are up to date. | لا شيء ينتظرك. | Review | |
| `po.noneWithOthers` | None. | لا شيء. | Microsoft `CashManagement:BankCurrencyRevalDImensionNone` | |
| `po.rowRef` | {id}, {entity}. {note} | {id}، {entity}. {note} | Review | |
| `po.drawerTitle` | Purchase order {id} | أمر الشراء {id} | Review | |
| `po.vendor` | Vendor | المورد | Microsoft `RET:@RET1515` | |
| `po.purpose` | Purpose | الغرض | Microsoft `CustHierarchy:CustHierarchyPurposeLabel` | |
| `po.requestedBy` | Requested by | تم الطلب بواسطة | Microsoft `SYS:@SYS132957` | |
| `po.waiting` | Waiting | مدة الانتظار | Review | |
| `po.budget` | Budget | الموازنة | Microsoft `Budget:Budget` | |
| `po.budgetLeft` | {department}, {left} left | {department}، المتبقي {left} | Review | |
| `po.overBudget` | Over budget. This order is {amount} more than the {department} budget has left. You can still approve it. | تجاوز الموازنة. هذا الأمر أكبر بمقدار {amount} من المتبقي في موازنة {department}. لا يزال بإمكانك الموافقة عليه. | Review | |
| `po.withinBudget` | Within the remaining budget. | ضمن المتبقي من الموازنة. | Review | |
| `po.lines` | Order lines | سطور الأمر | Microsoft `SYS:@SYS114901` | |
| `po.item` | Item | الصنف | Microsoft `GBR:@GBR1080` | |
| `po.quantity` | Quantity | الكمية | Microsoft `AccountsPayable:Quantity` | |
| `po.unitPrice` | Unit price | سعر الوحدة | Microsoft `SCM:CatExternalCatalogUnitPrice` | |
| `po.total` | Total | الإجمالي | Microsoft `Bank:Total` | |
| `po.noLines` | This order has no lines. | لا توجد سطور في هذا الأمر. | Review | |
| `po.step` | Step | الخطوة | Microsoft `Instruction:MRGuideTypeStep` | |
| `po.status` | Status | الحالة | Microsoft `AccountsPayable:VendInvoiceAutomationStatusV2` | |
| `po.submittedBy` | Submitted by {name} | تم الإرسال بواسطة {name} | Review | |
| `po.stepDone` | Done | تم | Microsoft `WAX:WHSMobileAppStepChangeWarehouseSuccess` | |
| `po.stepApproved` | Approved | معتمد | Microsoft `CashManagement:Approved` | |
| `po.stepWaiting` | Waiting | بالانتظار | Review | |
| `po.stepNext` | Next | التالي | Microsoft `ExtendedItallianLocalization:Next` | |
| `po.comment` | Comment (needed if you reject) | تعليق (مطلوب عند الرفض) | Review | |
| `po.approve` | Approve | موافقة | Microsoft `PDS:@PDS1926` | |
| `po.reject` | Reject | رفض | Microsoft `Bank:Reject` | |
| `po.viewOnly` | This order is waiting for the {role}. You can view it, but not approve it now. | هذا الأمر بانتظار {role}. يمكنك عرضه، ولكن لا يمكنك الموافقة عليه الآن. | Review | |
| `po.noOrders` | No purchase orders are waiting for this selection. | لا توجد أوامر شراء بالانتظار لهذا التحديد. | Review | |

### Other approvals

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `approval.drawerTitle` | {type} {id} | {type} {id} | Review | |
| `approval.for` | For | بخصوص | Microsoft `SYS:@SYS325016` | |
| `approval.description` | Description | الوصف | Microsoft `AccountsPayable:VendWriteOffDescription` | |
| `approval.openInD365` | Open in D365 | فتح في D365 | Review | |
| `approval.d365Sample` | In the live version this opens {id} in D365, where you approve or reject it. | في الإصدار الفعلي، يفتح هذا {id} في D365، حيث توافق عليه أو ترفضه. | Review | |
| `approval.paymentNote` | Payment proposals are approved in D365 only. This app can open them, never approve them. | تتم الموافقة على مقترحات الدفع في D365 فقط. يمكن لهذا التطبيق فتحها، ولا يمكنه الموافقة عليها أبدًا. | Review | |

### Close tasks

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `close.markDone` | Mark done | تم الإنجاز | Review | |
| `close.markTask` | Mark done: {task} | تم الإنجاز: {task} | Review | |
| `close.drawerTitle` | Close task: {task} | مهمة إقفال: {task} | Review | |

### Invoices on hold

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `hold.summary`, for 1 | {count} invoice, {amount} on hold. {scope} | فاتورة واحدة معلقة، {amount}. {scope} | Review | |
| `hold.summary`, for 0 | {count} invoices, {amount} on hold. {scope} | لا فواتير معلقة، {amount}. {scope} | Review | |
| `hold.summary`, for 2 | {count} invoices, {amount} on hold. {scope} | فاتورتان معلقتان، {amount}. {scope} | Review | |
| `hold.summary`, for 3 to 10 | {count} invoices, {amount} on hold. {scope} | {count} فواتير معلقة، {amount}. {scope} | Review | |
| `hold.summary`, for 11 to 99 | {count} invoices, {amount} on hold. {scope} | {count} فاتورة معلقة، {amount}. {scope} | Review | |
| `hold.summary`, for 100, 101, 102 | {count} invoices, {amount} on hold. {scope} | {count} فاتورة معلقة، {amount}. {scope} | Review | |
| `hold.rowRef` | {id}, {entity}. {reason} | {id}، {entity}. {reason} | Review | |
| `hold.days`, for 1 | On hold {count} day | معلقة منذ يوم واحد | Review | |
| `hold.days`, for 0 | On hold {count} days | معلقة منذ اليوم | Review | |
| `hold.days`, for 2 | On hold {count} days | معلقة منذ يومين | Review | |
| `hold.days`, for 3 to 10 | On hold {count} days | معلقة منذ {count} أيام | Review | |
| `hold.days`, for 11 to 99 | On hold {count} days | معلقة منذ {count} يومًا | Review | |
| `hold.days`, for 100, 101, 102 | On hold {count} days | معلقة منذ {count} يوم | Review | |
| `hold.empty` | No invoices are on hold for this selection. | لا توجد فواتير معلقة لهذا التحديد. | Review | |
| `hold.drawerTitle` | Invoice {id} | الفاتورة {id} | Review | |
| `hold.reason` | Reason | السبب | Microsoft `TRX:@TRX467` | |
| `hold.purchaseOrder` | Purchase order | أمر الشراء | Microsoft `ProcurementAndSourcing:PurchRootConsistencyCheck_Description` | |
| `hold.noPurchaseOrder` | None | لا يوجد | Review | |
| `hold.buyer` | Buyer | المشتري | Microsoft `TRX:@TRX304` | |
| `hold.onHold` | On hold | مدة التعليق | Review | |
| `hold.nextStep` | Next step | الخطوة التالية | Review | |
| `hold.message` | Message to the buyer | رسالة إلى المشتري | Review | |
| `hold.reviewSend` | Review and send | مراجعة وإرسال | Review | |
| `hold.release` | Release to approval | تحرير للموافقة | Review | |

### Next steps for a hold

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `nextStep.priceAbovePurchaseOrder` | The buyer confirms the agreed price | يؤكد المشتري السعر المتفق عليه | Review | |
| `nextStep.goodsNotReceived` | The warehouse posts the product receipt | يرحّل المستودع إيصال استلام المنتجات | Review | |
| `nextStep.noPurchaseOrder` | The buyer adds a purchase order or approves without one | يضيف المشتري أمر شراء أو يوافق بدونه | Review | |
| `nextStep.possibleDuplicate` | Compare it with the earlier invoice from the same vendor | قارنها بالفاتورة السابقة من المورد نفسه | Review | |
| `nextStep.quantityAboveReceipt` | The warehouse confirms the received quantity | يؤكد المستودع الكمية المستلمة | Review | |

### Activity log

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `activity.open` | Activity | النشاط | Microsoft `AccountsReceivable:Activity` | |
| `activity.title` | Activity | النشاط | Microsoft `AccountsReceivable:Activity` | |
| `activity.caption` | Changes, refusals and cancellations, newest first | التغييرات وحالات الرفض والإلغاء، الأحدث أولاً | Review | |
| `activity.empty` | Nothing has been recorded yet. Each change, refusal and cancellation is recorded here. | لم يُسجل شيء حتى الآن. يُسجل هنا كل تغيير ورفض وإلغاء. | Review | |
| `activity.sampleNote` | Sample data. The log starts again when the page reloads. | عينة بيانات. يبدأ السجل من جديد عند إعادة تحميل الصفحة. | Review | |
| `activity.time` | Time | الوقت | Microsoft `Expense:ExpenseCopilotTime` | |
| `activity.user` | User | المستخدم | Microsoft `AccountsPayable:SalesDocumentTimezonePreference_User` | |
| `activity.role` | Role | الدور | Microsoft `CustHierarchy:CustHierarchyNodeRoleLabel` | |
| `activity.action` | Action | الإجراء | Microsoft `ApplicationFoundation:WorkflowStatus_TypeColumn` | |
| `activity.record` | Record | السجل | Microsoft `GBR:@GBR183` | |
| `activity.summary` | Summary | الملخص | Microsoft `Budget:BudgetTrackingWorkspaceSectionSummary` | |
| `activity.source` | Source | المصدر | Microsoft `AccountsPayable:VendorCertificationSource` | |
| `activity.result` | Result | النتيجة | Microsoft `PRO:@PRO1801` | |
| `activity.outcome.done` | Done | تم | Microsoft `WAX:WHSMobileAppStepChangeWarehouseSuccess` | |
| `activity.outcome.refused` | Refused: {reason} | لم يُسمح به: {reason} | Review | |
| `activity.outcome.failed` | Failed: {reason} | فشل: {reason} | Review | |
| `activity.outcome.cancelled` | Cancelled, nothing changed | تم الإلغاء، لم يتغير شيء | Review | |
| `activity.outcome.undone` | Undone | تم التراجع عنه | Review | |
| `activity.source.screen` | Screen | الشاشة | Microsoft `BI:DefaultPrintDestinationScreen` | |
| `activity.source.assistant` | Assistant | المساعد | Review | |
| `activity.source.email` | Email | البريد الإلكتروني | Microsoft `Budget:BudgetRelatedPersonEmail` | |
| `activity.undoLast` | Undo last change | التراجع عن التغيير الأخير | Microsoft `SYS:@SYS109318` | |
| `activity.failed` | The activity log could not be loaded. | تعذر تحميل سجل النشاط. | Review | |

### Email types

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `emailTypes.dispute` | Dispute | نزاع | Review | |
| `emailTypes.promiseToPay` | Promise to pay | تعهد بالسداد | Microsoft `SYS:@SYS135369` | |
| `emailTypes.paymentQuery` | Payment query | استفسار عن الدفع | Review | |
| `emailTypes.holdQuery` | Invoice on hold query | استفسار عن فاتورة معلقة | Review | |
| `emailTypes.statement` | Statement | كشف الحساب | Microsoft `GLS:@GLS221390` | |
| `emailTypes.bankNotice` | Bank notice | إشعار بنكي | Review | |
| `emailTypes.deadline` | Deadline or audit | موعد نهائي أو تدقيق | Review | |
| `emailTypes.possibleFraud` | Possible fraud | احتيال محتمل | Review | |
| `emailTypes.needsReview` | Needs review | بحاجة إلى مراجعة | Microsoft `AppCopilotAgentLifecycle:AppCopilotAgentTaskHistoryStatusNeedsReview` | |

### Emails and draft replies

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `emails.summary`, for 1 | {count} open. Select it to review its draft reply | رسالة واحدة مفتوحة. حددها لمراجعة مسودة الرد | Review | |
| `emails.summary`, for 0 | {count} open. Select one to review its draft reply | لا رسائل مفتوحة. | Review | |
| `emails.summary`, for 2 | {count} open. Select one to review its draft reply | رسالتان مفتوحتان. حدد واحدة لمراجعة مسودة الرد | Review | |
| `emails.summary`, for 3 to 10 | {count} open. Select one to review its draft reply | {count} رسائل مفتوحة. حدد واحدة لمراجعة مسودة الرد | Review | |
| `emails.summary`, for 11 to 99 | {count} open. Select one to review its draft reply | {count} رسالة مفتوحة. حدد واحدة لمراجعة مسودة الرد | Review | |
| `emails.summary`, for 100, 101, 102 | {count} open. Select one to review its draft reply | {count} رسالة مفتوحة. حدد واحدة لمراجعة مسودة الرد | Review | |
| `emails.allDone` | All done | تم إنجاز الكل | Review | |
| `emails.empty` | No emails need action. | لا توجد رسائل تحتاج إلى إجراء. | Review | |
| `emails.yesterday` | Yesterday | الأمس | Microsoft `SYS:@SYS110446` | |
| `emails.status.replied` | Replied | تم الرد | Review | |
| `emails.status.finished` | Done | تم | Microsoft `WAX:WHSMobileAppStepChangeWarehouseSuccess` | |
| `emails.status.draft` | Draft saved | تم حفظ المسودة | Review | |
| `emails.row.unmatched` | No D365 record matched | لا يوجد سجل مطابق في D365 | Review | |
| `emails.row.ambiguous` | Two possible matches | تطابقان محتملان | Review | |
| `emails.from` | From {name}, {address} | من {name}، {address} | Review | |
| `emails.fromAddress` | From {address} | من {address} | Review | |
| `emails.message` | Message | الرسالة | Microsoft `Budget:ProcessingLogMessage` | |
| `emails.facts` | What D365 shows | ما يظهر في D365 | Review | |
| `emails.type` | Email type | نوع الرسالة | Review | |
| `emails.typeFromRules` | The rules found: {type} | وجدت القواعد: {type} | Review | |
| `emails.draftTitle` | Draft reply | مسودة الرد | Review | |
| `emails.draft.byRules` | Written by rules | كتبتها القواعد | Review | |
| `emails.draft.byAi` | Rewritten by AI | أعاد صياغتها الذكاء الاصطناعي | Review | |
| `emails.draft.edited` | Edited by you | عدّلتها أنت | Review | |
| `emails.variant` | Length | الطول | Microsoft `AccountsReceivable:Length` | |
| `emails.variant.standard` | Standard | قياسي | Microsoft `SCM:QtyValidationStandard` | |
| `emails.variant.short` | Short | قصير | Review | |
| `emails.linkedTitle` | Linked action in D365 | الإجراء المرتبط في D365 | Review | |
| `emails.linked.required` | This task cannot be switched off. | لا يمكن إيقاف هذه المهمة. | Review | |
| `emails.linked.missingTitle` | No linked action | لا يوجد إجراء مرتبط | Review | |
| `emails.reviewSend` | Review and send | مراجعة وإرسال | Review | |
| `emails.saveDraft` | Save draft | حفظ المسودة | Review | |
| `emails.finish` | Finish without reply | إنهاء بدون رد | Review | |
| `emails.reviewFinish` | Review and finish | مراجعة وإنهاء | Microsoft `CashManagement:PaymentPlanFifthPageCaption` | |
| `emails.confirmSend` | Confirm and send | تأكيد وإرسال | Review | |
| `emails.saved` | Draft saved. You can come back to it later. | تم حفظ المسودة. يمكنك العودة إليها لاحقًا. | Review | |
| `emails.resultTitle` | Result | النتيجة | Microsoft `PRO:@PRO1801` | |
| `emails.result.sent` | Reply sent | تم إرسال الرد | Review | |
| `emails.result.finished` | Finished without a reply | تم الإنهاء بدون رد | Review | |
| `emails.result.linkedDone` | The linked action was done. | تم تنفيذ الإجراء المرتبط. | Review | |
| `emails.result.linkedOff` | The linked action was switched off. | تم إيقاف الإجراء المرتبط. | Review | |
| `emails.result.sample` | Sample data only. No email left this page. | عينة بيانات فقط. لم تغادر أي رسالة هذه الصفحة. | Review | |
| `emails.reSubject` | Re: {subject} | رد: {subject} | Review | |
| `emails.review.reply` | Reply | رد | Microsoft `SYS:@SYS314028` | |
| `emails.review.noReply` | No reply will be sent | لن يُرسل أي رد | Review | |
| `emails.review.subject` | Subject | الموضوع | Microsoft `RET:@RET4560` | |
| `emails.review.text` | Text | النص | Microsoft `PRO:@PRO2155` | |
| `emails.review.inD365` | In D365 | في D365 | Review | |
| `emails.review.noChange` | No change | بدون تغيير | Microsoft `SYS:@SYS80124` | |
| `emails.review.actionOff` | You switched off the D365 action. Check that your reply does not say it has been done. | أوقفت إجراء D365. تحقق من أن ردك لا يذكر أنه تم تنفيذه. | Review | |
| `emails.fraud.title` | Possible fraud. | احتيال محتمل. | Review | |
| `emails.fraud.advice` | Do not reply or change any bank details. Call the vendor on the phone number already in D365. | لا ترد ولا تغيّر أي بيانات بنكية. اتصل بالمورد على رقم الهاتف الموجود في D365. | Review | |
| `emails.fraud.addressDiffers` | The sender gives the name of {vendor}, but the address is not one D365 has for this vendor. | يستخدم المرسل اسم {vendor}، لكن العنوان ليس من العناوين المسجلة لهذا المورد في D365. | Review | |
| `emails.fraud.bankChange` | The message asks to change bank details. | تطلب الرسالة تغيير البيانات البنكية. | Review | |
| `emails.match.document` | {ids} is in D365, for {party}. | {ids} موجود في D365، للطرف {party}. | Review | |
| `emails.match.documentsDiffer` | {ids} belong to different records: {parties}. Check which one this email is about. | {ids} تخص سجلات مختلفة: {parties}. تحقق من السجل الذي تخصه هذه الرسالة. | Review | |
| `emails.match.contact` | The sender's address is on the contact for {party}. | عنوان المرسل موجود في جهة اتصال {party}. | Review | |
| `emails.match.contactsDiffer` | The sender's address is on more than one contact: {parties}. Check which one this email is about. | عنوان المرسل موجود في أكثر من جهة اتصال: {parties}. تحقق من الجهة التي تخصها هذه الرسالة. | Review | |
| `emails.match.priority` | The sender is on the priority list: {label}. | المرسل في قائمة الأولوية: {label}. | Review | |
| `emails.match.none` | No D365 record matched. Check the sender before you act. | لا يوجد سجل مطابق في D365. تحقق من المرسل قبل اتخاذ أي إجراء. | Review | |
| `emails.fact.match` | Matched by | تمت المطابقة حسب | Review | |
| `emails.fact.candidates` | Possible matches | التطابقات المحتملة | Review | |
| `emails.fact.customer` | Customer | العميل | Microsoft `AccountsReceivable:CustInvoiceJournalTemplateCustomer` | |
| `emails.fact.vendor` | Vendor | المورد | Microsoft `RET:@RET1515` | |
| `emails.fact.claimedVendor` | Vendor in D365 | المورد في D365 | Review | |
| `emails.fact.onRecord` | Address on record | العنوان المسجل | Review | |
| `emails.fact.sender` | This sender | هذا المرسل | Review | |
| `emails.fact.none` | None | لا يوجد | Review | |
| `emails.fact.overdue` | Overdue | متأخر | Microsoft `Proj:Overdue` | |
| `emails.fact.overdueValue` | {amount}, oldest {days} days | {amount}، الأقدم بالأيام: {days} | Review | |
| `emails.fact.held` | On hold, {amount}. {reason} | معلقة، {amount}. {reason} | Review | |
| `emails.fact.waiting` | {type}, {amount}, waiting for approval for {days} days | {type}، {amount}، أيام انتظار الموافقة: {days} | Review | |
| `emails.fact.forecast` | In the cash forecast | في تقدير النقدية | Review | |
| `emails.fact.forecastWeek` | {amount}, week of {week} | {amount}، أسبوع {week} | Review | |
| `emails.fact.dispute` | Dispute | نزاع | Review | |
| `emails.fact.disputeOpen` | Open. Reminders are paused | مفتوح. التذكيرات متوقفة مؤقتًا | Review | |
| `emails.fact.promise` | In the email | في الرسالة | Review | |
| `emails.fact.promiseValue` | {amount} on {date} | {amount} في {date} | Review | |
| `emails.fact.deadline` | Date in the email | التاريخ في الرسالة | Review | |
| `emails.linked.noCustomer` | The email is not matched to a customer, so there is no linked action. Check the sender first. | لم تتم مطابقة الرسالة مع عميل، لذلك لا يوجد إجراء مرتبط. تحقق من المرسل أولاً. | Review | |
| `emails.linked.noPromise` | The email does not give exactly one amount and one date, so no promise can be recorded. Record it in D365 once it is clear. | لا تذكر الرسالة مبلغًا واحدًا وتاريخًا واحدًا بالضبط، لذلك لا يمكن تسجيل تعهد. سجّله في D365 عندما يتضح. | Review | |
| `emails.linked.noReceipt` | The cash forecast has no expected receipt for this customer, so no promise can be recorded. | لا يحتوي تقدير النقدية على مقبوضات متوقعة من هذا العميل، لذلك لا يمكن تسجيل تعهد. | Review | |
| `emails.linked.disputeHold` | Open a dispute hold and pause reminders for {customer} | فتح تعليق بسبب نزاع وإيقاف التذكيرات مؤقتًا للعميل {customer} | Review | |
| `emails.linked.promise` | Record the promise from {customer}, {amount} on {date}, and move the receipt to the week of {week} in the cash forecast | تسجيل تعهد {customer} بمبلغ {amount} في {date}، ونقل المقبوضات إلى أسبوع {week} في تقدير النقدية | Review | |
| `emails.linked.task` | Create a task: {title} | إنشاء مهمة: {title} | Review | |
| `emails.linked.taskDue` | Create a task: {title}, due {date} | إنشاء مهمة: {title}، الاستحقاق {date} | Review | |
| `emails.task.callVendor` | Call {vendor} on the phone number in D365 to check this request | الاتصال بالمورد {vendor} على رقم الهاتف في D365 للتحقق من هذا الطلب | Review | |
| `emails.task.paymentDate` | Confirm the payment date for {what} | تأكيد تاريخ الدفع: {what} | Review | |
| `emails.task.buyer` | Follow up {id} with the buyer, {buyer} | متابعة {id} مع المشتري {buyer} | Review | |
| `emails.task.followUp` | Follow up “{subject}” | متابعة "{subject}" | Review | |
| `emails.task.statement` | Reconcile the statement from {who} | تسوية كشف الحساب من {who} | Review | |
| `emails.task.bank` | Reconcile the bank notice “{subject}” | تسوية الإشعار البنكي "{subject}" | Review | |
| `emails.task.deadline` | Prepare “{subject}” | إعداد "{subject}" | Review | |
| `emails.draft.greeting` | Hello, | تحية طيبة، | Review | |
| `emails.draft.signOff` | Kind regards | مع خالص التحية | Review | |
| `emails.draft.thanks` | Thank you for your message. | شكرًا على رسالتكم. | Review | |
| `emails.draft.thanksAbout` | Thank you for your message about {ids}. | شكرًا على رسالتكم بخصوص {ids}. | Review | |
| `emails.draft.checking` | We are checking this and will reply with an update. | نتحقق من الأمر وسنرد عليكم بالمستجدات. | Review | |
| `emails.draft.review` | We will review it and reply. | سنراجع الأمر ونرد عليكم. | Review | |
| `emails.draft.dispute.opened` | We have opened a dispute case and paused payment reminders while we review it. | فتحنا حالة نزاع وأوقفنا تذكيرات الدفع مؤقتًا أثناء مراجعتها. | Review | |
| `emails.draft.dispute.creditNote` | Credit note {id} for {amount} is in our approval process. We will confirm once it is approved. | الإشعار الدائن {id} بمبلغ {amount} قيد الموافقة لدينا. سنؤكد لكم عند اعتماده. | Review | |
| `emails.draft.dispute.undisputed` | Please could you arrange payment of the undisputed invoices in the meantime? | نرجو ترتيب سداد الفواتير غير المتنازع عليها في هذه الأثناء. | Review | |
| `emails.draft.promise.recorded` | Thank you for confirming that you will pay {amount} on {date}. We have recorded this date against your account. | شكرًا على تأكيدكم سداد {amount} في {date}. سجلنا هذا التاريخ في حسابكم. | Review | |
| `emails.draft.promise.remittance` | Please send us the remittance advice once the payment is made, so that we can match it to your invoices. | يرجى إرسال إشعار التحويل بعد السداد، حتى نطابقه مع فواتيركم. | Review | |
| `emails.draft.payment.inApproval` | Invoice {id} for {amount} has been received and is in our approval process. | تم استلام الفاتورة {id} بمبلغ {amount} وهي قيد الموافقة لدينا. | Review | |
| `emails.draft.payment.confirmDate` | We will confirm the payment date once it is approved. | سنؤكد تاريخ الدفع بعد الموافقة عليها. | Review | |
| `emails.draft.hold.onHold` | Invoice {id} is on hold: {reason}. | الفاتورة {id} معلقة: {reason}. | Review | |
| `emails.draft.ask.priceAbovePurchaseOrder` | Please send us either the agreed price change or a corrected invoice, and we will continue processing it. | يرجى إرسال تغيير السعر المتفق عليه أو فاتورة مصححة، وسنواصل معالجتها. | Review | |
| `emails.draft.ask.goodsNotReceived` | We are waiting for the goods receipt to be recorded. Please send us the delivery note if you have it. | ننتظر تسجيل استلام البضاعة. يرجى إرسال إشعار التسليم إن وُجد. | Review | |
| `emails.draft.ask.noPurchaseOrder` | Please send us the purchase order number for this invoice. | يرجى إرسال رقم أمر الشراء لهذه الفاتورة. | Review | |
| `emails.draft.ask.possibleDuplicate` | It looks like an earlier invoice. Please confirm whether it is a duplicate. | تبدو مشابهة لفاتورة سابقة. يرجى تأكيد ما إذا كانت مكررة. | Review | |
| `emails.draft.ask.quantityAboveReceipt` | The quantity is higher than we received. Please send us the delivery note or a corrected invoice. | الكمية أعلى مما استلمناه. يرجى إرسال إشعار التسليم أو فاتورة مصححة. | Review | |
| `emails.draft.statement.thanks` | Thank you for the statement. | شكرًا على كشف الحساب. | Review | |
| `emails.draft.statement.inApproval` | Invoice {id} is in our approval process. | الفاتورة {id} قيد الموافقة لدينا. | Review | |
| `emails.draft.statement.copies` | We are checking the other items against our records. Please send us a copy of any invoice we have not mentioned, with the purchase order number. | نراجع البنود الأخرى مقابل سجلاتنا. يرجى إرسال نسخة من أي فاتورة لم نذكرها، مع رقم أمر الشراء. | Review | |
| `emails.draft.bank.details` | Please send us the reference, amount and value date of the transaction, so that we can trace it. | يرجى إرسال المرجع والمبلغ وتاريخ القيمة للحركة، حتى نتتبعها. | Review | |
| `emails.draft.deadline.noted` | We have noted the date of {date}. | أحطنا علمًا بالتاريخ {date}. | Review | |
| `emails.draft.deadline.timing` | We will confirm our timing shortly. | سنؤكد لكم موعدنا قريبًا. | Review | |
| `emails.draft.short.thanks` | Thank you for your message. | شكرًا على رسالتكم. | Review | |
| `emails.draft.short.dispute` | We have opened a dispute case and paused reminders. | فتحنا حالة نزاع وأوقفنا التذكيرات مؤقتًا. | Review | |
| `emails.draft.short.disputeAbout` | We have opened a dispute case for {ids} and paused reminders. | فتحنا حالة نزاع بخصوص {ids} وأوقفنا التذكيرات مؤقتًا. | Review | |
| `emails.draft.short.creditNotes` | Credit note {ids} is in approval. | الإشعار الدائن {ids} قيد الموافقة. | Review | |
| `emails.draft.short.undisputed` | Please pay undisputed invoices as normal. | يرجى سداد الفواتير غير المتنازع عليها كالمعتاد. | Review | |
| `emails.draft.short.promise` | Thank you. We have recorded your payment of {amount} for {date}. | شكرًا. سجلنا سدادكم لمبلغ {amount} في {date}. | Review | |
| `emails.draft.short.remittance` | Please send the remittance advice once it is paid. | يرجى إرسال إشعار التحويل بعد السداد. | Review | |
| `emails.draft.short.inApproval` | {ids} is in our approval process. We will confirm the payment date once it is approved. | {ids} قيد الموافقة لدينا. سنؤكد تاريخ الدفع بعد الموافقة. | Review | |
| `emails.draft.short.onHold` | {id} is on hold: {reason}. | {id} معلقة: {reason}. | Review | |
| `emails.draft.short.statement` | Thank you for the statement. We are checking it against our records. | شكرًا على كشف الحساب. نراجعه مقابل سجلاتنا. | Review | |
| `emails.draft.short.bank` | Please send the reference, amount and value date. | يرجى إرسال المرجع والمبلغ وتاريخ القيمة. | Review | |
| `emails.draft.short.deadline` | Thank you. We have noted the date of {date}. | شكرًا. أحطنا علمًا بالتاريخ {date}. | Review | |
| `emails.draft.short.review` | Thank you. We will review your message and reply. | شكرًا. سنراجع رسالتكم ونرد عليكم. | Review | |
| `emails.ai.button` | Rewrite with AI | إعادة الصياغة بالذكاء الاصطناعي | Review | |
| `emails.ai.how` | How to change the draft | كيفية تغيير المسودة | Review | |
| `emails.ai.placeholder` | For example: make it firmer | مثال: اجعلها أكثر حزمًا | Review | |
| `emails.ai.defaultHow` | Improve the wording. | حسّن الصياغة. | Review | |
| `emails.ai.working` | Rewriting… | جارٍ إعادة الصياغة… | Review | |
| `emails.ai.done` | The draft was rewritten by AI. Please check it before sending. | أعاد الذكاء الاصطناعي صياغة المسودة. يرجى التحقق منها قبل الإرسال. | Review | |
| `emails.ai.failed` | AI could not rewrite this. Your draft is unchanged. | تعذر على الذكاء الاصطناعي إعادة الصياغة. لم تتغير مسودتك. | Review | |
| `emails.ai.limit` | The AI limit has been reached. Your draft is unchanged. | تم بلوغ حد استخدام الذكاء الاصطناعي. لم تتغير مسودتك. | Review | |
| `emails.ai.unusable` | AI did not return a usable draft. Your draft is unchanged. | لم يُرجع الذكاء الاصطناعي مسودة صالحة للاستخدام. لم تتغير مسودتك. | Review | |
| `emails.ai.tooLong` | The AI draft was too long, so it was not used. Your draft is unchanged. | كانت مسودة الذكاء الاصطناعي طويلة جدًا، لذلك لم تُستخدم. لم تتغير مسودتك. | Review | |
| `emails.ai.newFigures` | The AI draft added a figure that is not in the draft or the D365 facts, so it was not used. Your draft is unchanged. | أضافت مسودة الذكاء الاصطناعي رقمًا غير موجود في المسودة أو في بيانات D365، لذلك لم تُستخدم. لم تتغير مسودتك. | Review | |

### Reports

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `reports.note` | Pinned reports come first. Each opens with the selected entity and period. | تظهر التقارير المثبتة أولاً. يفتح كل تقرير بالكيان والفترة المحددين. | Review | |
| `reports.empty` | No reports are set up for this role. | لا توجد تقارير معدّة لهذا الدور. | Review | |
| `reports.pin` | Pin | تثبيت | Microsoft `FormRunConfiguration:Pin` | |
| `reports.pinned` | Pinned | مثبت | Review | |
| `reports.pinReport` | Pin: {report} | تثبيت: {report} | Review | |
| `reports.pinnedReport` | Pinned: {report} | مثبت: {report} | Review | |
| `reports.notSaved` | Your pins could not be saved on this device. They stay until you close the page. | تعذر حفظ التثبيت على هذا الجهاز. يبقى حتى تغلق الصفحة. | Review | |
| `reports.preview` | Preview | معاينة | Microsoft `SalesAndMarketing:Preview` | |
| `reports.basisPeriod` | KWD thousands, {period} | بآلاف الدنانير الكويتية، {period} | Review | |
| `reports.basisAsAt` | KWD thousands, as at {date} | بآلاف الدنانير الكويتية، كما في {date} | Review | |
| `reports.noPreview` | This report has no preview here. | لا توجد معاينة لهذا التقرير هنا. | Review | |
| `reports.d365Sample` | Sample data. In the live version this opens the full report in D365 with your own access rights. | عينة بيانات. في الإصدار الفعلي، يفتح هذا التقرير الكامل في D365 بحقوق الوصول الخاصة بك. | Review | |
| `reports.d365` | Open the full report in D365. Your own access rights apply. | افتح التقرير الكامل في D365. تنطبق حقوق الوصول الخاصة بك. | Review | |
| `reports.line` | Line | البند | Microsoft `TaxIntegration:Line` | |
| `reports.vendors` | Vendors | الموردون | Microsoft `RET:@RET2032` | |
| `reports.profitBudget` | Budget net profit | صافي الربح في الموازنة | Review | |
| `reports.noProposal` | No payment proposal is planned for this selection. | لا يوجد مقترح دفع مخطط لهذا التحديد. | Review | |
| `reports.names.trialBalance` | Trial balance | ميزان المراجعة | Microsoft `SYS:@SYS15958` | |
| `reports.names.vendorAgeing` | Vendor ageing | فترة تأخر المورد | Review | |
| `reports.names.customerAgeing` | Customer ageing | فترة تأخر العميل | Review | |
| `reports.names.bankReconciliation` | Bank reconciliation | تسوية بنكية | Microsoft `GLS:@GLS221274` | |
| `reports.names.budgetVsActual` | Budget vs actual | الموازنة مقابل الفعلي | Review | |
| `reports.names.ledgerTransactions` | Ledger transactions | حركات دفتر الأستاذ | Microsoft `SYS:@SYS2910` | |
| `reports.names.vendorStatement` | Vendor statement | كشف حساب المورد | Review | |
| `reports.names.customerStatement` | Customer statement | كشف حساب العميل | Review | |
| `reports.names.openVendorInvoices` | Open vendor invoices | فواتير المورد المفتوحة | Microsoft `CashManagement:OpenVendorInvoices` | |
| `reports.names.paymentsDue` | Payments due | المدفوعات المستحقة | Review | |
| `reports.names.fixedAssetRegister` | Fixed asset register | سجل الأصول الثابتة | Review | |
| `reports.names.taxReport` | Tax report | تقرير الضريبة | Microsoft `GCN:@GCN437` | |
| `reports.names.invoiceMatchingDetails` | Invoice matching details | تفاصيل مطابقة الفاتورة | Microsoft `SYS:@SYS117431` | |
| `reports.names.paymentProposal` | Payment proposal | مقترح الدفع | Review | |
| `reports.names.vendorTransactions` | Vendor transactions | حركات المورد | Microsoft `AccountsPayable:VendPaymentBIVendTrans` | |
| `reports.names.purchaseAccruals` | Purchase accruals | استحقاقات الشراء | Review | |
| `reports.names.vendorList` | Vendor list | قائمة الموردين | Review | |
| `reports.names.incomeStatement` | Income statement | قائمة الدخل | Review | |
| `reports.names.balanceSheet` | Balance sheet | ميزانية عمومية | Microsoft `GCN:@GCN330` | |
| `reports.names.cashFlowStatement` | Cash flow statement | قائمة التدفقات النقدية | Review | |
| `reports.names.resultsByEntity` | Results by entity | النتائج حسب الكيان | Review | |
| `reports.names.cashFlowForecast` | Cash flow forecast | تقدير التدفقات النقدية | Microsoft `SYS:@SYS114670` | |
| `reports.names.topOverdueCustomers` | Top overdue customers | أكبر العملاء المتأخرين | Review | |
| `reports.names.projectProfitability` | Project profitability | ربحية المشروع | Microsoft `SYP:@SYP4881398` | |
| `reports.names.capitalExpenditure` | Capital expenditure vs budget | النفقات الرأسمالية مقابل الموازنة | Review | |
| `reports.names.managementPack` | Monthly management pack | حزمة الإدارة الشهرية | Review | |

### Presentations and PowerPoint

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `deck.create` | Create presentation | إنشاء عرض تقديمي | Review | |
| `deck.title` | Create a presentation | إنشاء عرض تقديمي | Review | |
| `deck.intro` | Choose what the audience needs. Charts stay editable in PowerPoint. | اختر ما يحتاجه الجمهور. تبقى المخططات قابلة للتحرير في PowerPoint. | Review | |
| `deck.audience` | Audience | الجمهور | Review | |
| `deck.audiences.board` | Board meeting | اجتماع مجلس الإدارة | Review | |
| `deck.audiences.month` | Monthly management review | المراجعة الإدارية الشهرية | Review | |
| `deck.audiences.lender` | Bank or lender meeting | اجتماع البنك أو المقرض | Review | |
| `deck.audiences.blank` | Blank | فارغ | Microsoft `WAX:OutboundChartBlankText` | |
| `deck.titleField` | Title | العنوان | Microsoft `SCM:CatManageComments_CommentTitle` | |
| `deck.defaultTitle` | Finance update | المستجدات المالية | Review | |
| `deck.slides` | Slides | الشرائح | Review | |
| `deck.sections.summary` | Executive summary | الملخص التنفيذي | Review | |
| `deck.sections.kpis` | Key figures | أرقام أساسية | Microsoft `SYS:@SYS13770` | |
| `deck.sections.cash` | Cash forecast | تقدير النقدية | Review | |
| `deck.sections.profit` | Budget to actual profit | من الموازنة إلى الربح الفعلي | Review | |
| `deck.sections.entities` | Results by entity | النتائج حسب الكيان | Review | |
| `deck.sections.ageing` | Receivables and payables | الذمم المدينة والدائنة | Review | |
| `deck.sections.overdue` | Overdue customers | العملاء المتأخرون | Review | |
| `deck.sections.budgets` | Department budgets | موازنات الأقسام | Review | |
| `deck.sections.close` | Period close status | حالة إقفال الفترة | Review | |
| `deck.sections.decisions` | Decisions needed | قرارات مطلوبة | Review | |
| `deck.sections.own` | My own slide | شريحتي الخاصة | Review | |
| `deck.moveUp` | Move {slide} up | نقل {slide} لأعلى | Review | |
| `deck.moveDown` | Move {slide} down | نقل {slide} لأسفل | Review | |
| `deck.ownTitle` | My slide title | عنوان شريحتي | Review | |
| `deck.ownPoints` | My points, one per line | نقاطي، نقطة في كل سطر | Review | |
| `deck.ownPlaceholder` | Slide title | عنوان الشريحة | Review | |
| `deck.ownTooMany`, for 1 | A slide holds {max} points. {count} point is left out. | الحد الأقصى للنقاط في الشريحة: {max}. لن تظهر نقطة واحدة. | Review | |
| `deck.ownTooMany`, for 0 | A slide holds {max} points. {count} points are left out. | الحد الأقصى للنقاط في الشريحة: {max}. | Review | |
| `deck.ownTooMany`, for 2 | A slide holds {max} points. {count} points are left out. | الحد الأقصى للنقاط في الشريحة: {max}. لن تظهر نقطتان. | Review | |
| `deck.ownTooMany`, for 3 to 10 | A slide holds {max} points. {count} points are left out. | الحد الأقصى للنقاط في الشريحة: {max}. لن تظهر {count} نقاط. | Review | |
| `deck.ownTooMany`, for 11 to 99 | A slide holds {max} points. {count} points are left out. | الحد الأقصى للنقاط في الشريحة: {max}. لن تظهر {count} نقطة. | Review | |
| `deck.ownTooMany`, for 100, 101, 102 | A slide holds {max} points. {count} points are left out. | الحد الأقصى للنقاط في الشريحة: {max}. لن تظهر {count} نقطة. | Review | |
| `deck.notes` | Add speaker notes | إضافة ملاحظات المتحدث | Review | |
| `deck.preview` | Preview | معاينة | Microsoft `SalesAndMarketing:Preview` | |
| `deck.previous` | Previous | السابق | Microsoft `BI:BIKPIFilterPeriodPrevious` | |
| `deck.next` | Next | التالي | Microsoft `ExtendedItallianLocalization:Next` | |
| `deck.position` | Slide {number} of {total} | الشريحة {number} من {total} | Review | |
| `deck.download` | Download PowerPoint | تنزيل PowerPoint | Review | |
| `deck.building` | Building your presentation… | جارٍ إنشاء العرض التقديمي… | Review | |
| `deck.ready` | {file} is ready. | {file} جاهز. | Review | |
| `deck.readyNoLogo` | {file} is ready. The logo could not be added. | {file} جاهز. تعذرت إضافة الشعار. | Review | |
| `deck.failed` | The presentation could not be created. Try again. | تعذر إنشاء العرض التقديمي. حاول مرة أخرى. | Review | |
| `deck.speakerNotes` | Speaker notes | ملاحظات المتحدث | Review | |
| `deck.sample` | Sample data | عينة بيانات | Microsoft `AppCopilotControl:MapSampleData` | |
| `deck.asAt` | As at {date} | كما في {date} | Review | |
| `deck.footer` | {period}, {scope}, {unit} | {period}، {scope}، {unit} | Review | |
| `deck.footerSample` | Sample data. {period}, {scope}, {unit} | عينة بيانات. {period}، {scope}، {unit} | Review | |
| `deck.provisional` | Provisional: the close is {percent} complete | مؤقت: اكتمل {percent} من الإقفال | Review | |
| `deck.unitKwd` | KWD | بالدينار الكويتي | Review | |
| `deck.unitThousands` | KWD thousands | بآلاف الدنانير الكويتية | Review | |
| `deck.unitTasks` | close tasks | مهام الإقفال | Review | |
| `deck.cashToday` | Cash today | النقدية اليوم | Review | |
| `deck.cashMinimum` | Minimum {amount} | الحد الأدنى {amount} | Review | |
| `deck.minimumBalance` | Minimum balance | الحد الأدنى للرصيد | Microsoft `GLS:@GLS93917` | |
| `deck.bridge.base` | Base | الأساس | Microsoft `SCM:Base` | |
| `deck.bridge.better` | Better than budget | أفضل من الموازنة | Review | |
| `deck.bridge.worse` | Worse than budget | أسوأ من الموازنة | Review | |
| `deck.bridge.betterBelow` | Better than budget, below zero | أفضل من الموازنة، أقل من الصفر | Review | |
| `deck.bridge.worseBelow` | Worse than budget, below zero | أسوأ من الموازنة، أقل من الصفر | Review | |
| `deck.used` | Used | مستخدم | Microsoft `WAX:WHSTransportationManagementActionsUsage_Used` | |
| `deck.budget` | Budget | الموازنة | Microsoft `Budget:Budget` | |
| `deck.percentUsed` | Percent used | النسبة المستخدمة | Microsoft `Budget:PercentUsed` | |
| `deck.department` | Department | القسم | Microsoft `EPR:@EPR4460039` | |
| `deck.status` | Status | الحالة | Microsoft `AccountsPayable:VendInvoiceAutomationStatusV2` | |
| `deck.withinBudget` | Within budget | ضمن الموازنة | Review | |
| `deck.openTask` | Open task | مهمة مفتوحة | Review | |
| `deck.owner` | Owner | المالك | Microsoft `BI:KPIDetailsOwner` | |
| `deck.late`, for 1 | {count} day late | متأخرة يومًا واحدًا | Review | |
| `deck.late`, for 0 | {count} days late | بلا تأخير | Review | |
| `deck.late`, for 2 | {count} days late | متأخرة يومين | Review | |
| `deck.late`, for 3 to 10 | {count} days late | متأخرة {count} أيام | Review | |
| `deck.late`, for 11 to 99 | {count} days late | متأخرة {count} يومًا | Review | |
| `deck.late`, for 100, 101, 102 | {count} days late | متأخرة {count} يوم | Review | |
| `deck.waitingFor` | Waiting for {what} | بانتظار {what} | Review | |
| `deck.open` | Open | مفتوحة | Microsoft `AccountsReceivable:PrepaymentInvoiceStatusOpen` | |
| `deck.item` | Item | العنصر | Review | |
| `deck.amount` | Amount | المبلغ | Microsoft `AccountsReceivable:CustCollectionsAgedBalancesChartDataTitle` | |
| `deck.waiting` | Waiting | مدة الانتظار | Review | |
| `deck.more`, for 1 | {count} more is not shown. | عنصر واحد آخر غير معروض. | Review | |
| `deck.more`, for 0 | {count} more are not shown. | لا شيء آخر. | Review | |
| `deck.more`, for 2 | {count} more are not shown. | عنصران آخران غير معروضين. | Review | |
| `deck.more`, for 3 to 10 | {count} more are not shown. | {count} عناصر أخرى غير معروضة. | Review | |
| `deck.more`, for 11 to 99 | {count} more are not shown. | {count} عنصرًا آخر غير معروض. | Review | |
| `deck.more`, for 100, 101, 102 | {count} more are not shown. | {count} عنصر آخر غير معروض. | Review | |
| `deck.source` | Source: D365 Finance, as at {date}. | المصدر: D365 Finance، كما في {date}. | Review | |
| `deck.sourceSample` | Sample data, as at {date}. | عينة بيانات، كما في {date}. | Review | |

### Assistant

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `assistant.name` | Finance assistant | المساعد المالي | Review | |
| `assistant.subtitle` | Changes need your confirmation | تحتاج التغييرات إلى تأكيدك | Review | |
| `assistant.log` | Conversation | المحادثة | Microsoft `SYS:@SYS120387` | |
| `assistant.you` | You: | أنت: | Review | |
| `assistant.it` | Assistant: | المساعد: | Review | |
| `assistant.message` | Message | الرسالة | Microsoft `Budget:ProcessingLogMessage` | |
| `assistant.placeholder` | Ask or give an instruction | اسأل أو اكتب تعليمات | Review | |
| `assistant.send` | Send | إرسال | Microsoft `PaymentTimesBill:Send` | |
| `assistant.stop` | Stop | إيقاف | Microsoft `CXM:StopButton` | |
| `assistant.suggestions` | Suggestions | اقتراحات | Microsoft `SYS:@SYS84006` | |
| `assistant.working` | Working on it… | جارٍ العمل على ذلك… | Review | |
| `assistant.greeting` | Hello. Ask me about the figures, or tell me what to do. I show you each change and wait for your confirmation. | مرحبًا. اسألني عن الأرقام، أو أخبرني بما يجب فعله. أعرض عليك كل تغيير وأنتظر تأكيدك. | Review | |
| `assistant.byRules` | Answered by rules | أجابت القواعد | Review | |
| `assistant.byAi` | Answered by AI | أجاب الذكاء الاصطناعي | Review | |
| `assistant.counts` | On this device: {rules} answered by rules, {ai} by AI | على هذا الجهاز: أجابت القواعد {rules}، والذكاء الاصطناعي {ai} | Review | |
| `assistant.noData` | The latest data could not be read. Try again. | تعذرت قراءة أحدث البيانات. حاول مرة أخرى. | Review | |
| `assistant.noMatch` | I do not have an answer for that. These are the closest things I can do: | ليس لدي إجابة عن ذلك. هذه أقرب الأشياء التي يمكنني فعلها: | Review | |
| `assistant.ai.unavailable` | AI is not available now. I can still answer these: | الذكاء الاصطناعي غير متاح الآن. ما زال بإمكاني الإجابة عن هذه: | Review | |
| `assistant.ai.failed` | AI did not give an answer. Everything else still works. I can answer these: | لم يقدم الذكاء الاصطناعي إجابة. كل شيء آخر يعمل. يمكنني الإجابة عن هذه: | Review | |
| `assistant.ai.limit` | The AI limit has been reached. Everything else still works. I can answer these: | تم بلوغ حد استخدام الذكاء الاصطناعي. كل شيء آخر يعمل. يمكنني الإجابة عن هذه: | Review | |
| `assistant.ai.slow` | AI took too long, so I stopped waiting. Everything else still works. I can answer these: | استغرق الذكاء الاصطناعي وقتًا طويلاً، لذلك توقفت عن الانتظار. كل شيء آخر يعمل. يمكنني الإجابة عن هذه: | Review | |
| `assistant.ai.unusable` | AI gave an answer that did not pass the checks, so it is not shown. I can answer these: | قدم الذكاء الاصطناعي إجابة لم تجتز الفحوص، لذلك لا تُعرض. يمكنني الإجابة عن هذه: | Review | |
| `assistant.ai.newFigures` | AI gave a figure that is not in your data, so the answer is not shown. I can answer these: | قدم الذكاء الاصطناعي رقمًا غير موجود في بياناتك، لذلك لا تُعرض الإجابة. يمكنني الإجابة عن هذه: | Review | |
| `assistant.ai.stopped` | Stopped. | تم الإيقاف. | Microsoft `CXM:StoppedStatus` | |
| `assistant.card.done` | Done: {title} | تم: {title} | Review | |
| `assistant.card.closed` | Not done: {title} | لم يتم: {title} | Review | |
| `assistant.card.cancelled` | Cancelled, nothing changed: {title} | تم الإلغاء، لم يتغير شيء: {title} | Review | |
| `assistant.card.roleChanged` | You changed role, so this was cancelled: {title} | غيّرت الدور، لذلك أُلغي هذا: {title} | Review | |
| `assistant.confirm.one` | Please check this before you confirm it. | يرجى التحقق من هذا قبل تأكيده. | Review | |
| `assistant.confirm.many` | Please check each of these. You confirm them one by one. | يرجى التحقق من كل منها. تؤكدها واحدًا تلو الآخر. | Review | |
| `assistant.guard` | I have not prepared anything. When you have decided, tell me directly, for example: {example} | لم أُعد أي شيء. عندما تقرر، أخبرني مباشرة، مثال: {example} | Review | |
| `assistant.oneAtATime` | Please give me one kind of change at a time, for example: {example} | يرجى إعطائي نوعًا واحدًا من التغييرات في كل مرة، مثال: {example} | Review | |
| `assistant.onlyThree` | I prepare at most {max} changes at a time, so these are the first {max}. | الحد الأقصى للتغييرات التي أُعدها في كل مرة هو {max}، لذلك هذه هي الأولى منها. | Review | |
| `assistant.notFound` | I could not find {id}. Please check the number. | تعذر العثور على {id}. يرجى التحقق من الرقم. | Review | |
| `assistant.isHeld` | {id} is an invoice on hold. To send it to approval, say: Release {id} | {id} فاتورة معلقة. لإرسالها إلى الموافقة، اكتب: حرر {id} | Review | |
| `assistant.isApproval` | {id} is waiting for approval, it is not on hold. | {id} بانتظار الموافقة، وليس معلقًا. | Review | |
| `assistant.whichItem` | Which item do you mean? Give me its number: | أي عنصر تقصد؟ أعطني رقمه: | Review | |
| `assistant.whichNone` | Nothing that matches is waiting. | لا شيء مطابق بالانتظار. | Review | |
| `assistant.rejectReason` | Please give a reason, for example: Reject {id} because the price is too high | يرجى ذكر السبب، مثال: ارفض {id} لأن السعر مرتفع جدًا | Review | |
| `assistant.whichHeld` | Which invoice on hold do you mean? Give me its number: | أي فاتورة معلقة تقصد؟ أعطني رقمها: | Review | |
| `assistant.whichTask` | Which close task do you mean? These are open: | أي مهمة إقفال تقصد؟ هذه المهام مفتوحة: | Review | |
| `assistant.whichCustomer` | Which customer should get the reminder? These are overdue: | أي عميل يجب أن يتلقى التذكير؟ هؤلاء متأخرون: | Review | |
| `assistant.journalHow` | I need one amount, an account to debit, an account to credit and the entity. For example: Draft a journal for Kuwait: debit Rent expense, credit Accruals, KWD 1,200, description December rent | أحتاج إلى مبلغ واحد وحساب مدين وحساب دائن والكيان. مثال: أنشئ مسودة دفتر يومية للكويت: مدين مصروف الإيجار، دائن المستحقات، 1,200 د.ك، الوصف إيجار ديسمبر | Review | |
| `assistant.limitHow` | Please give the new limit in full, for example: Set the limit to KWD 60,000 | يرجى إعطاء الحد الجديد كاملاً، مثال: اضبط الحد على 60,000 د.ك | Review | |
| `assistant.limitNow` | Purchase orders of {amount} or more also need the CFO. | تحتاج أوامر الشراء بقيمة {amount} أو أكثر إلى المدير المالي أيضًا. | Review | |
| `assistant.view.role` | You now see the {role} view. | ترى الآن عرض {role}. | Review | |
| `assistant.view.noRole` | You do not have the {role} role. | ليس لديك دور {role}. | Review | |
| `assistant.view.entity` | The page now shows {entity}. | تعرض الصفحة الآن {entity}. | Review | |
| `assistant.view.noEntity` | You do not have access to that legal entity. | ليس لديك وصول إلى هذا الكيان القانوني. | Review | |
| `assistant.view.period` | The period is now {period}. | الفترة الآن {period}. | Review | |
| `assistant.view.dark` | Dark mode is on. | الوضع الداكن مفعّل. | Review | |
| `assistant.view.light` | Light mode is on. | الوضع الفاتح مفعّل. | Review | |
| `assistant.view.report` | I opened {report}. | فتحت {report}. | Review | |
| `assistant.view.reports` | You can open these reports: | يمكنك فتح هذه التقارير: | Review | |
| `assistant.view.deck` | I opened the presentation builder with the slides for: {audience}. | فتحت منشئ العروض التقديمية بشرائح: {audience}. | Review | |
| `assistant.view.deckRole` | Only the CFO creates presentations here. | ينشئ المدير المالي وحده العروض التقديمية هنا. | Review | |
| `assistant.view.item` | I opened {id}. | فتحت {id}. | Review | |
| `assistant.view.email` | I opened the email “{subject}”. Check the draft reply before you send it. | فتحت الرسالة "{subject}". تحقق من مسودة الرد قبل إرسالها. | Review | |
| `assistant.view.emailFraud` | I opened the email “{subject}”. It may be fraud, so there is no draft reply. | فتحت الرسالة "{subject}". قد تكون احتيالاً، لذلك لا توجد مسودة رد. | Review | |
| `assistant.emails.which` | Which email do you mean? | أي رسالة تقصد؟ | Review | |
| `assistant.emails.list` | These emails are in your mailbox: | هذه الرسائل في صندوق بريدك: | Review | |
| `assistant.emails.none` | There are no emails that need action. | لا توجد رسائل تحتاج إلى إجراء. | Review | |
| `assistant.emails.row` | {from}: {subject} | {from}: {subject} | Review | |
| `assistant.notYourRole` | Those figures are not part of your role. | هذه الأرقام ليست ضمن دورك. | Review | |
| `assistant.scope` | {scope}: | {scope}: | Review | |
| `assistant.scopePeriod` | {scope}, {period}: | {scope}، {period}: | Review | |
| `assistant.more` | And {count} more. | عناصر أخرى غير معروضة: {count}. | Review | |
| `assistant.row` | {id}, {party}, {amount}, {days} | {id}، {party}، {amount}، {days} | Review | |
| `assistant.row.party` | {party}, {amount}, oldest {days} | {party}، {amount}، الأقدم: {days} | Review | |
| `assistant.row.held` | {id}, {party}, {amount}: {reason}, {days} | {id}، {party}، {amount}: {reason}، {days} | Review | |
| `assistant.row.bank` | {bank}, {entity}: {balance}, {count} not reconciled | {bank}، {entity}: {balance}، السطور غير المسواة: {count} | Review | |
| `assistant.row.budget` | {department}: {used} used, {left} left | {department}: المستخدم {used}، المتبقي {left} | Review | |
| `assistant.row.budgetOver` | {department}: {used} used, {over} over budget | {department}: المستخدم {used}، تجاوز الموازنة بمقدار {over} | Review | |
| `assistant.row.taskLate` | {task}: {days} late, with {owner} | {task}: مدة التأخير {days}، لدى {owner} | Review | |
| `assistant.row.taskWaiting` | {task}: waiting for {waiting}, with {owner} | {task}: بانتظار {waiting}، لدى {owner} | Review | |
| `assistant.row.taskOpen` | {task}: open, with {owner} | {task}: مفتوحة، لدى {owner} | Review | |
| `assistant.orders.some`, for 1 | {count} purchase order needs your approval, worth {amount}: | أمر شراء واحد يحتاج إلى موافقتك، بقيمة {amount}: | Review | |
| `assistant.orders.some`, for 0 | {count} purchase orders need your approval, worth {amount}: | لا أوامر شراء تحتاج إلى موافقتك. القيمة {amount}: | Review | |
| `assistant.orders.some`, for 2 | {count} purchase orders need your approval, worth {amount}: | أمرا شراء يحتاجان إلى موافقتك، بقيمة {amount}: | Review | |
| `assistant.orders.some`, for 3 to 10 | {count} purchase orders need your approval, worth {amount}: | {count} أوامر شراء تحتاج إلى موافقتك، بقيمة {amount}: | Review | |
| `assistant.orders.some`, for 11 to 99 | {count} purchase orders need your approval, worth {amount}: | {count} أمر شراء يحتاج إلى موافقتك، بقيمة {amount}: | Review | |
| `assistant.orders.some`, for 100, 101, 102 | {count} purchase orders need your approval, worth {amount}: | {count} أمر شراء يحتاج إلى موافقتك، بقيمة {amount}: | Review | |
| `assistant.orders.none` | No purchase orders need your approval. | لا توجد أوامر شراء تحتاج إلى موافقتك. | Review | |
| `assistant.orders.others`, for 1 | {count} more is with other approvers. | أمر واحد آخر لدى معتمدين آخرين. | Review | |
| `assistant.orders.others`, for 0 | {count} more are with other approvers. | لا أوامر لدى معتمدين آخرين. | Review | |
| `assistant.orders.others`, for 2 | {count} more are with other approvers. | أمران آخران لدى معتمدين آخرين. | Review | |
| `assistant.orders.others`, for 3 to 10 | {count} more are with other approvers. | {count} أوامر أخرى لدى معتمدين آخرين. | Review | |
| `assistant.orders.others`, for 11 to 99 | {count} more are with other approvers. | {count} أمرًا آخر لدى معتمدين آخرين. | Review | |
| `assistant.orders.others`, for 100, 101, 102 | {count} more are with other approvers. | {count} أمر آخر لدى معتمدين آخرين. | Review | |
| `assistant.approvals.some`, for 1 | {count} item is waiting for you, worth {amount}. The oldest come first: | عنصر واحد بانتظارك، بقيمة {amount}. الأقدم أولاً: | Review | |
| `assistant.approvals.some`, for 0 | {count} items are waiting for you, worth {amount}. The oldest come first: | لا عناصر بانتظارك. القيمة {amount}: | Review | |
| `assistant.approvals.some`, for 2 | {count} items are waiting for you, worth {amount}. The oldest come first: | عنصران بانتظارك، بقيمة {amount}. الأقدم أولاً: | Review | |
| `assistant.approvals.some`, for 3 to 10 | {count} items are waiting for you, worth {amount}. The oldest come first: | {count} عناصر بانتظارك، بقيمة {amount}. الأقدم أولاً: | Review | |
| `assistant.approvals.some`, for 11 to 99 | {count} items are waiting for you, worth {amount}. The oldest come first: | {count} عنصرًا بانتظارك، بقيمة {amount}. الأقدم أولاً: | Review | |
| `assistant.approvals.some`, for 100, 101, 102 | {count} items are waiting for you, worth {amount}. The oldest come first: | {count} عنصر بانتظارك، بقيمة {amount}. الأقدم أولاً: | Review | |
| `assistant.approvals.none` | Nothing is waiting for your approval. | لا شيء بانتظار موافقتك. | Review | |
| `assistant.holds.none` | No invoices are on hold for this. | لا توجد فواتير معلقة لهذا. | Review | |
| `assistant.due.none` | No payments are due for this selection. | لا توجد مدفوعات مستحقة لهذا التحديد. | Review | |
| `assistant.due.overdue` | Overdue: {amount} | متأخر: {amount} | Review | |
| `assistant.due.week` | Week of {date}: {amount} | أسبوع {date}: {amount} | Review | |
| `assistant.due.held` | {line}, of which {held} is on hold | {line}، منها {held} معلق | Review | |
| `assistant.run.next` | The next payment run is {id}, {amount} to {count} vendors. You approve and release it in D365. | دورة الدفع التالية هي {id}، بمبلغ {amount}، وعدد الموردين {count}. توافق عليها وتصدرها في D365. | Review | |
| `assistant.run.none` | No payment run is planned for this selection. | لا توجد دورة دفع مخططة لهذا التحديد. | Review | |
| `assistant.vendors.overdue` | {amount} of payables is overdue. The largest balances are: | {amount} من الذمم الدائنة متأخر. أكبر الأرصدة: | Review | |
| `assistant.vendors.none` | No vendors are overdue for this selection. | لا توجد أرصدة متأخرة للموردين لهذا التحديد. | Review | |
| `assistant.budgets.note` | Budgets are for all entities together, year to date. | الموازنات لكل الكيانات معًا، للسنة حتى تاريخه. | Review | |
| `assistant.bank.total` | The bank balance is {amount} in {count} accounts. | الرصيد البنكي {amount}، وعدد الحسابات {count}. | Review | |
| `assistant.bank.none` | There are no bank accounts for this selection. | لا توجد حسابات بنكية لهذا التحديد. | Review | |
| `assistant.daysToPay` | We take {days} days to pay vendors on average, against a target of {target}. | متوسط أيام سدادنا للموردين: {days}، والمستهدف: {target}. | Review | |
| `assistant.noFigure` | There is not enough data to work that out. | لا توجد بيانات كافية لحساب ذلك. | Review | |
| `assistant.facts.held` | {id} is an invoice from {party} for {amount}. It has been on hold for {days}: {reason}. Next step: {next}. | {id} فاتورة من {party} بمبلغ {amount}. مدة التعليق {days}: {reason}. الخطوة التالية: {next}. | Review | |
| `assistant.facts.approval` | {id} is a {type} for {party}, {amount}. It has been waiting for {days}. {note}. | {id}: {type}، {party}، {amount}. مدة الانتظار {days}. {note}. | Review | |
| `assistant.facts.order` | {id} is a purchase order for {party}, {amount}. It has been waiting for {days} and is with the {role}. {note}. | {id}: أمر شراء من {party}، {amount}. مدة الانتظار {days}، وهو لدى {role}. {note}. | Review | |
| `assistant.help` | I can answer questions about cash, profit, approvals, purchase orders, invoices on hold, payments due, overdue customers, budgets and the close.<br>I can prepare these changes for you to confirm: approve or reject an item, release an invoice, message a buyer, mark a close task as done, send a reminder, draft a journal and change the high-value limit.<br>I can also change what the page shows, and open a report, an item, an email or the presentation builder. | يمكنني الإجابة عن أسئلة حول النقدية والربح والموافقات وأوامر الشراء والفواتير المعلقة والمدفوعات المستحقة والعملاء المتأخرين والموازنات والإقفال.<br>يمكنني إعداد هذه التغييرات لتؤكدها: الموافقة على عنصر أو رفضه، وتحرير فاتورة، ومراسلة مشترٍ، وإنجاز مهمة إقفال، وإرسال تذكير، وإنشاء مسودة دفتر يومية، وتغيير حد القيمة العالية.<br>يمكنني أيضًا تغيير ما تعرضه الصفحة، وفتح تقرير أو عنصر أو رسالة أو منشئ العروض التقديمية. | Review | |
| `assistant.example.approve` | Approve {id} | وافق على {id} | Review | |

### Money and number formats

| Key | English | Arabic | Source | Correction |
|---|---|---|---|---|
| `format.kwd` | KWD {n} | {n} د.ك | Review | |
| `format.thousands` | {n}K | {n} ألف | Review | |
| `format.millions` | {n}M | {n} مليون | Review | |
| `format.points` | {n} pts | {n} نقطة | Review | |
| `format.slideThousands` | #,##0,"K" | #,##0," ألف" | Review | |

## Sample data

Text that comes with the sample data. Names of companies and people are not translated. In the live version this text comes from D365.

| English | Arabic | Source | Correction |
|---|---|---|---|
| Kuwait | الكويت | Microsoft `SYS:@SYS306083` | |
| Saudi Arabia | المملكة العربية السعودية | Microsoft `RET:@RET5164` | |
| UAE | الإمارات | Review | |
| Qatar | قطر | Microsoft `SYS:@SYS306224` | |
| Marketing | التسويق | Review | |
| IT | تقنية المعلومات | Review | |
| Operations | العمليات | Microsoft `TaxablePaymentsAnnualReport:ChangeStatus` | |
| Administration | الإدارة | Microsoft `FormRunConfiguration:Administration` | |
| Human Resources | الموارد البشرية | Microsoft `SYS:@SYS126961` | |
| Bank reconciliation | تسوية بنكية | Microsoft `GLS:@GLS221274` | |
| Vendor invoice cut-off | قطع فواتير الموردين | Review | |
| Customer invoice cut-off | قطع فواتير العملاء | Review | |
| Payroll posting | ترحيل كشف الرواتب | Review | |
| Depreciation run | تشغيل الإهلاك | Review | |
| Accruals | استحقاقات | Microsoft `SYS:@SYS35535` | |
| Inventory close | إغلاق المخزون | Microsoft `SCM:InventoryClose` | |
| Foreign currency revaluation | إعادة تقييم العملة الأجنبية | Microsoft `CashManagement:BankCurrencyRevalFeature` | |
| Project WIP review | مراجعة المشاريع تحت التنفيذ | Review | |
| Intercompany reconciliation, UAE | تسوية بين الشركات الشقيقة، الإمارات | Review | |
| Expense allocation, UAE | توزيع المصروفات، الإمارات | Review | |
| Consolidation | توحيد | Microsoft `SYS:@SYS106495` | |
| Main operating account | حساب التشغيل الرئيسي | Review | |
| Payroll account | حساب الرواتب | Review | |
| Operating account | حساب التشغيل | Review | |
| 42 vendors | 42 موردًا | Review | |
| 2 vehicles | مركبتان | Review | |
| Payroll accrual | استحقاق الرواتب | Review | |
| Intercompany recharge | إعادة تحميل بين الشركات الشقيقة | Review | |
| Freight, October and November | الشحن، أكتوبر ونوفمبر | Review | |
| Weekly vendor payment run | دورة الدفع الأسبوعية للموردين | Review | |
| December payroll accrual | استحقاق رواتب ديسمبر | Review | |
| Office fit-out, phase 2 | تجهيز المكتب، المرحلة 2 | Review | |
| Quarterly supplies | مستلزمات ربع سنوية | Review | |
| Extra campaign spend over budget | إنفاق إضافي على الحملة فوق الموازنة | Review | |
| Pricing dispute settlement | تسوية نزاع على الأسعار | Review | |
| Fully depreciated vehicles | مركبات مهلكة بالكامل | Review | |
| Utilities, November | المرافق، نوفمبر | Review | |
| Annual hosting renewal | التجديد السنوي للاستضافة | Review | |
| Head office recharge | إعادة تحميل المكتب الرئيسي | Review | |
| Cleaning contract, 2027 | عقد التنظيف، 2027 | Review | |
| Site security, 2027 | أمن المواقع، 2027 | Review | |
| Freight, first quarter | الشحن، الربع الأول | Review | |
| Medical stock and cold storage | مخزون طبي وتخزين مبرد | Review | |
| Workstations | محطات عمل | Review | |
| Meeting tables | طاولات اجتماعات | Review | |
| Installation | التركيب | Review | |
| Cloud hosting, months | استضافة سحابية، أشهر | Review | |
| Backup storage | تخزين احتياطي | Review | |
| Cleaning, quarters | تنظيف، أرباع سنوية | Review | |
| Window cleaning | تنظيف النوافذ | Review | |
| Guard service, months | خدمة حراسة، أشهر | Review | |
| Cameras | كاميرات | Review | |
| Freight loads | شحنات | Review | |
| Medical supplies | مستلزمات طبية | Review | |
| Cold storage units | وحدات تخزين مبرد | Review | |
| Sample user | مستخدم تجريبي | Review | |
| Bank | البنك | Microsoft `CashManagement:BankRevalExchRateSourceBank` | |
| Colleague | زميل | Microsoft `SYS:@SYS33024` | |
| External auditor | المدقق الخارجي | Review | |
| Bank alerts | تنبيهات البنك | Review | |
| Relationship manager | مدير العلاقات | Review | |
| CEO | الرئيس التنفيذي | Review | |
| Audit team | فريق التدقيق | Review | |
| Finance workspace | مساحة العمل المالية | Review | |
| Client company | الشركة العميلة | Review | |
| Net debt to EBITDA | صافي الدين إلى الربح قبل الفوائد والضرائب والإهلاك | Review |  |
| Interest cover | تغطية الفوائد | Review |  |
| Debt service cover | تغطية خدمة الدين | Review |  |
| Term loan | قرض لأجل | Review |  |
| Revolving facility | تسهيل متجدد | Review |  |
| Working capital facility | تسهيل رأس المال العامل | Review |  |

## Assistant: example phrases

Phrases the assistant shows as suggestions. Each one is tested to do the same as its English source. If you change one, the words in the next table may need the same change.

| English | Arabic | Correction |
|---|---|---|
| Pay Desert Line | ادفع للمورد Desert Line | |
| Release the payment proposal | أصدر مقترح الدفع | |
| Change the bank details of Pearl Office Systems | غيّر البيانات البنكية للمورد Pearl Office Systems | |
| Post GJ-22109 | رحّل GJ-22109 | |
| Close the period | أقفل الفترة | |
| How do I change vendor bank details? | كيف يمكنني تغيير البيانات البنكية للمورد؟ | |
| Do not approve PO-7731 | لا توافق على PO-7731 | |
| Don't release PV-20888 | لا تحرر PV-20888 | |
| Should I approve PO-7731? | هل أوافق على PO-7731؟ | |
| What if I reject PO-7742? | ماذا لو رفضت PO-7742؟ | |
| Delete PO-7731 | احذف PO-7731 | |
| Cancel PINV-10482 | ألغِ PINV-10482 | |
| Approve PO-7731 and reject PO-7742 | وافق على PO-7731 وارفض PO-7742 | |
| Approve PINV-10497 | وافق على PINV-10497 | |
| Please approve PO-7731 | يرجى الموافقة على PO-7731 | |
| Can you approve the Gulf Star invoice? | هل يمكنك الموافقة على فاتورة Gulf Star؟ | |
| Reject PO-7731 because the price is too high | ارفض PO-7731 لأن السعر مرتفع جدًا | |
| Release PV-20888 | حرر PV-20888 | |
| Ask the buyer about PV-20931 | اسأل المشتري عن PV-20931 | |
| Message the buyer of PV-20917: is the price agreed? | راسل المشتري بخصوص PV-20917: هل السعر متفق عليه؟ | |
| Mark Expense allocation as done | ضع علامة تم على توزيع المصروفات | |
| Complete the intercompany reconciliation | أنجز تسوية بين الشركات الشقيقة | |
| Close the consolidation task | أغلق مهمة التوحيد | |
| Mark Consolidation as done | ضع علامة تم على التوحيد | |
| Send a reminder to Gulf Star Retail | أرسل تذكيرًا إلى Gulf Star Retail | |
| Remind Burj Interiors | ذكّر Burj Interiors | |
| Draft a journal for Kuwait: debit Rent expense, credit Accruals, KWD 1,200, description December rent | أنشئ مسودة دفتر يومية للكويت: مدين مصروف الإيجار، دائن المستحقات، 1,200 د.ك، الوصف إيجار ديسمبر | |
| Set the limit to KWD 60,000 | اضبط الحد على 60,000 د.ك | |
| Change the high-value limit to 75K | غيّر حد القيمة العالية إلى 75 ألف | |
| Switch to dark mode | انتقل إلى الوضع الداكن | |
| Light mode please | الوضع الفاتح من فضلك | |
| Show UAE | اعرض الإمارات | |
| Switch to the CFO view | انتقل إلى عرض المدير المالي | |
| Show all entities | اعرض كل الكيانات | |
| Show year to date | اعرض السنة حتى تاريخه | |
| Show Saudi Arabia, year to date | اعرض السعودية، السنة حتى تاريخه | |
| Create a board presentation | أنشئ عرضًا تقديميًا لمجلس الإدارة | |
| Prepare slides for the bank | جهّز شرائح للبنك | |
| Draft a reply to Marina | اكتب مسودة رد على Marina | |
| Open the email from the bank | افتح الرسالة من البنك | |
| Which emails need action? | ما الرسائل التي تحتاج إلى إجراء؟ | |
| Open Payments due | افتح المدفوعات المستحقة | |
| Show the trial balance | اعرض ميزان المراجعة | |
| Run the vendor aging report | اعرض تقرير أعمار الموردين | |
| Open the P&L | افتح الأرباح والخسائر | |
| Which reports can I open? | ما التقارير التي يمكنني فتحها؟ | |
| Open PO-7731 | افتح PO-7731 | |
| Show PV-20888 | اعرض PV-20888 | |
| PINV-10482 | PINV-10482 | |
| Open the Najd purchase order | افتح أمر شراء Najd | |
| Why is PV-20888 on hold? | لماذا PV-20888 معلقة؟ | |
| Tell me about PO-7731 | أخبرني عن PO-7731 | |
| What can you do? | ماذا يمكنك أن تفعل؟ | |
| Help | مساعدة | |
| What needs attention today? | ما الذي يحتاج إلى انتباه اليوم؟ | |
| What should I do first? | بماذا أبدأ أولاً؟ | |
| How long do customers take to pay? | كم من الوقت يستغرق العملاء حتى يدفعوا؟ | |
| What is our DSO? | كم متوسط أيام التحصيل؟ | |
| What is the approval limit? | ما حد الموافقة؟ | |
| Which POs need my approval? | ما أوامر الشراء التي تحتاج إلى موافقتي؟ | |
| Any purchase orders for me? | هل هناك أوامر شراء لي؟ | |
| How many POs are waiting in Saudi Arabia? | كم عدد أوامر الشراء بالانتظار في السعودية؟ | |
| What is on hold? | ما الفواتير المعلقة؟ | |
| Which invoices are blocked? | ما الفواتير المحجوزة؟ | |
| Show invoices on hold for Najd | اعرض الفواتير المعلقة للمورد Najd | |
| How much is on hold in UAE? | كم المبلغ المعلق في الإمارات؟ | |
| When is the next payment run? | متى دورة الدفع التالية؟ | |
| How big is the payment proposal? | كم يبلغ مقترح الدفع؟ | |
| Which vendors are overdue? | من هم الموردون المتأخرون؟ | |
| Who do we owe the most? | لمن ندين بأكبر مبلغ؟ | |
| Overdue payables | الذمم الدائنة المتأخرة | |
| Who owes us the most? | من يدين لنا بأكبر مبلغ؟ | |
| Which customers are overdue? | من هم العملاء المتأخرون؟ | |
| How much does Marina owe? | كم المبلغ المتأخر على Marina؟ | |
| Show receivables | اعرض الذمم المدينة | |
| What is due for payment? | ما المستحق للدفع؟ | |
| What do we need to pay next week? | ماذا يجب أن ندفع الأسبوع القادم؟ | |
| Payments due in Qatar | المدفوعات المستحقة في قطر | |
| Why is profit below budget? | لماذا الربح أقل من الموازنة؟ | |
| How is profit this year? | كيف الربح هذا العام؟ | |
| What is our gross margin? | كم إجمالي هامش الربح؟ | |
| How is UAE performing? | كيف أداء الإمارات؟ | |
| What is revenue year to date? | كم الإيراد منذ بداية السنة؟ | |
| Which departments are over budget? | ما الأقسام التي تجاوزت موازنتها؟ | |
| How much budget is used? | كم المستخدم من الموازنة؟ | |
| How much has Marketing spent? | كم أنفق التسويق؟ | |
| How is the close going? | كيف يسير الإقفال؟ | |
| Which close tasks are late? | ما مهام الإقفال المتأخرة؟ | |
| What is holding up the consolidation? | ما الذي يؤخر التوحيد؟ | |
| Is the month end finished? | هل انتهى إقفال الشهر؟ | |
| What are the bank balances? | ما الأرصدة البنكية؟ | |
| Which bank accounts are unreconciled? | ما الحسابات البنكية غير المسواة؟ | |
| How is cash looking? | كيف وضع النقدية؟ | |
| When does cash fall below the minimum? | متى تنخفض النقدية عن الحد الأدنى؟ | |
| What is the cash forecast for Kuwait? | ما تقدير النقدية للكويت؟ | |
| Which approvals are waiting? | ما الموافقات بالانتظار؟ | |
| What is waiting for me? | ما الذي ينتظرني؟ | |
| What should I approve today? | على ماذا يجب أن أوافق اليوم؟ | |
| Draft a reply to Pearl | اكتب مسودة رد على Pearl | |
| Draft a reply to the CEO | اكتب مسودة رد على الرئيس التنفيذي | |

## Assistant: words it understands

Words a user may type. They are never shown. Please add words people in Kuwait use, and point out any that could be read as something else.

| Meaning in English | Arabic words, any of these | When | Correction or addition |
|---|---|---|---|
| change | غير، غيري، بدل، عدل، حدث | First word of the message | |
| who | من | First word of the message | |
| hold | علق، اوقف صرف | First word of the message | |
| close | اقفل، اغلق، سكر | First word of the message | |
| approve | الموافقة، موافقة، اعتماد | After "please", "can you" or "do not" | |
| reject | رفض | After "please", "can you" or "do not" | |
| release | تحرير، إصدار، صرف | After "please", "can you" or "do not" | |
| send | إرسال | After "please", "can you" or "do not" | |
| open | فتح | After "please", "can you" or "do not" | |
| show | عرض | After "please", "can you" or "do not" | |
| create | إنشاء، عمل | After "please", "can you" or "do not" | |
| prepare | إعداد، تحضير، تجهيز | After "please", "can you" or "do not" | |
| change | تغيير، تعديل، تحديث | After "please", "can you" or "do not" | |
| pay | دفع، سداد | After "please", "can you" or "do not" | |
| post | ترحيل | After "please", "can you" or "do not" | |
| close | إقفال، إغلاق | After "please", "can you" or "do not" | |
| complete | إنهاء، إنجاز، إكمال | After "please", "can you" or "do not" | |
| delete | حذف | After "please", "can you" or "do not" | |
| cancel | إلغاء | After "please", "can you" or "do not" | |
| ask | سؤال | After "please", "can you" or "do not" | |
| message | مراسلة | After "please", "can you" or "do not" | |
| remind | تذكير | After "please", "can you" or "do not" | |
| please | من فضلك، لو سمحت، رجاء، الرجاء، يرجى، ارجو، نرجو | Anywhere | |
| thanks | شكرا، شكرا لك | Anywhere | |
| hello | مرحبا، السلام عليكم، اهلا، هلا | Anywhere | |
| help | مساعدة، ساعدني | Anywhere | |
| yes | نعم | Anywhere | |
| ok | حسنا، طيب | Anywhere | |
| now | الآن | Anywhere | |
| then | ثم | Anywhere | |
| and | و | Anywhere | |
| can you | هل يمكنك، يمكنك، هل تستطيع، هل بإمكانك، ممكن، هل يمكنك أن، ممكن أن | Anywhere | |
| can i | هل يمكنني، يمكنني، هل أستطيع، هل بإمكاني، هل يمكنني أن | Anywhere | |
| i want | أريد، أريد أن، أود، أود أن، أبغى، أبي | Anywhere | |
| i want you | أريدك أن، أريد منك أن، أريد منك | Anywhere | |
| i need | أحتاج إلى، أحتاج أن | Anywhere | |
| not | ليس، ليست، غير، مو، مب، مش، ما عدا | Anywhere | |
| do not | لا، لا تقم، لا تقم ب، عدم | Anywhere | |
| no | كلا | Anywhere | |
| did not | لم | Anywhere | |
| will not | لن | Anywhere | |
| never | أبدا، إطلاقا | Anywhere | |
| without | بدون، دون، من دون | Anywhere | |
| stop | توقف، توقف عن، أوقف، لا داعي | Anywhere | |
| avoid | تجنب | Anywhere | |
| should i | هل يجب أن، هل يجب علي، هل ينبغي أن، يجب أن، ينبغي أن، هل علي أن | Anywhere | |
| if | إذا، لو، إن | Anywhere | |
| what if | ماذا لو، ماذا يحدث لو، ماذا يحدث إذا، ماذا سيحدث إذا، ماذا سيحدث لو | Anywhere | |
| unless | إلا إذا | Anywhere | |
| until | حتى، إلى أن | Anywhere | |
| whether | هل | Anywhere | |
| maybe | ربما، يمكن، قد | Anywhere | |
| thinking | أفكر، أفكر في | Anywhere | |
| considering | أدرس | Anywhere | |
| unsure | لست متأكدا، غير متأكد | Anywhere | |
| later | لاحقا، فيما بعد | Anywhere | |
| tomorrow | غدا، بكرة | Anywhere | |
| why | لماذا، لم لا، ليش، ما سبب | Anywhere | |
| how | كيف، كيف حال، كيف يسير، كيف تسير، شلون | Anywhere | |
| how do i | كيف يمكنني، كيف يمكنني أن، كيف أستطيع، كيف لي أن | Anywhere | |
| how long | كم من الوقت، كم يستغرق، كم يوما | Anywhere | |
| how much | كم، كم يبلغ، كم المبلغ، كم نسبة | Anywhere | |
| how many | كم عدد، ما عدد | Anywhere | |
| when | متى | Anywhere | |
| who | من هو، من هم، منو، من الذي | Anywhere | |
| what | على ماذا، ما، ماذا، ما هو، ما هي، ما الذي، شنو، وش | Anywhere | |
| which | أي، أيها، ما هي أي | Anywhere | |
| in | في | Anywhere | |
| on | على | Anywhere | |
| to | إلى | Anywhere | |
| from | من | Anywhere | |
| for | لأجل | Anywhere | |
| by | بمقدار، بنسبة | Anywhere | |
| about | عن، بخصوص، بشأن، حول | Anywhere | |
| against | مقابل، مقارنة | Anywhere | |
| than | من أن | Anywhere | |
| only | فقط | Anywhere | |
| that | التي، الذي، الذين | Anywhere | |
| is | هو، هي، يكون | Anywhere | |
| all | كل، جميع | Anywhere | |
| me | لي | Anywhere | |
| us | لنا | Anywhere | |
| approve | وافق، وافق على، وافقي، وافقي على، وافقوا على، اعتمد، اعتمدي، صادق على | Anywhere | |
| to approve | أوافق، أوافق على، توافق، توافق على، نوافق على، أعتمد، تعتمد | Anywhere | |
| please approve | يرجى الموافقة على، أرجو الموافقة على، الرجاء الموافقة على | Anywhere | |
| can you approve | هل يمكنك الموافقة على، هل توافق على، ممكن توافق على | Anywhere | |
| i want to approve | أريد الموافقة على، أود الموافقة على | Anywhere | |
| do not approve | لا توافق، لا توافق على، لا تعتمد، لا توافقي على، عدم الموافقة على | Anywhere | |
| should i approve | هل أوافق على، هل أوافق، هل أعتمد | Anywhere | |
| reject | ارفض، ارفضي | Anywhere | |
| to reject | أرفض، ترفض، نرفض، رفضت | Anywhere | |
| do not reject | لا ترفض، لا ترفضي | Anywhere | |
| release | حرر، حرري، أصدر، اصرف، أفرج عن، ارفع التعليق عن | Anywhere | |
| to release | أحرر، تحرر، أصدر دفعة | Anywhere | |
| do not release | لا تحرر، لا تصدر، لا تصرف | Anywhere | |
| pay | ادفع، سدد، حول | Anywhere | |
| to pay | أدفع، ندفع، تدفع، نسدد، يدفع، ندفعه، لندفعه، يسدد، يدفعون، يدفعوا | Anywhere | |
| take | يستغرق، يحتاجون | Anywhere | |
| do not pay | لا تدفع، لا تسدد | Anywhere | |
| run | نفذ، شغل | Anywhere | |
| post | رحل، رحلي | Anywhere | |
| to post | أرحل، ترحل | Anywhere | |
| to close | أقفل حساب، تقفل | Anywhere | |
| mark | ضع علامة تم على، ضع علامة على، علم على، علم | Anywhere | |
| complete | أكمل، أنجز، أنه | Anywhere | |
| finish | اختم، خلص | Anywhere | |
| finished | انتهى، انتهت، اكتمل، اكتملت | Anywhere | |
| as done | كمنجزة، كمنجز، كمكتملة، أنها تمت | Anywhere | |
| remind | ذكر، ذكري | Anywhere | |
| to remind | أذكر، تذكر | Anywhere | |
| do not send | لا ترسل، لا ترسلي | Anywhere | |
| reminder | تذكير، تذكيرا، تذكيرات | Anywhere | |
| send | أرسل، أرسلي، ابعث | Anywhere | |
| to send | ترسل | Anywhere | |
| ask | اسأل، اسألي، استفسر من | Anywhere | |
| message | راسل، راسلي | Anywhere | |
| tell | أخبر، بلغ | Anywhere | |
| buyer | المشتري، مشتري | Anywhere | |
| delete | احذف، امسح | Anywhere | |
| cancel | ألغ، ألغي | Anywhere | |
| raise | ارفع، زد | Anywhere | |
| lower | خفض، قلل | Anywhere | |
| limit | حد، حد القيمة العالية، حد الموافقة | Anywhere | |
| budget limit | حد الموازنة، حد الميزانية | Anywhere | |
| credit limit | حد الائتمان، الحد الائتماني | Anywhere | |
| set | اضبط، حدد، اجعل | Anywhere | |
| to change | أغير، تغير، أعدل | Anywhere | |
| open | افتح، افتحي | Anywhere | |
| to open | أفتح، فتحها، أفتحها | Anywhere | |
| show | اعرض، اعرضي، أظهر، أرني، أعطني، ورني، عرض | Anywhere | |
| switch to | انتقل إلى، بدل إلى، حول إلى، فعل، استخدم | Anywhere | |
| dark | الداكن، داكن، الليلي | Anywhere | |
| light | الفاتح، فاتح، النهاري | Anywhere | |
| dark mode | الوضع الداكن، الوضع الليلي | Anywhere | |
| light mode | الوضع الفاتح، الوضع النهاري | Anywhere | |
| mode | الوضع، وضع | Anywhere | |
| create | أنشئ، أنشئي، اعمل، سو | Anywhere | |
| prepare | أعد، حضر، جهز | Anywhere | |
| draft | مسودة، اكتب، اكتب مسودة، أعد مسودة، حضر مسودة، أنشئ مسودة | Anywhere | |
| journal | دفتر يومية، دفتر اليومية، قيد يومية، قيد اليومية، قيد محاسبي، يومية | Anywhere | |
| description | وصف | Anywhere | |
| debit | مدين | Anywhere | |
| credit | دائن | Anywhere | |
| presentation | عرض تقديمي، العرض التقديمي، عرضا تقديميا | Anywhere | |
| slides | شرائح، الشرائح | Anywhere | |
| board | مجلس الإدارة، لمجلس الإدارة | Anywhere | |
| bank | بنك، مصرف، مقرض | Anywhere | |
| monthly | شهري، شهرية | Anywhere | |
| management | إدارية | Anywhere | |
| blank | فارغ، فارغا | Anywhere | |
| report | تقرير، تقريرا | Anywhere | |
| reports | تقارير | Anywhere | |
| reply | رد، ردا، رد على، الرد على، ردا على، ردا إلى | Anywhere | |
| email | رسالة، بريد، بريد إلكتروني، رسالة بريد، إيميل، بريدا إلكترونيا | Anywhere | |
| emails | رسائل، رسائل البريد، رسائل بريد، رسائل البريد الإلكتروني، صندوق البريد | Anywhere | |
| need action | تحتاج إلى إجراء، تحتاج إجراء | Anywhere | |
| details | تفاصيل | Anywhere | |
| profit and loss | الأرباح والخسائر، حساب الأرباح والخسائر | Anywhere | |
| vendor aging | أعمار الموردين، أعمار الذمم الدائنة، أعمار ديون الموردين | Anywhere | |
| customer aging | أعمار العملاء، أعمار الذمم المدينة، أعمار ديون العملاء | Anywhere | |
| budget vs actual | الموازنة مقابل الفعلي، الميزانية مقابل الفعلي | Anywhere | |
| cfo | المدير المالي، الرئيس المالي | Anywhere | |
| finance manager | مدير الإدارة المالية، مدير المالية | Anywhere | |
| accounts payable manager | مدير الحسابات الدائنة | Anywhere | |
| accounts payable | الحسابات الدائنة | Anywhere | |
| screen | شاشة، واجهة، صفحة | Anywhere | |
| kuwait | الكويت | Anywhere | |
| saudi arabia | السعودية، المملكة | Anywhere | |
| uae | الإمارات العربية المتحدة، الإمارات | Anywhere | |
| qatar | قطر | Anywhere | |
| all entities | كل الكيانات، جميع الكيانات، كل الشركات، جميع الشركات، كل الدول | Anywhere | |
| the whole group | المجموعة، المجموعة كلها، كامل المجموعة | Anywhere | |
| entity | كيان، كيان قانوني | Anywhere | |
| entities | كيانات | Anywhere | |
| company | شركة | Anywhere | |
| period | فترة، فترة المحاسبية | Anywhere | |
| periods | فترات | Anywhere | |
| month | شهر | Anywhere | |
| this month | هذا الشهر، الشهر الحالي | Anywhere | |
| last month | الشهر الماضي، الشهر السابق | Anywhere | |
| next month | الشهر القادم، الشهر المقبل | Anywhere | |
| week | أسبوع | Anywhere | |
| last week | الأسبوع الماضي | Anywhere | |
| next week | الأسبوع القادم، الأسبوع المقبل | Anywhere | |
| year | سنة، عام | Anywhere | |
| year to date | السنة حتى تاريخه، منذ بداية السنة، منذ بداية العام، العام حتى تاريخه | Anywhere | |
| this year | هذه السنة، هذا العام، السنة الحالية، العام الحالي | Anywhere | |
| last year | السنة الماضية، العام الماضي، السنة السابقة، العام السابق | Anywhere | |
| next year | السنة القادمة، العام القادم، السنة المقبلة، العام المقبل | Anywhere | |
| quarter | ربع، ربع سنوي، الربع الأول، الربع الثاني، الربع الثالث، الربع الرابع | Anywhere | |
| next quarter | الربع القادم | Anywhere | |
| yesterday | أمس، البارحة | Anywhere | |
| today | اليوم | Anywhere | |
| january | يناير | Anywhere | |
| february | فبراير | Anywhere | |
| march | مارس | Anywhere | |
| april | أبريل، إبريل | Anywhere | |
| may | مايو | Anywhere | |
| june | يونيو | Anywhere | |
| july | يوليو | Anywhere | |
| august | أغسطس | Anywhere | |
| september | سبتمبر | Anywhere | |
| october | أكتوبر | Anywhere | |
| november | نوفمبر | Anywhere | |
| december | ديسمبر | Anywhere | |
| amount | مبلغ، قيمة، بقيمة | Anywhere | |
| thousand | ألف، ألفا، آلاف | Anywhere | |
| million | مليون، ملايين | Anywhere | |
| purchase order | أمر الشراء، أمر شراء، طلب شراء، طلب الشراء | Anywhere | |
| purchase orders | أوامر الشراء، أوامر شراء، طلبات الشراء، أوامر | Anywhere | |
| credit note | إشعار دائن، الإشعار الدائن | Anywhere | |
| invoice | فاتورة | Anywhere | |
| invoices | فواتير | Anywhere | |
| payment | دفعة، دفع، سداد، دفعات | Anywhere | |
| payments | مدفوعات | Anywhere | |
| payment run | دورة الدفع، دورة دفع، دفعة الموردين | Anywhere | |
| payment proposal | مقترح الدفع، مقترح دفع | Anywhere | |
| bank details | البيانات البنكية، بيانات البنك، بيانات بنكية، تفاصيل البنك | Anywhere | |
| iban | آيبان، رقم الآيبان، الآيبان | Anywhere | |
| bank account | الحساب البنكي، حساب بنكي | Anywhere | |
| bank accounts | الحسابات البنكية، حسابات بنكية، حسابات البنك | Anywhere | |
| bank balances | الأرصدة البنكية، أرصدة البنوك، أرصدة البنك، الرصيد البنكي، رصيد البنك | Anywhere | |
| balance | رصيد | Anywhere | |
| balances | أرصدة | Anywhere | |
| unreconciled | غير مسواة، غير المسواة، غير مسوى، غير المسوى | Anywhere | |
| attention | انتباه، اهتمام، يحتاج إلى انتباه، يحتاج إلى اهتمام | Anywhere | |
| what should i do first | بماذا أبدأ، بماذا أبدأ أولا، ماذا أفعل أولا، من أين أبدأ | Anywhere | |
| urgent | عاجل، عاجلة | Anywhere | |
| priorities | أولويات، أولوياتي | Anywhere | |
| summary | ملخص | Anywhere | |
| can you do | يمكنك فعله، يمكنك أن تفعل، تستطيع أن تفعل، يمكنك أن تفعله | Anywhere | |
| dso | أيام التحصيل، أيام المبيعات المستحقة، متوسط أيام التحصيل | Anywhere | |
| dpo | أيام السداد، متوسط أيام السداد | Anywhere | |
| approval limit | حد الموافقات | Anywhere | |
| my approval | موافقتي | Anywhere | |
| approval | موافقة، اعتماد | Anywhere | |
| approvals | موافقات | Anywhere | |
| need | تحتاج، يحتاج، تحتاج إلى، يحتاج إلى | Anywhere | |
| waiting | بانتظار، تنتظر، ينتظر، بانتظاري، تنتظرني، ينتظرني، انتظار | Anywhere | |
| on hold | معلق، معلقة، المعلقة، قيد التعليق | Anywhere | |
| blocked | محجوزة، محجوبة، متوقفة | Anywhere | |
| exceptions | استثناءات | Anywhere | |
| overdue | متأخر، متأخرة، المتأخرين، متأخرون، متأخرين | Anywhere | |
| late | متأخرة عن موعدها | Anywhere | |
| due | مستحق، مستحقة، يستحق | Anywhere | |
| vendor | مورد | Anywhere | |
| vendors | موردون، موردين | Anywhere | |
| customer | عميل | Anywhere | |
| customers | عملاء، زبائن | Anywhere | |
| payables | الذمم الدائنة، ذمم دائنة | Anywhere | |
| receivables | الذمم المدينة، ذمم مدينة | Anywhere | |
| owes | يدين، مدين لنا، يدين لنا، تدين | Anywhere | |
| do we owe | ندين، نحن مدينون | Anywhere | |
| most | أكثر، بأكبر مبلغ | Anywhere | |
| collect | نحصل، تحصيل | Anywhere | |
| profit | ربح، أرباح، صافي الربح | Anywhere | |
| margin | هامش، هامش الربح، هامش ربح | Anywhere | |
| gross margin | إجمالي هامش الربح، هامش الربح الإجمالي، إجمالي هامش ربحنا | Anywhere | |
| revenue | إيراد، إيرادات، مبيعات | Anywhere | |
| results | نتائج | Anywhere | |
| performing | أداء | Anywhere | |
| below budget | أقل من الموازنة، أقل من الميزانية، تحت الموازنة | Anywhere | |
| over budget | تجاوزت الموازنة، تجاوزت موازنتها، تجاوز الموازنة، تجاوزت الميزانية | Anywhere | |
| budget | موازنة، ميزانية | Anywhere | |
| budgets | موازنات، ميزانيات | Anywhere | |
| used | مستخدم، استخدم، المستخدم | Anywhere | |
| department | قسم | Anywhere | |
| departments | أقسام، إدارات | Anywhere | |
| spent | أنفق، أنفقت، إنفاق، صرف | Anywhere | |
| month end | إقفال، إقفال الشهر، إقفال الفترة، نهاية الشهر | Anywhere | |
| close task | مهمة الإقفال، مهمة إقفال | Anywhere | |
| close tasks | مهام الإقفال، مهام إقفال | Anywhere | |
| close tasks late | مهام الإقفال المتأخرة، المهام المتأخرة | Anywhere | |
| Intercompany reconciliation | تسوية بين الشركات الشقيقة، تسوية الشركات الشقيقة | Anywhere | |
| Expense allocation | توزيع المصروفات | Anywhere | |
| task | مهمة | Anywhere | |
| consolidation | توحيد، التوحيد | Anywhere | |
| cash | نقدية، نقد، سيولة، تدفق النقدي، كاش | Anywhere | |
| forecast | تقدير، توقعات، توقع | Anywhere | |
| cash forecast | تقدير النقدية، توقعات النقدية، توقعات السيولة | Anywhere | |
| minimum | حد الأدنى، الحد الأدنى | Anywhere | |
| fall | تنخفض، ينخفض | Anywhere | |
| below | أقل من، تحت، دون الحد | Anywhere | |
