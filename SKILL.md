---
name: tideline-ui
description: >-
  Tideline UI: a portable, modular, framework-agnostic UI design system, asset library
  (12 SIL OFL 1.1 font families, 3 MIT icon packs), and verification engine built for
  Google Antigravity and powered by Oxfords. Use whenever a project points to Tideline_UI
  in resources/ to initialize, build, redesign, review, audit, or fix any web, mobile,
  or desktop interface.
license: MIT
---

# Tideline UI

A calm, utilitarian, framework-agnostic UI design system and self-contained resource kit engineered for **Google Antigravity**, integrating and crediting **Oxfords** (`arhamhi/oxfords`, MIT) as its craft, OKLCH colour math, and verification core.

**The test behind every rule:** nobody reads a screen. They arrive with one question and hunt for the answer. Every choice either makes that hunt faster or it is decoration.

**Defaults out of the box (all overridable):**
- **Palette:** **Tideline** (`Lead #326E6E` Deep Maritime Teal, `Support #CE7D36` Ember, `Pop #C5CFCB` Seafoam Stone) on `#FFFFFF` light / `#0A0A0A` dark neutrals: plus 25 optional palettes and custom `--brand "#HEX"`.
- **Fonts:** `tideline-system` (System UI Sans + `JetBrains Mono` for tabular figures/code) or `tideline-app` (`Public Sans` + `JetBrains Mono`): 12 bundled SIL OFL 1.1 families across 7 curated pairings.
- **Icons:** `phosphor` (9,072 MIT SVGs across 6 weights): plus `heroicons` and `tabler`.
- **Framework-agnostic:** Generates tokens for **CSS, Tailwind v4, JSON, Flutter/Dart, and SCSS**, and bundles both `.woff2` (web) and `.ttf` (native/mobile/desktop).

---

## Commands

Pick the command from the user's request and read its module first (progressive disclosure: do not load unrelated modules):

| Command | When | Do This | Read First |
|---|---|---|---|
| `init` | Starting UI setup on a project | Run the interactive Palette -> Fonts -> Icons -> Preview selection protocol (when no `DESIGN.md` exists), then generate tokens, assets, notices, and `DESIGN.md` | `modules/00-antigravity-workflow.md` |
| `preview` | Visually comparing palettes, fonts, and icons | Generate a self-contained HTML specimen with live 26-palette & Light/Dark switcher | `modules/00-antigravity-workflow.md` |
| `build` | Building a new screen, page, or component | Work the Build order, read your surface module, run checks, fill the Done gate | Surface table below |
| `redesign` | Refreshing an existing screen | Write the Keep list first, work the Build order, verify with `keep` | `modules/10-redesign.md` |
| `review` | "Review this", pre-ship check | Look pass first, then measure. Report `symptom -> fix -> why` | `modules/11-review-and-audit.md` |
| `audit` | Score a live page/URL 0–100 for AI slop | Run `audit`, add a look pass, deliver scored report | `modules/11-review-and-audit.md` |
| `fix` | Fixing findings from a review or audit | Change only what the finding names, re-run the check | Finding's module |

### Precedence (Highest First)
1. The project's own `DESIGN.md`, tokens, or brand rules.
2. A published design system the project already lives in (Material, HIG, Fluent, Carbon, Polaris, Primer).
3. **Tideline UI** defaults for everything those leave open.

---

## Modular Reference Router (Read Only What Applies)

| Need / Surface | Module |
|---|---|
| Antigravity bootstrap, resource paths, visual check | `modules/00-antigravity-workflow.md` |
| Colours, Tideline default, optional palettes, `--brand`, token formats | `modules/01-colour-and-tokens.md` *(read for every build)* |
| Bundled OFL font packs, 7 pairings, scale, tabular figures | `modules/02-typography-and-fonts.md` |
| Bundled MIT icon packs, stroke matching, selective SVG install | `modules/03-icons-and-assets.md` |
| Dashboard, admin panel, table, chart, settings | `modules/04-app-ui.md` |
| Landing page, marketing site | `modules/05-landing.md` |
| Native iOS / Android mobile screen | `modules/06-mobile.md` |
| States, forms, validation, errors, UX copy | `modules/07-states-forms-copy.md` |
| Motion, transitions, reduced motion | `modules/08-motion.md` |
| Full AI-slop ban list & plain replacements | `modules/09-slop-floor.md` |
| Redesigning an existing UI safely | `modules/10-redesign.md` |
| Reviewing or auditing a finished screen | `modules/11-review-and-audit.md` |
| Core Tideline component recipes (sidebar, KPI strip, tables, modals, states) | `modules/12-component-patterns.md` |

---

## Unified Zero-Dependency CLI (`scripts/tideline.mjs`)

From any project root (replace `<TD>` with your path, e.g. `resources/Tideline_UI`):

```bash
node <TD>/scripts/tideline.mjs info
node <TD>/scripts/tideline.mjs tokens [Palette] --mode both --scales --format css|tailwind|json|flutter|scss [--out file]
node <TD>/scripts/tideline.mjs assets list
node <TD>/scripts/tideline.mjs assets search-icons <query> [--pack phosphor|heroicons|tabler]
node <TD>/scripts/tideline.mjs assets install-fonts <bundle|slugs> --to <dir> [--format web|native|both]
node <TD>/scripts/tideline.mjs assets install-icons <pack> --weights regular,fill --icons a,b,c --to <dir>
node <TD>/scripts/tideline.mjs assets notices --fonts <spec> --icons <pack> --to <file>
node <TD>/scripts/tideline.mjs init --product "<Name>" [--palette Tideline] [--fonts tideline-app] [--icons phosphor] --to DESIGN.md
node <TD>/scripts/tideline.mjs preview [Palette] [--fonts tideline-app] [--icons phosphor] [--product "<Name>"] [--out tideline-preview.html]
node <TD>/scripts/tideline.mjs check <src-dir-or-file>
node <TD>/scripts/tideline.mjs shoot <url-or-html> [--schemes light,dark] [--widths 390,1440]
node <TD>/scripts/tideline.mjs keep <old.html> <new.html> [--keep keep.txt]
node <TD>/scripts/tideline.mjs audit <url-or-html> [--out dir]
```

---

## Build Order

1. **Read.** State in one line: *"Reading this as: [product] for [who], used [where/when], so [light / dark / both], [dense / roomy]."*
2. **Intent.** Name what the user came to do; start with the control that does it.
3. **Content first.** Write real, uneven labels, names, and numbers before laying out boxes.
4. **Let data pick the component.** Fixed set -> chip. Column numbers -> right-aligned `tabular-nums`. Time series -> timeline or roll-up chart. Inactive items -> stay in place, greyed.
5. **Layout on edges.** Left-align labels, right-align numbers, lock elements to grid edges separated by space or a single `1px` hairline.
6. **Colour.** If the project has no `DESIGN.md` or explicit palette yet, run the Interactive Selection Protocol in `modules/00-antigravity-workflow.md` (presenting all 26 palettes with context-aware picks, then font & icon recommendations, plus `tideline.mjs preview`). Generate tokens with `tideline.mjs tokens` (default: **Tideline**). Never type colour values by hand. Neutrals cover 75–85% of product UI (60%+ landing); controls stay neutral; errors/destructive actions always use `--danger`.
7. **Hierarchy.** Size -> position -> weight -> colour. Text has three solid levels: `--text`, `--text-2`, `--text-3`.
8. **Disclosure.** Primary action visible with a verb+object label; secondary actions in a menu; rare ones in a popover.
9. **Container.** Inline first -> popover (simple) -> modal + confirm (complex same-page) -> new page (large/permanent) -> bottom sheet (mobile picker).
10. **The invisible layer.** States, feedback within 100ms, focus rings, empty states, 300ms skeletons, errors, and messy/overflow content.
11. **Check & Look.** Run `tideline.mjs check` (fix every `FAIL`; use `tideline-ignore` only for justified project/brand ownership) and `tideline.mjs shoot` (or Antigravity's browser visual inspection at 1440px & 390px, light & dark).
12. **Record.** Write/update `DESIGN.md` with exact palette command, fonts, icons, and any deliberate exceptions.

---

## Done Gate

Answer every applicable slot before finishing:

| Slot | Must Exist |
|---|---|
| Buttons | Default, hover, focus-visible, pressed, disabled (with plain-text reason beside it); neutral chrome |
| Inputs | Persistent label above, visible focus, actionable error below, input preserved after error |
| Feedback | Response where the user is looking within 100ms (in-place state change or toast with undo) |
| Destructive | `--danger` only; undo where possible, else confirm naming the object + verb button |
| Icons | One bundled pack, stroke matched to text weight, accessible name + tooltip on icon-only controls, zero emoji |
| Empty | First-run (one sentence + one creating action) and no-results (quotes query + clear action) |
| Loading / Error | Skeleton shaped like result after ~300ms; plain error with recovery action |
| Messy content | Long strings truncate with full value available; 0 / 1 / 10,000 rows and missing images handled |
| Tables & Charts | Search/filter/sort, right-aligned `tabular-nums`, one inline row action; plain bar/line with axes & hover/focus values |
| Keyboard & Contrast | Full Tab reachability, Esc closes overlays, 4.5:1 text, 3:1 UI/focus/icons, state never by colour alone |
| Touch & Motion | 44px touch targets, 16px mobile inputs; <250ms ease-out feedback; reduced-motion keeps feedback |
| Tokens & Slop | Zero hand-typed hexes outside tokens; `tideline.mjs check` passes with 0 FAILs |

---

## Numbers

| Thing | Value |
|---|---|
| Spacing | Multiples of `4px`: `4–12px` inside a group, `24–40px` between groups; more space above a heading than below |
| Radii | `6px` controls, `10px` panels/modals; nested inner = outer minus gap |
| Button padding | Horizontal ~2× vertical |
| Type scale | 6 steps (`12 / 13 / 14 / 16 / 20 / 24px`); web app `13–14px` body, native `17pt`, marketing `16px+`; floor `11px` |
| Line length / leading | 45–75 chars; body `1.5`, display `1.05–1.2` |
| Targets | `44px` touch; `24px` desktop floor |
| Motion | Press `100–150ms`, transitions `150–250ms`, overlays up to `400ms`, ease-out (no overshoot) |
| Contrast | `4.5:1` body text, `3:1` large text, icons, input borders, focus rings |

## Four Tests Before Calling It Done
- **Squint.** Blur your eyes: one focal point lands first, and it is the right one.
- **Subtract.** Remove an element: if nothing gets worse, leave it out.
- **Swap.** Put a competitor's logo on it: if it still fits, the copy is too generic.
- **Defend.** Point at any value: state why it is that and not a default.

## Credits
Tideline UI integrates and credits **Oxfords** (`https://github.com/arhamhi/oxfords`, Copyright (c) 2026 Arham Hafeez, MIT License) alongside bundled SIL OFL 1.1 fonts and MIT icon packs. See `CREDITS.md` and `THIRD_PARTY_NOTICES.md`.
