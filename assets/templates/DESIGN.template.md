# {{PRODUCT}}: Design System (`DESIGN.md`)

- **Design System:** Tideline UI (integrating Oxfords craft & verification engine)
- **Target Stack:** {{STACK}}
- **Palette:** **{{PALETTE_NAME}}** (`lead {{PALETTE_LEAD}}`, `support {{PALETTE_SUPPORT}}`, `pop {{PALETTE_POP}}`: *{{PALETTE_CHARACTER}}*)
- **Mode & Ground:** `{{MODE}}` on `{{GROUND}}`
- **Token Regeneration Command:**
  ```bash
  {{TOKEN_CMD}}
  ```

## Typography
- **Selected Font Pairing:** {{FONT_SPEC}}
- **Scale:** 6 steps (`12px`, `13px`, `14px`, `16px`, `20px`, `24px`); body `13–14px` for web apps, `16px+` for marketing, `17pt` for native mobile. Nothing under `11px`.
- **Figures:** Always apply `tabular-nums` on numbers in tables, KPIs, prices, SKUs, and timestamps.

## Iconography
- **Selected Icon Pack:** {{ICON_PACK}}
- **Weight Matching:** {{ICON_WEIGHTS}}
- **Rule:** One family across the product; icon height matches adjacent text line-height; no emoji in UI chrome.

## Spacing, Radii & Motion
- **Spacing:** Multiples of `4px` (`4–12px` inside a group, `24–40px` between groups; more space above headings than below).
- **Radii:** `6px` for controls (buttons, inputs), `10px` for panels/modals; nested inner radius = outer minus gap.
- **Motion:** Press `100–150ms`, UI transitions `150–250ms`, overlays up to `400ms`, ease-out with no overshoot; preserve feedback under `prefers-reduced-motion`.

## Quality Gates (Before Shipping)
1. Source check: `node resources/Tideline_UI/scripts/tideline.mjs check <src-dir>` (0 FAILs).
2. Visual render check: `node resources/Tideline_UI/scripts/tideline.mjs shoot <url-or-html>` (or inspect desktop + mobile light/dark screenshots).
3. Complete the Tideline Done Gate in `resources/Tideline_UI/SKILL.md`.

## Deliberate Exceptions
- *(None yet: record any deliberate `tideline-ignore` exception and its one-line reason here.)*
