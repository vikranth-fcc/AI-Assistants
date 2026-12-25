# Step 3. Theme, branding and layout

**Plan first.** Needs D365: no.

## Prompt

Read `docs/07-design-system.md`. Open `prototype/index.html` in a browser to see the look.

1. Build theme tokens and pass them to Fluent UI and to the charts.
2. Add the brand order, the three brands, the palettes, and light, dark and automatic modes. Light is the default.
3. Write contrast helpers that correct colours which fail the limits. Test them.
4. Build the shell: header, role switch, filters, headline area and panel grid.
5. Build `Panel`, `KpiTile`, `DataTable`, `StatusTag`, `Drawer` and `ConfirmStep`. Only `ConfirmStep` can create a `ConfirmedAction`.
6. Build the Appearance panel, including logo upload with a size limit. Save personal choices on the device for now.
7. Add the motion, and switch it off for reduced motion.
8. Use logical CSS properties everywhere.

## Done when

- Every brand and palette passes the contrast tests in light and dark
- There is no sideways scroll at 360, 768, 1280 and 1920 px
- Everything works with the keyboard, and focus returns when a drawer closes
- No component contains a hex colour
