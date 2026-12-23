# 7. Design system

The look is light, calm and glass-like, for GCC clients. `prototype/index.html` is the visual reference.

## Brand order

1. Client brand, which can differ by legal entity
2. Company brand (Wrexim Technologies)
3. Default brand

The company and client colours in the prototype are placeholders. Replace them when the real ones arrive.

| Brand | Main | Accent | Warm | Font |
|---|---|---|---|---|
| Default | `#1a5f96` | `#1b7bb0` | `#c9a24b` | Red Hat Text |
| Company (placeholder) | `#4a1f5c` | `#c2416b` | `#c9a24b` | Figtree |
| Client (placeholder) | `#7a1f1f` | `#a86400` | `#c9a24b` | IBM Plex Sans |

## Palettes a user can choose

| Palette | Main | Accent | Warm |
|---|---|---|---|
| Gulf blue and sand | `#1a5f96` | `#1b7bb0` | `#c9a24b` |
| Emerald and gold | `#17694f` | `#23805f` | `#c9a24b` |
| Turquoise and pearl | `#0f6f7c` | `#14858f` | `#d9c7a3` |
| Royal blue and gold | `#2a4fa8` | `#3a66c9` | `#d0a83f` |
| Burgundy and sand | `#8a2b45` | `#a63d59` | `#d4b483` |
| Date palm | `#7a5328` | `#96682f` | `#7fa07a` |
| Sky and ivory | `#2f6f9f` | `#3c86b8` | `#e6cfa0` |
| Plum and rose | `#6b3f8c` | `#8653a8` | `#e0a3b4` |
| Stone | `#4b5a68` | `#5f7284` | `#c8b89c` |

A palette changes only that user's screen. Presentations keep the brand colours.

## Light and dark

- Light is the default. Dark and automatic are options.
- Avoid large dark areas in light mode. The headline area is a pale tint with dark text.
- Check text contrast in code: at least 4.5 to 1 for text and 3 to 1 for chart marks. Adjust the colour if it fails.

## Colour meaning

- Good, warning and bad colours are the same in every brand and always come with words.
- One accent colour carries the actual figures. Grey carries the budget.
- Ageing uses light to dark steps of one colour.

## Glass

- Panels are translucent white with a soft blur over a pale backdrop made from the brand colours.
- Use solid panels when the device asks for less transparency or does not support blur.
- Text must stay readable without the blur.

## Motion

| Moment | Motion |
|---|---|
| Screen opens or role changes | Panels rise in, figures count up, charts draw |
| Pointer over an item | Small lift or shift |
| Item opens | Item highlights, details slide in |
| Slide preview | Moves in the direction of travel |

Keep each motion under about a second. Turn all of it off when the device asks for reduced motion.

## Layout

- Sticky header: logo, role switch, light and dark button, Appearance
- Filter row: legal entity, period, data time
- Headline area with the main chart
- Five key figures
- Purchase order approvals across the full width
- Other panels in a 12-column grid, one column below 1,000 px
- Reports at the end
- Assistant button at the bottom, on the side where text ends

## Accessibility

- Every chart has a text label and a "Show table" option.
- Everything works with a keyboard, with visible focus.
- Touch targets are at least 44 px.
- Status messages are announced to screen readers.

## Arabic

Use logical CSS properties (`margin-inline-start`, not `margin-left`) from the start, so right-to-left works without a rewrite. Charts over time keep their direction unless the client asks otherwise.
