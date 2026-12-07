# Colour & Framework-Agnostic Tokens

Tideline UI builds on Oxfords' OKLCH colour engine (`scripts/palette.mjs`) and extends it with framework-agnostic token exports (`scripts/tokens.mjs`). Every contrast threshold is verified on the exact rounded hex value written to the stylesheet.

## The Tideline Default Palette
Unless the project already has its own brand colours or explicitly asks for another palette, **Tideline** is the standard default:

| Role | Hex | Share of Screen | Job |
|---|---|---|---|
| **Neutrals** | Light `#FFFFFF` / Dark `#0A0A0A` ground + stepped greys | **75–85%** (60%+ on landing) | Page, raised surfaces, hairlines, body text, and neutral buttons/controls |
| **Lead** | `#326E6E` (Deep Maritime Teal) | **10–15%** | Primary content anchor: flooded summary/hero block, primary chart series, key callout |
| **Support** | `#CE7D36` (Tideline Ember) | **5–10%** | Secondary chart series, threshold markers, secondary content accents |
| **Pop** | `#C5CFCB` (Seafoam Stone) | **1–3%** | Quiet structural highlight mark (always paired with `#111111` dark text; skipped in chart series) |
| **Semantics** | `--danger`, `--warning`, `--success`, `--info` | Only when state demands it | Fixed outside every palette; destructive actions **always** use `--danger`, never `--lead` |

## Rules
1. **Generate tokens; write no colour values by hand.** Every colour in the UI comes from the generated sheet.
2. **Neutrals carry the chrome.** Navigation, borders, inputs, and standard primary buttons stay neutral (`--action` / `--control`). Colour belongs on content, data, and focal blocks.
3. **Dark mode is its own design.** Never invert light mode. Generate `--mode dark` or `--mode both` so dark surfaces step lighter as they rise (`--page` -> `--surface` -> `--surface-2`), borders brighten, and chroma softens 10%.
4. **Never a bone or cream page**, never purple/indigo gradients, never translucent `rgba()` text for hierarchy (use solid `--text`, `--text-2`, `--text-3`).
5. **All 26 palettes + custom `--brand` remain available.** When a project has a distinct domain or brand hue, choose another palette from `tideline.mjs tokens list` or pass `--brand "#HEX"`.

## Generating Tokens (Any Framework)
```bash
# Default Tideline palette (light + dark) with spacing/radius/type/motion scales
node scripts/tideline.mjs tokens --mode both --scales --format css

# Framework-specific outputs:
node scripts/tideline.mjs tokens --mode both --scales --format tailwind --out tokens.css
node scripts/tideline.mjs tokens --mode both --format flutter --out lib/theme/tideline_tokens.dart
node scripts/tideline.mjs tokens --mode both --scales --format json --out tokens.json
node scripts/tideline.mjs tokens --mode both --scales --format scss --out _tokens.scss

# Pick another curated palette (26 available):
node scripts/tideline.mjs tokens list
node scripts/tideline.mjs tokens Harbour --mode both --scales

# Derive a full contrast-checked sheet from a client's brand colour:
node scripts/tideline.mjs tokens --brand "#1E4D5C" --mode both --scales

# Check WCAG contrast between any two colours:
node scripts/tideline.mjs tokens contrast "#111111" "#C5CFCB"

# Visually compare all 26 palettes live in light and dark mode:
node scripts/tideline.mjs preview --fonts tideline-app --icons phosphor --out tideline-preview.html
```
