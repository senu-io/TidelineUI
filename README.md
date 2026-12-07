<p align="center">
  <img src="assets/brand/tideline-mark.svg" alt="Tideline UI mark" width="72">
</p>

<h1 align="center">Tideline UI</h1>

<p align="center">
  Portable, framework-agnostic UI design system, asset kit, and verification engine for Google Antigravity.<br>
  <a href="https://github.com/senu-io/TidelineUI/actions/workflows/ci.yml"><img src="https://github.com/senu-io/TidelineUI/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-326E6E?style=flat-square" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/version-v1.1.0-111111?style=flat-square" alt="Version v1.1.0">
  <img src="https://img.shields.io/badge/node-%3E%3D22-326E6E?style=flat-square" alt="Node 22 or newer">
  <img src="https://img.shields.io/badge/dependencies-0-075431?style=flat-square" alt="Zero runtime dependencies">
</p>

---

Tideline UI is a self-contained design system and asset library built to drop into any project's `resources/` directory and drive UI work in Google Antigravity. It integrates [Oxfords](https://github.com/arhamhi/oxfords) (MIT) as its OKLCH colour engine, anti-slop discipline, and verification suite, with the **Tideline** palette, bundled open-source fonts, and raw SVG icon packs ready out of the box.

## Default Palette (Tideline)

<p align="center">
  <img src="assets/brand/tideline-palette.svg" alt="Tideline default palette swatches: Page Light #FFFFFF, Page Dark #0A0A0A, Lead #326E6E, Support #CE7D36, Pop #C5CFCB" width="720">
</p>

| Role | Value | Screen Share | Job |
| :--- | :--- | :--- | :--- |
| Neutrals | `#FFFFFF` light / `#0A0A0A` dark + stepped greys | 75-85% (60%+ landing) | Page ground, raised surfaces, hairlines, body text, and neutral controls |
| Lead | `#326E6E` (Deep Maritime Teal) | 10-15% | Primary content anchor: flooded summary blocks, primary chart series, key callouts |
| Support | `#CE7D36` (Tideline Ember) | 5-10% | Secondary chart series, threshold markers, secondary content accents |
| Pop | `#C5CFCB` (Seafoam Stone) | 1-3% | Quiet structural highlight mark (always paired with `#111111` dark text) |
| Semantics | `--danger`, `--warning`, `--success`, `--info` | State-driven only | Fixed outside every palette; destructive actions always use `--danger` |

All 25 additional curated palettes from Oxfords and custom brand derivation (`--brand "#HEX"`) are available through the same CLI.

## What Is Included

- **Modular Antigravity Guides (`SKILL.md` + `modules/00..12`):** Progressive-disclosure documentation split by surface and task (workflow, colour, typography, icons, app UI, landing pages, mobile, states/forms/copy, motion, slop floor, redesign, review/audit, and core component patterns) so the agent loads only what applies.
- **Framework-Agnostic Token Engine (`scripts/tokens.mjs`):** Generates contrast-verified light and dark tokens in CSS custom properties, Tailwind v4 `@theme`, JSON, Flutter/Dart, and SCSS, with optional 4px spacing, radius, type, and motion scales.
- **12 Oxfords-Compliant Font Families (`assets/fonts/`):** SIL OFL 1.1 families grouped into `ui-sans`, `display-editorial`, and `mono-figures`, with 7 curated pairings, local `woff2` + `font.css` for web, and variable `ttf` for native, mobile, and desktop targets.
- **3 Oxfords-Compliant Icon Packs (`assets/icons/`):** 17,258 MIT-licensed raw SVGs across Phosphor, Heroicons, and Tabler, searchable and selectively installable so target repositories stay lean.
- **Interactive Specimen Previewer (`scripts/preview.mjs`):** Generates a single self-contained, offline HTML specimen page with a live 26-palette switcher, Light/Dark toggle, embedded bundled fonts and SVGs, token swatches, and interactive Tideline components.
- **Interactive Antigravity Setup Protocol (`modules/00-antigravity-workflow.md`):** On new projects without a `DESIGN.md`, Antigravity presents all 26 curated palettes with context-aware picks, recommends tailored font pairings and icon packs for the project domain, and previews the combination live before bootstrapping.
- **Project Scaffolder and Notice Generator (`scripts/init.mjs`, `scripts/assets.mjs`):** Generates a project `DESIGN.md` and a minimal `THIRD_PARTY_NOTICES.md` covering only the fonts and icon packs actually copied into that project.
- **Static and Visual Verification (`scripts/check.mjs`, `shoot.mjs`, `keep.mjs`, `audit.mjs`):** Zero-dependency source slop checker, Playwright contrast/layout/focus renderer (390px and 1440px, light and dark), redesign Keep-list verifier, and 0-100 visual slop auditor.

## Bundled Fonts and Icon Packs

### Curated Font Bundles (SIL OFL 1.1)

| Bundle ID | UI / Body | Headings / Display | Figures and Code |
| :--- | :--- | :--- | :--- |
| `tideline-system` (default) | System Sans Stack | System Sans | `jetbrains-mono` |
| `tideline-app` | `public-sans` | `public-sans` | `jetbrains-mono` |
| `tideline-data` | `schibsted-grotesk` | `schibsted-grotesk` | `martian-mono` |
| `tideline-nordic` | `familjen-grotesk` | `familjen-grotesk` | `commit-mono` |
| `tideline-editorial` | `public-sans` | `source-serif-4` | `fragment-mono` |
| `tideline-marketing` | `hanken-grotesk` | `bricolage-grotesque` | `fragment-mono` |
| `tideline-reading` | `albert-sans` | `literata` | `commit-mono` |

All 12 families can also be installed individually by slug: `public-sans`, `schibsted-grotesk`, `hanken-grotesk`, `albert-sans`, `familjen-grotesk`, `bricolage-grotesque`, `source-serif-4`, `literata`, `jetbrains-mono`, `martian-mono`, `commit-mono`, and `fragment-mono`.

### Icon Packs (MIT)

| Pack ID | Name | Version | SVGs | Weights / Optical Sizes |
| :--- | :--- | :--- | ---: | :--- |
| `phosphor` (default) | Phosphor Icons | 2.1.1 | 9,072 | `regular`, `bold`, `light`, `fill`, `thin`, `duotone` |
| `heroicons` | Heroicons | 2.2.0 | 1,288 | `24-outline`, `24-solid`, `20-solid`, `16-solid` |
| `tabler` | Tabler Icons | 3.55.0 | 6,898 | `outline`, `filled` |

## Using Tideline UI with Google Antigravity

Copy `Tideline_UI` into a `resources/` directory outside your project's Git repository (about 17 MB total, zero `node_modules`):

```text
MyWorkspace/
├── resources/
│   └── Tideline_UI/       # portable UI design system and asset library
└── [MyProject]/           # your project repository
```

Then direct Antigravity to it in your prompt:

> The UI design system for this project is in `resources/Tideline_UI`. Read `resources/Tideline_UI/SKILL.md` first, generate our tokens, install only the fonts and icons we need, write `DESIGN.md`, and verify the build against the Tideline Done Gate.

## CLI Reference

Run all commands from any parent workspace with Node 22 or newer:

```bash
# Inspect version, default palette, and bundled asset counts
node resources/Tideline_UI/scripts/tideline.mjs info

# Generate colour and scale tokens (defaults to Tideline; formats: css, tailwind, json, flutter, scss)
node resources/Tideline_UI/scripts/tideline.mjs tokens --mode both --scales --format css --out src/styles/tideline-tokens.css
node resources/Tideline_UI/scripts/tideline.mjs tokens Harbour --mode both --scales --format tailwind --out src/styles/tokens.css
node resources/Tideline_UI/scripts/tideline.mjs tokens --brand "#1E4D5C" --mode both --format flutter --out lib/theme/tideline_tokens.dart
node resources/Tideline_UI/scripts/tideline.mjs tokens list
node resources/Tideline_UI/scripts/tideline.mjs tokens contrast "#111111" "#C5CFCB"

# List, search, and selectively install bundled fonts and icons
node resources/Tideline_UI/scripts/tideline.mjs assets list
node resources/Tideline_UI/scripts/tideline.mjs assets search-icons chart --pack phosphor
node resources/Tideline_UI/scripts/tideline.mjs assets install-fonts tideline-app --to public/assets/fonts --format web
node resources/Tideline_UI/scripts/tideline.mjs assets install-icons phosphor --weights regular,fill --icons house,warning --to public/assets/icons
node resources/Tideline_UI/scripts/tideline.mjs assets notices --fonts tideline-app --icons phosphor --to THIRD_PARTY_NOTICES.md

# Generate a live, self-contained HTML specimen with 26-palette and Light/Dark switcher
node resources/Tideline_UI/scripts/tideline.mjs preview Tideline --fonts tideline-app --icons phosphor --product "My App" --out tideline-preview.html

# Scaffold project DESIGN.md
node resources/Tideline_UI/scripts/tideline.mjs init --product "My App" --palette Tideline --fonts tideline-app --icons phosphor --to DESIGN.md

# Verify source files, rendered screenshots, redesigns, and live audits
node resources/Tideline_UI/scripts/tideline.mjs check src
node resources/Tideline_UI/scripts/tideline.mjs shoot http://localhost:5173 --schemes light,dark
node resources/Tideline_UI/scripts/tideline.mjs keep old.html new.html --keep keep.txt
node resources/Tideline_UI/scripts/tideline.mjs audit http://localhost:5173 --out ./audit-report
```

## Repository Structure

```text
Tideline_UI/
├── .github/workflows/ci.yml  # GitHub Actions CI (unit tests and Chromium render verification)
├── SKILL.md                  # Master Antigravity entry point and Done Gate
├── tideline.manifest.json    # Machine-readable index of modules, scripts, and assets
├── package.json              # Zero-dependency package metadata and test script
├── modules/                  # 13 progressive-disclosure design, pattern, and workflow guides
├── scripts/                  # Zero-dependency Node CLI, token engine, asset manager, and checkers
├── assets/
│   ├── brand/                # Tideline mark and palette swatch SVGs
│   ├── fonts/                # 12 SIL OFL 1.1 font families (woff2, ttf, font.css, OFL.txt)
│   ├── icons/                # 3 MIT raw SVG icon packs (phosphor, heroicons, tabler)
│   └── templates/            # Project DESIGN.md template
├── CREDITS.md                # Attribution for Oxfords and upstream design, font, and icon authors
├── THIRD_PARTY_NOTICES.md    # Complete license inventory for bundled assets
├── .gitignore                # Excludes generated shot/audit folders and OS artifacts
└── LICENSE                   # MIT License
```

## Verification and Tests

Run the full built-in test suite (colour math, 45,688 palette checks, 94 source checker cases, keep verifier, audit scorer, and Tideline CLI tests):

```bash
npm test
# or directly without npm:
node --test scripts/lib/colour.test.mjs scripts/palette.test.mjs scripts/check.test.mjs scripts/keep.test.mjs scripts/shoot.test.mjs scripts/audit.test.mjs scripts/tideline.test.mjs
```

## Credits and License

Tideline UI integrates and credits **[Oxfords](https://github.com/arhamhi/oxfords)** (Copyright (c) 2026 Arham Hafeez, MIT License). See [CREDITS.md](CREDITS.md) for full upstream attributions, [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for bundled font and icon licenses, and [LICENSE](LICENSE) for the MIT License.
