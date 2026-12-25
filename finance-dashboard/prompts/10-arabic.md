# Step 10. Arabic and right-to-left (optional)

Only do this step if decision D7 is yes. Needs D365: no.

## Prompt

Read the Arabic section of `docs/07-design-system.md` and `docs/09-open-decisions.md`.

1. Add a language switch for English and Arabic. Set the page language and direction.
2. Move any remaining text into the translation files.
3. Write a first Arabic translation. Use the terms from Microsoft's Arabic D365 interface where you can confirm them. Mark all others for review.
4. Handle Arabic plural forms and mixed text, such as an English order number in an Arabic sentence.
5. Keep numbers in Western digits unless I say otherwise.
6. Add Arabic to the reports and the PowerPoint files.
7. Add Arabic patterns to the assistant rules.

Create `docs/arabic-review.md` with every Arabic term, its English source and a space for corrections.

## Done when

- All screens work right-to-left at every test width
- No English text is left on an Arabic screen, except names and codes
- The review file is ready for a native speaker. Do not call the translation final
