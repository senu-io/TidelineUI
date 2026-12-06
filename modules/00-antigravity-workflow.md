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

## 2. Project Bootstrap Sequence
When starting UI work on a new project, run Tideline's zero-dependency CLI from the workspace root (replace `<TD>` with the actual path, e.g. `resources/Tideline_UI`):

```bash
# 1. Inspect available palettes, font bundles, and icon packs
node <TD>/scripts/tideline.mjs info

# 2. Generate framework-agnostic colour & scale tokens (defaults to Tideline palette)
node <TD>/scripts/tideline.mjs tokens --mode both --scales --format css --out <project>/src/styles/tideline-tokens.css
# Other formats: --format tailwind | json | flutter | scss
# Optional palette: node <TD>/scripts/tideline.mjs tokens Harbour --mode both --scales
# Client brand:     node <TD>/scripts/tideline.mjs tokens --brand "#1E4D5C" --mode both --scales

# 3. Install only the needed font bundle (copies woff2, ttf, font.css, OFL.txt)
node <TD>/scripts/tideline.mjs assets install-fonts tideline-app --to <project>/public/assets/fonts --format web

# 4. Search & install only the exact icons needed (keeps project repo lean)
node <TD>/scripts/tideline.mjs assets search-icons warehouse --pack phosphor
node <TD>/scripts/tideline.mjs assets install-icons phosphor --weights regular,fill --icons package,house,warning --to <project>/public/assets/icons

# 5. Auto-generate THIRD_PARTY_NOTICES.md for the installed assets + Oxfords credit
node <TD>/scripts/tideline.mjs assets notices --fonts tideline-app --icons phosphor --to <project>/THIRD_PARTY_NOTICES.md

# 6. Scaffold DESIGN.md so every future Antigravity session stays consistent
node <TD>/scripts/tideline.mjs init --product "<Product>" --palette Tideline --mode both --fonts tideline-app --icons phosphor --to <project>/DESIGN.md
```

## 3. Verification Loop (Measured, Not Assumed)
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
