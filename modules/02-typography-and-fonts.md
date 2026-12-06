# Typography & Bundled Font Packs

Tideline UI ships **12 Oxfords-compliant SIL OFL 1.1 font families** organized by role and grouped into **7 curated pairings** under `assets/fonts/`. Every bundled family includes local `woff2/` (web, Latin + Latin-ext), `font.css` (zero CDN latency), `OFL.txt`, and variable/static `ttf/` (for Flutter, mobile, desktop, and print).

## Banned Default Faces (Oxfords Slop Floor)
Never reach for these as defaults unless an existing brand explicitly owns them:
`Inter`, `Geist`, `Roboto`, `Open Sans`, `Lato`, `Poppins`, `Montserrat`, `Manrope`, `DM Sans`, `Plus Jakarta Sans`, `Space Grotesk`, `Outfit`, `Instrument Serif`, `Playfair Display`, `Fraunces`, `Cormorant`, `Lora`, `DM Serif Display`.

## Curated Font Bundles (Install in One Command)
| Bundle ID | UI / Body | Headings / Display | Figures & Code | Best For |
|---|---|---|---|---|
| `tideline-system` *(default)* | System Sans Stack | System Sans | `jetbrains-mono` | Zero-latency product UIs, dashboards, internal tools |
| `tideline-app` | `public-sans` | `public-sans` | `jetbrains-mono` | Tideline signature utilitarian web & desktop apps |
| `tideline-data` | `schibsted-grotesk` | `schibsted-grotesk` | `martian-mono` | Dense tables, telemetry, financial & inventory consoles |
| `tideline-nordic` | `familjen-grotesk` | `familjen-grotesk` | `commit-mono` | Calm, architectural productivity tools |
| `tideline-editorial` | `public-sans` | `source-serif-4` | `fragment-mono` | Knowledge bases, publishing, editorial products |
| `tideline-marketing` | `hanken-grotesk` | `bricolage-grotesque` | `fragment-mono` | Landing pages, product launches, marketing sites |
| `tideline-reading` | `albert-sans` | `literata` | `commit-mono` | Longform reading, documentation, research tools |

## All 12 Bundled Families (`assets/fonts/`)
- **`ui-sans/`**: `public-sans` *(default)*, `schibsted-grotesk`, `hanken-grotesk`, `albert-sans`, `familjen-grotesk`
- **`display-editorial/`**: `bricolage-grotesque` *(default)*, `source-serif-4`, `literata`
- **`mono-figures/`**: `jetbrains-mono` *(default)*, `martian-mono`, `commit-mono`, `fragment-mono`

## Rules
- **Justify every named face** in `DESIGN.md` (`"face, because reason"`). No reason -> use `tideline-system`.
- **One family** (or two when the second has a distinct job: e.g., mono for figures/code, or display serif for editorial headings). Never three decorative families.
- **Tabular figures always** (`font-variant-numeric: tabular-nums`) in tables, KPIs, prices, SKUs, and timestamps.
- **Monospace is for data/code only**: never as a "technical" costume on labels, eyebrows, or navigation.
- **Scale:** 6 steps (`12 / 13 / 14 / 16 / 20 / 24px`, plus at most one hero figure/headline). Web app `13–14px` body; native mobile `17pt` body; marketing `16px+` body. Nothing under `11px`.

## Installing Fonts into a Project
```bash
# List all bundles and families
node scripts/tideline.mjs assets list

# Install a curated bundle (web woff2 + font.css, native ttf, or both)
node scripts/tideline.mjs assets install-fonts tideline-app --to <project>/public/assets/fonts --format web
node scripts/tideline.mjs assets install-fonts tideline-data --to <project>/assets/fonts --format native

# Or install specific families by slug
node scripts/tideline.mjs assets install-fonts schibsted-grotesk,jetbrains-mono --to <project>/public/assets/fonts --format both
```
