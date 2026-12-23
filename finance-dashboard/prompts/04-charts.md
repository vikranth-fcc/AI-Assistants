# Step 4. Charts

Needs D365: no.

## Prompt

Read `docs/02-screens-and-kpis.md` and `docs/07-design-system.md`.

Build one ECharts wrapper that handles resizing, theme changes, reduced motion, a text label and a "Show table" option. Import only the ECharts parts we use.

Then build these charts:

1. Approval heatmap
2. Close progress ring
3. Cash forecast with minimum line and lowest point
4. Budget to actual profit (waterfall)
5. Net profit by entity. Selecting a bar filters by that entity
6. Receivables and payables by age
7. Payments due by week, ready and on hold
8. Reasons for holds
9. Days to approve by month with target
10. Small trend line

Charts receive finished figures. They do not calculate business values.

## Done when

- Each chart works in light, dark and every palette, and at 360 px
- Labels do not overlap or get cut off
- Each table view shows the same figures as its chart
- Each chart handles empty data with a clear message
