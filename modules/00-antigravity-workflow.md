# Antigravity Workflow: Using Tideline UI from `resources/Tideline_UI`

Tideline UI is designed as a **portable, drop-in resource folder** stored outside a project's git repository (typically `<workspace>/resources/Tideline_UI/`).

## 1. Progressive Disclosure (Keep Context Lean)
When the user says *"use the Tideline_UI in resources"* (or similar):
1. Read `SKILL.md` first: it is the master router.
2. Read **only** the `modules/*.md` files that match the current task:
   - Every build: `modules/01-colour-and-tokens.md`
   - Picking or installing fonts: `modules/02-typography-and-fonts.md`
   - Picking or installing icons: `modules/03-icons-and-assets.md`
   - Surface guide: `04-app-ui.md`, `05-landing.md`, or `06-mobile.md`
   - Forms, empty/error states, or UX copy: `07-states-forms-copy.md`
   - Motion or transitions: `08-motion.md`
   - Redesigning an existing screen: `10-redesign.md`
   - Reviewing or auditing: `11-review-and-audit.md`
   - Core Tideline UI primitives: `12-component-patterns.md`

## 2. Interactive Project Setup Protocol (Palette -> Fonts -> Icons -> Preview)
Whenever starting UI work on a project that does **not** yet have a locked `DESIGN.md` (and where the user has not already named an exact palette, font bundle, and icon pack), run this 3-stage interactive selection flow before generating tokens or writing UI code:

### Stage 1: Colour Palette Selection (26 Curated Palettes + Context Picks)
1. Inspect the project brief or codebase first to identify the product domain, audience, lighting environment (light, dark, or both), and information density.
2. Present all **26 curated palettes** grouped cleanly by character (marking `Tideline` as the default) AND highlight **3 to 4 top recommendations** tailored to the project with a one-line reason each, plus the `--brand "#HEX"` option if the project already has a brand hue:
   - **Default:** `Tideline` (`#326E6E` / `#CE7D36` / `#C5CFCB`, teal world, one ember; weather, travel, data)
   - **Calm, Data, Editorial:** `Breeze`, `Lagoon`, `Harbour`, `Conservatory`, `Fresco`, `Aurora`, `Mono`
   - **Technical, Modern Tools:** `Blueprint`, `Nightshift`, `Signal`, `Citron`
   - **Warm, Food, Craft, Hospitality:** `Orchard`, `Olive Bar`, `Rosewood`, `Saddle`, `Greenhouse`, `Cellar`, `Orchid`
   - **Bold, Consumer, Retail, Play:** `Poppy`, `Kite`, `Lemonade`, `Meadow`, `Regatta`, `Regent`, `Arcade`
3. Offer to generate a live interactive specimen immediately (`tideline.mjs preview --out tideline-preview.html`) if the user wants to visually click through all 26 palettes in light and dark mode before choosing.
4. Ask the user to select their palette (in Google Antigravity, use `ask_question` listing the top recommended palettes with `(Recommended)` first, alongside the grouped 26-palette list in your message so they can pick any of the 26 or a custom `--brand`).

### Stage 2: Context-Aware Font Pairing and Icon Pack Selection
Once the palette is chosen, combine the **chosen palette** and the **project context** to present tailored choices:
1. Present **3 to 4 font bundle options** from the 7 bundled SIL OFL 1.1 pairings (plus custom family override), placing the strongest operational fit first as `(Recommended)` with a specific reason (never generic phrases like "clean and modern").
2. Present the **3 bundled MIT icon packs** (`phosphor`, `heroicons`, `tabler`), placing the best fit first as `(Recommended)` based on domain breadth and stroke-weight matching.

#### Project Context to Recommendation Matrix
| Project Type / Domain | Top Palettes to Recommend | Recommended Font Bundle | Recommended Icon Pack |
|---|---|---|---|
| Operations, Warehouse, Inventory, Dashboards | `Tideline`, `Harbour`, `Blueprint`, `Mono` | `tideline-app` (`public-sans` + `jetbrains-mono`) or `tideline-data` (`schibsted-grotesk` + `martian-mono`) | `phosphor` (weight-matched) or `tabler` (specialized domain icons) |
| Developer, Engineering, Telemetry Tool | `Nightshift`, `Tideline`, `Blueprint`, `Aurora` | `tideline-data` or `tideline-system` (zero-latency system + `jetbrains-mono`) | `tabler` or `phosphor` |
| Calm SaaS, Productivity, Utility App | `Tideline`, `Lagoon`, `Breeze`, `Fresco` | `tideline-nordic` (`familjen-grotesk` + `commit-mono`) or `tideline-app` | `phosphor` or `heroicons` (compact) |
| Editorial, Publishing, Knowledge, Legal | `Breeze`, `Fresco`, `Conservatory`, `Mono` | `tideline-editorial` (`source-serif-4` + `public-sans` + `fragment-mono`) or `tideline-reading` (`literata` + `albert-sans` + `commit-mono`) | `heroicons` or `phosphor` |
| Marketing, Product Launch, Landing Site | `Poppy`, `Tideline`, `Signal`, `Regent` | `tideline-marketing` (`bricolage-grotesque` + `hanken-grotesk` + `fragment-mono`) | `phosphor` |
| Hospitality, Food, Retail, Lifestyle | `Orchard`, `Olive Bar`, `Greenhouse`, `Cellar`, `Rosewood` | `tideline-editorial` or `tideline-marketing` | `phosphor` |

### Stage 3: Live Specimen Preview and Confirmation
Before wiring tokens and assets into the repository, generate the live self-contained specimen locked to the user's selections so they can inspect it in light and dark mode:

```bash
node <TD>/scripts/tideline.mjs preview <Palette> --fonts <Bundle> --icons <Pack> --product "<Product>" --out tideline-preview.html
```

Once the user confirms the specimen (or if they pick another palette directly from the specimen's 26-palette dropdown), proceed to the bootstrap sequence below.

## 3. Project Bootstrap Sequence
Run Tideline's zero-dependency CLI from the workspace root (replace `<TD>` with the actual path, e.g. `resources/Tideline_UI`):

```bash
# 1. Inspect available palettes, font bundles, and icon packs
node <TD>/scripts/tideline.mjs info

# 2. Generate framework-agnostic colour & scale tokens (defaults to Tideline palette)
node <TD>/scripts/tideline.mjs tokens <Palette> --mode both --scales --format css --out <project>/src/styles/tideline-tokens.css
# Other formats: --format tailwind | json | flutter | scss
# Client brand:  node <TD>/scripts/tideline.mjs tokens --brand "#1E4D5C" --mode both --scales

# 3. Install only the needed font bundle (copies woff2, ttf, font.css, OFL.txt)
node <TD>/scripts/tideline.mjs assets install-fonts <Bundle> --to <project>/public/assets/fonts --format web

# 4. Search & install only the exact icons needed (keeps project repo lean)
node <TD>/scripts/tideline.mjs assets search-icons warehouse --pack <Pack>
node <TD>/scripts/tideline.mjs assets install-icons <Pack> --weights regular,fill --icons package,house,warning --to <project>/public/assets/icons

# 5. Auto-generate THIRD_PARTY_NOTICES.md for the installed assets + Oxfords credit
node <TD>/scripts/tideline.mjs assets notices --fonts <Bundle> --icons <Pack> --to <project>/THIRD_PARTY_NOTICES.md

# 6. Scaffold DESIGN.md so every future Antigravity session stays consistent
node <TD>/scripts/tideline.mjs init --product "<Product>" --palette <Palette> --mode both --fonts <Bundle> --icons <Pack> --to <project>/DESIGN.md
```

## 4. Verification Loop (Measured, Not Assumed)
Before calling any UI task complete:
1. **Static source check** (fast, no browser needed):
   ```bash
   node <TD>/scripts/tideline.mjs check <project>/src
   ```
   Fix every `FAIL`. For intentional brand/project exceptions, annotate the line with `tideline-ignore` and record the reason in `DESIGN.md`.
2. **Visual & contrast verification**:
   - Preferred: run `node <TD>/scripts/tideline.mjs shoot <url-or-html>` (checks 390px + 1440px, light + dark, WCAG contrast, clipping, overflow, focus rings, target sizes) and inspect every saved PNG with `read_file`.
   - Fallback when Playwright is not installed (`exit 3`): open the running app in Antigravity's built-in `browser` subagent at desktop (`1440px`) and mobile (`390px`) widths, light and dark modes, and inspect the rendered UI directly.
3. **Done Gate**: Complete every applicable row of the Done Gate in `SKILL.md`.
