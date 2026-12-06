# Icon Packs & Portable Asset Management

Tideline UI bundles **3 Oxfords-compliant MIT raw SVG icon packs** under `assets/icons/` so Antigravity never invents ad-hoc SVG paths, never uses emoji as UI icons, and never bloats a project with thousands of unused files.

## Bundled Icon Packs
| Pack ID | Name | License | Weights / Sizes | When to Use |
|---|---|---|---|---|
| `phosphor` *(default)* | **Phosphor Icons** | MIT | `regular`, `bold`, `light`, `fill`, `thin`, `duotone` | Default for web & product UI: 6 weights let icon stroke match adjacent text weight |
| `heroicons` | **Heroicons** | MIT | `24-outline`, `24-solid`, `20-solid`, `16-solid` | Compact, sharp UI icon set with dedicated 16/20/24px optical sizes |
| `tabler` | **Tabler Icons** | MIT | `outline`, `filled` | Very large domain-comprehensive set (warehousing, finance, engineering, medical, maps) |

*(For Apple native apps, prefer SF Symbols; for Android Material apps, prefer Material Symbols.)*

## Stroke-to-Text Weight Matching (Phosphor Default)
An icon stroke heavier or lighter than its adjacent label is one of the fastest marks of an unfinished UI:

| Text Size / Context | Phosphor Weight | Heroicons Variant | Tabler Weight |
|---|---|---|---|
| `12–13px` compact labels / metadata | `bold` | `16-solid` | `outline` |
| `14–16px` body, buttons, inputs | `regular` | `20-solid` or `24-outline` | `outline` |
| `20px+` headings / display | `light` | `24-outline` | `outline` |
| Active navigation / selected state | `fill` | `24-solid` | `filled` |

## Rules
- **One icon family across the entire product** and one weight per text size, decided once in `DESIGN.md`.
- **Match text line height** (`16px` inline, `18px` nav).
- **Fewer icons.** A plain text label is often clearer; never put an icon beside every row or in a tinted rounded square above every heading.
- **No emoji in interface chrome** and no sparkle icon beside AI features: name the feature plainly.
- **Accessible names** on every icon-only control (`aria-label` + tooltip).

## Searching & Installing Only the Icons You Need
```bash
# Search icon names across bundled packs (never guess filenames)
node scripts/tideline.mjs assets search-icons package --pack phosphor
node scripts/tideline.mjs assets search-icons chart --pack tabler

# Copy only the exact SVGs your project uses (+ MIT LICENSE)
node scripts/tideline.mjs assets install-icons phosphor --weights regular,fill --icons house,package,warning,magnifying-glass --to <project>/public/assets/icons

# Auto-generate THIRD_PARTY_NOTICES.md for the exact fonts & icons installed
node scripts/tideline.mjs assets notices --fonts tideline-app --icons phosphor --to <project>/THIRD_PARTY_NOTICES.md
```
