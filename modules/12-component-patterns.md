# Component Patterns (Framework-Agnostic)

Concrete structural specifications for Tideline UI's eight core primitives. Implement them with the native elements of your stack (HTML/CSS, React, Tailwind, Vue, Flutter, SwiftUI, Jetpack Compose) using tokens from `scripts/tideline.mjs tokens`.

## 1. Neutral Sidebar Spine and Navigation

- **Geometry:** `220px` fixed width on desktop (`>= 1024px`); neutral raised surface (`--surface`) separated from main content by one `1px` right hairline (`--line`).
- **Top header:** Brand mark (`24px` height) beside the product wordmark; optional quiet role badge if access control applies.
- **Navigation items:** Aim for 4 to 6 primary destinations named for what they hold, grouped with space (`24px` between primary and utility/account groups), rare settings items last.
- **Active state:** Full-row neutral fill (`--selected`) with semi-bold text (`--text`) and filled icon variant (`fill` in Phosphor, `24-solid` in Heroicons, `filled` in Tabler). Never draw a coloured vertical bar down the left edge.
- **Mobile (`< 640px`):** Collapse into a bottom navigation bar with `44px` minimum tap targets and visible labels under icons.

## 2. Ruled KPI Figures Strip

- **Structure:** One horizontal ruled strip (`1px` top and bottom `--line`, divided by vertical `1px` hairlines) holding at most 4 key figures. Never build 4 separate icon-and-number cards.
- **Anatomy per cell:** Short plain label (`12px`, `--text-2`, sentence case) above a right- or left-aligned figure (`24px`, semi-bold, `tabular-nums`, `--text`) and one concrete comparison subtitle (`+14 vs last 7 days`, `3 below reorder point`).
- **Flooded anchor option:** At most one summary block or primary chart container on the screen may use `--lead` with `--on-lead` text; never colour every KPI cell.

## 3. Buttons and Controls

- **Neutral chrome:** Primary buttons use `--action` with `--on-action` text (`--action-hover`, `--action-pressed`). Secondary buttons use `--control` with `--text` and a `1px` `--line-strong` border. Ghost/tertiary controls use transparent fill with `--control-hover`.
- **Dimensions:** Horizontal padding roughly twice vertical (`14px` horizontal, `6-8px` vertical); `34-36px` height on desktop, `44px` minimum on touch. Radius fixed at `6px` (`--radius-control`).
- **Labels:** Verb plus object in sentence case (`Add product`, `Export CSV`, `Revoke key`). Never use `Submit` or `Get started`.
- **Complete states:** Default, hover, `:focus-visible` (`3:1` ring in `--focus`), pressed, loading (spinner only when the user waits, button width preserved), and disabled (`--action-disabled` / `--on-action-disabled` with a plain-text reason beside or below the control).

## 4. Forms and Inputs

- **Label:** Persistent visible `<label>` above every field in sentence case (`4px` gap to input). Placeholders hold realistic examples only (`e.g. HV-204-BRG`), never the label.
- **Input chrome:** `1px` border at `>= 3:1` contrast (`--line-strong`), `6px` radius, `14px` text on desktop, `16px` minimum on mobile so iOS does not zoom.
- **Validation:** Validate on blur and on submit. Never flash red errors while the user is typing their first value, and never clear the input after an error.
- **Error placement:** Specific, actionable recovery text sits directly below the field in `--danger-ink` paired with an error icon (`Enter a quantity of at least 1`).

## 5. Tabular Data Tables

- **Alignment:** Text columns left-aligned; numeric, currency, delta, and timestamp columns right-aligned with `font-variant-numeric: tabular-nums`.
- **Separation:** Single `1px` bottom hairline (`--line`) per row (`36-40px` comfortable height, `30px` compact mode). Never combine row borders, alternating fills, and card shadows.
- **Toolbar:** Search, filter, and sort controls live in one top toolbar. Selecting row checkboxes reveals bulk actions (`Export selected`, `Delete selected`) inside the existing toolbar rather than spawning floating bars.
- **Row actions:** One primary inline action per row; secondary actions live in a keyboard-accessible menu (`...`) or reveal on hover with a visible touch equivalent.
- **Overflow:** Truncate long values with full text available on hover/focus; test 0, 1, and 10,000 rows.

## 6. Status Chips and Semantic Marks

- **Quiet default:** Normal or healthy states (`Active`, `Healthy`, `Paid`) use plain text or a quiet neutral outline (`--line`, `--text-2`). Do not put a tinted pill on every row.
- **Action-needed states:** Reserve `--warning-ink`, `--danger-ink`, `--success-ink`, and `--info-ink` (paired with an icon and a plain word, never colour alone) for items that require operator attention.

## 7. Modals, Popovers, and Destructive Confirmations

- **Container ladder:** Inline edit first -> popover for simple non-blocking picks -> modal (`10px` radius, `--shadow-2`, `--overlay` backdrop) for complex same-page tasks -> new page with a clear back link for large or permanent workflows -> bottom sheet on mobile.
- **Keyboard behaviour:** Trap focus inside open modals, close on `Esc`, and return focus to the trigger control on close.
- **Destructive confirmation:** Prefer undo where possible. Otherwise show a confirmation naming the exact object (`Revoke API key "Warehouse Scanner 01"`) with a `--danger` confirm button labelled with the action (`Revoke key`), never `OK` or `Yes`.

## 8. Empty, Loading Skeleton, and Error States

- **First-run empty:** One plain sentence stating what belongs here plus the single primary button that creates the first item.
- **No search/filter results:** Quote the exact query (`No items matching "ZX-999"`) and offer a `Clear filters` button.
- **Loading:** Wait ~300ms before showing a skeleton shaped like the incoming table or list (never a lone spinner on a blank page).
- **Failure:** State plainly what failed and provide an immediate recovery control (`Retry`, `Reload`, or `Sign in again`).
