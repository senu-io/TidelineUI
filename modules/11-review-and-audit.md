# Review & Audit (Tideline UI + Antigravity)

> **Antigravity Visual Inspection:** When `scripts/tideline.mjs shoot` saves PNGs, inspect every screenshot directly with `read_file`. If Playwright is not installed (`exit 3`), open the running dev server or local HTML in Antigravity's built-in `browser` subagent at `1440px` and `390px` (light & dark) to inspect visually.

---

# Reviewing a screen

Review in two separate passes so the tool's output does not steer your eye.

For a score and a marked-up report of how generated a live page looks, use `audit.md` instead.
This file is the fuller review: tasks, wayfinding, states and severity.

## Fresh eyes

The builder is the worst reviewer of a build: they see what they meant, not what is there.
When you can start a subagent, give the look pass to a fresh one. Give it only:

- the screenshots
- the brief
- this file

Keep your reasoning out of it. It reports findings; you fix them. When you cannot start a
subagent, do the look pass before reading any checker output, and look at the screenshots
rather than the code.

## Pass 1: look

Render the screen with `node scripts/tideline.mjs shoot <page>`. That gives 390 and 1440 wide, light
and dark, with animations off so nothing is caught half-revealed. Open every image. Then
answer:

1. **Squint.** What lands first? Is it the right thing?
2. **Hunt.** Pick the three questions a user most likely arrives with. How long does each
   take to answer?
3. **Wayfinding.** Where am I, where can I go, what is here, how do I leave?
4. **Edges.** Does everything line up on a small number of edges? Count the distinct left
   edges. More than four or five is mess.
5. **Emphasis.** Is anything important because of its surroundings, or is everything shouting
   at the same volume?
6. **Colour.** Answer each:
   - Is most of the screen neutral?
   - Does each palette colour do one job?
   - Are the controls neutral?
   - Is destructive red, and the brand nowhere near it?
   - In dark mode, does it look designed (layers lighter as they rise, colour calmer), or
     inverted?
7. **Subtract.** Remove each decorative element in your head. Did anything get worse?
8. **Swap.** Would this pass for a competitor's product with the logo changed?
9. **Defend.** Pick five values at random (a size, a gap, a colour). Can you say why each is
   that and not the default?

## Pass 2: measure

```bash
node scripts/tideline.mjs check path/to/source
node scripts/tideline.mjs shoot path/to/page.html
```

`scripts/tideline.mjs check` reads the source for mechanical tells. `scripts/tideline.mjs shoot` measures the rendered page:

- text contrast, including text over images and gradients
- clipped and overlapping text, and sideways scroll
- focus on every stop, target size, controls with no name
- content still hidden by a script
- the neutral share and the hue families on screen

Neither can see these, so check them by hand:

- Cards inside cards.
- Controls that do nothing.
- The same figures in more than one place.
- A control that makes no sense for the object it sits on.
- Each line of the Done gate in `SKILL.md`.

Tab through the whole screen once. Focus should always be visible and should never get stuck.

## Who struggles here

Read the screen as each of these people. One paragraph each is enough.

| Person | They are failed by |
|---|---|
| First-timer | icons with no labels, jargon, no obvious first step |
| Power user | no keyboard path, no bulk action, no density |
| Keyboard and screen-reader user | missing focus, unnamed buttons, hover-only content |
| Stress tester | long names, empty lists, 10,000 rows, a failed request |
| Distracted phone user | small targets, lost progress, anything that needs two hands |

## Cognitive load

Count the failures. Two or three is worth fixing. Four or more needs a rethink.

- More than four choices at a single decision point.
- More than one primary action on a screen.
- Something the user must remember from a previous screen.
- Two words for one thing.
- A step with no visible progress.
- An error that does not say what to do.
- Information shown before it is needed.
- A control far from the thing it changes.

## Severity

| Level | Meaning | Test |
|---|---|---|
| P0 | A task cannot be completed, or data is lost | Does it block the user? |
| P1 | A task is confusing or error-prone | Would a user contact support? |
| P2 | A missing state or an inconsistency | Would a user notice and hesitate? |
| P3 | Polish | Would only a designer notice? |

Every FAIL from `scripts/tideline.mjs shoot` is at least P2. A contrast or focus failure on the main task is
P1.

Fix in that order: broken tasks, then missing states, then flow and responsive problems,
then visual polish.

## Reporting

One line per finding:

```
P1  Orders table  no way to find an order  -> add search above the table  -> users arrive hunting for one order
```

End with what you could not verify: real device feel, fonts on other systems, a screen
reader, real data volumes. When `scripts/tideline.mjs shoot` could not run, contrast and layout are on that
list. Do not claim what you did not check.

## When fixing

- Change only what the finding names.
- Keep existing copy, names, navigation labels and identity unless the finding is about them.
- The review is done when all of these hold:
  - both checkers show no FAIL
  - every WARN is fixed or has a reason
  - no P0 or P1 is open
  - one confirming look at fresh screenshots shows nothing new

  Then stop. Polishing has no natural end.


---

# Auditing a page for AI slop

For "audit my site", "how AI does this look", "score this page", "what makes this look
generated". The answer is a score out of 100, a bar for each of five areas, and a report with the
page's own screenshots, every tell boxed and numbered, ranked by what it costs. The audit
reports; it does not change the page. Fixing is the Fix command, one finding at a time.

`review.md` is the full design review (tasks, wayfinding, states, severity). The audit is
narrower: how much of the page reads as machine-made, and what to change first.

## 1. Measure

```bash
node scripts/tideline.mjs audit <url or file.html> --out oxfords-audit
```

It opens the page in Chromium at 1440 and 390 wide, and:

- runs the render check from `scripts/tideline.mjs shoot` for contrast, clipping, overlap, focus, targets and names
- reads the rendered page for the tells in `modules/09-slop-floor.md`: fonts as rendered, monospace and
  italic share, ALL CAPS lines, eyebrows, full stops on titles, code breadcrumbs, pills, divider
  lines, bordered and nested boxes, gradient backgrounds, side rails, fake window chrome, crowds
  of tiny labels, subtitles that repeat their heading
- runs `scripts/tideline.mjs check` over the page's copy and stylesheets for the copy bans and the page colour

It writes `oxfords-audit.html` (the report, one self-contained file), `oxfords-audit.json`
and the screenshots. `--quick` skips the render check; Finish then goes unmeasured, so say so.
Exit code 3 means no browser: say plainly that nothing was rendered, and stop. A score
from reading code alone is not an audit.

Everything is measured on one page in its first state. Other pages, menus, modals and anything
behind a login are not seen. Audit each page that matters separately.

## 2. Look

The script cannot see everything. Open the two screenshots it saved (`desktop.jpg`,
`phone.jpg`), or better, give them to a fresh subagent with this file and nothing else, as
`review.md` describes. Look for what only eyes catch:

| Rule | Look for |
|---|---|
| `over-detailed-ui` | Mock dashboards, floating cards, badges and charts nobody can read; detail that is texture, not information |
| `verbose-copy` | Paragraphs that say the heading again, three sentences where one works, every section with heading, subheading and paragraph saying the same thing |
| `bordered-boxes` | A card around every block, when the script's count does not show it |
| any other | Write it with `cat` (type, colour, layout, copy, finish), `title`, `fix` and `why` |

Also judge each measured tell: is it something the brand owns? A purple gradient that has been
the company's colour for ten years is a choice, not slop. Mark it kept, with the reason.

Write the notes as a JSON array:

```json
[
  { "rule": "verbose-copy", "text": "Hero: 74 words before the first button" },
  { "cat": "layout", "title": "A logo wall of companies that are not customers", "fix": "Show real customers or nothing", "why": "Fake proof is the first thing a buyer doubts", "level": "fail" },
  { "rule": "purple-gradient", "keep": "the brand colour since 2014" }
]
```

`level` is `warn` unless the note says `fail`. Add a note only for what you can point at on the
screenshot. Then rebuild the report without rendering again:

```bash
node scripts/tideline.mjs audit --from oxfords-audit/oxfords-audit.json --notes notes.json
```

## 3. Show

Give the person the report, not a wall of text:

- In Google Antigravity, inspect the saved `oxfords-audit.html` report and boxed screenshots via `read_file` or open the report in the built-in browser subagent, and link the local file path directly in your reply.
  its own checks), or open it in the browser pane.
- Elsewhere, open the file in a browser, or tell the person its path.

Then, in chat, three lines at most: the score and band, the three tells that cost the most,
and what was not checked. Do not repeat the report.

## How the score works

Each area (Type, Colour, Layout, Copy, Finish) starts at 20. A tell marked Must fix costs 7,
one marked Worth fixing costs 4, and each extra place it shows up costs 1 more, up to 3. An
area never goes below 0. Kept tells cost nothing and are listed as kept.

| Score | Band |
|---|---|
| 90-100 | Reads as designed |
| 75-89 | A few tells |
| 55-74 | Generated in places |
| 35-54 | Reads as generated |
| 0-34 | Template |

A high score means the page avoids the known tells and the measured failures. It does not mean
the page is good. Read it with the look pass, and say both.

## After the audit

When the person wants it fixed, switch to Fix: change only what a finding names, most costly
first, keep their copy and identity, then run the audit again and report the new score
against the old one.

