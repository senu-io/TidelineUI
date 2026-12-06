# Credits

**Tideline UI** builds directly on **[Oxfords](https://github.com/arhamhi/oxfords)** and stands on the work of the open-source design, typography, and iconography communities below.

## Oxfords UI (Core Craft, Colour Engine & Verification Scripts)
- **Author:** Arham Hafeez (`https://github.com/arhamhi/oxfords`)
- **License:** MIT License (`Copyright (c) 2026 Arham Hafeez`)
- **What Tideline UI integrates from Oxfords:**
  - The OKLCH colour engine (`scripts/palette.mjs`, `scripts/lib/colour.mjs`, `scripts/palettes.json`)
  - The mechanical source checker (`scripts/check.mjs`), Playwright render/contrast checker (`scripts/shoot.mjs`), redesign Keep-list verifier (`scripts/keep.mjs`), and 0–100 slop auditor (`scripts/audit.mjs`)
  - The surface craft references adapted into `modules/04-app-ui.md` through `modules/11-review-and-audit.md`

### Upstream Inspirations Credited by Oxfords
- **Kole Jain**: usability core, build order, colour states, dark mode as its own design (`https://www.youtube.com/@KoleJain`)
- **impeccable** by Paul Bakaus (Apache 2.0): machine-checkable tells, OKLCH role colour model, `DESIGN.md` handoff, scored audit shape
- **taste-skill** by Leonxlnx (MIT): countable pre-flight checks, copy bans, redesign preservation
- **apple-design** by Emil Kowalski (MIT): response-before-animation, interruptible motion, reduced motion
- **Sajid**: even lightness steps, OKLCH over hex, two-layer neutral shadows
- **Charles Liu**: AI design slop indicators integrated into v2.1
- **WCAG 2.2**: contrast and target-size accessibility thresholds

## Bundled Fonts (SIL Open Font License 1.1)
- **Public Sans**: United States Web Design System (USWDS)
- **Schibsted Grotesk**: Schibsted ASA
- **Hanken Grotesk**: Alfredo Marco Pradil (Hanken Design Co.)
- **Albert Sans**: Andreas Rasmussen
- **Familjen Grotesk**: Familjen Grotesk Project Authors
- **Bricolage Grotesque**: Mathieu Triay
- **Source Serif 4**: Adobe Systems Incorporated
- **Literata**: TypeTogether
- **JetBrains Mono**: JetBrains s.r.o.
- **Martian Mono**: Evil Martians
- **Commit Mono**: Eigil Nikolajsen
- **Fragment Mono**: Wei Huang
- Webfont packaging provided via **[Fontsource](https://fontsource.org)** and **[Google Fonts](https://github.com/google/fonts)**.

## Bundled Icon Packs (MIT License)
- **Phosphor Icons** (`@phosphor-icons/core`): Phosphor Icons
- **Heroicons** (`heroicons`): Tailwind Labs, Inc.
- **Tabler Icons** (`@tabler/icons`): Paweł Kuna & Tabler Icons contributors
