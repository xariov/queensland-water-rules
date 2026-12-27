# Queensland Water Rules

Practice for the knowledge side of the Queensland recreational marine
driver licence (RMDL) and personal watercraft licence (PWCL): visual
scenario questions with animated give-way encounters, marked channels,
night lights identification and safety equipment cards. Every question
cites the rule it tests, mostly the Transport Operations (Marine Safety)
Regulation 2016, the COLREGS or Maritime Safety Queensland guidance.
Local waters questions also cite the Transport Infrastructure
(Waterways Management) Regulation 2012, the Marine Parks (Moreton Bay)
Zoning Plan 2019 and Gold Coast Waterways Authority notices and pages.

A study path comes before the questions, so the content is learnt in
small steps instead of read as one long document: one short lesson per
topic, in a foundations-first order (licences and water limits before
the equipment those limits decide, the rules of the road before marks
and lights, Local waters last). A lesson shows three to eight key points
one at a time, each with its source reference, then offers practice of
just that topic's questions, which picks up where it left off after a
reload. Reading a lesson to its last point marks it studied, and the
path always offers the next unstudied lesson; nothing is locked. A first
visit shows a one-time disclaimer, and once it is accepted the study
path opens above the first question; a shared question link opens its
question instead, once the disclaimer is accepted.

Sibling project of
[queensland-road-rules](https://github.com/xariov/queensland-road-rules)
and built on the same architecture: no framework, no backend, a pure
SVG renderer, and a practice queue with mastery tracking (a question is
mastered once its last two answers were correct; a wrong answer resets
it). A mastered question drops out of practice, including one mastered
in a mock test. Questions added to the bank join a practice session in
progress straight after the current question. Browse can narrow practice to your mistakes (a mastered question
never counts as one); once none is left, practice carries on over the
whole bank. A Local waters area adds region-specific rules for Moreton Bay
and Brisbane, the Gold Coast and the Sunshine Coast (Moreton Bay water
limit boundaries and the EPIRB line at its northern entrance, the
Gold Coast Seaway water limit, the Moreton Bay, Gold Coast and
Sunshine Coast coastal bars, Brisbane River, Pine, Caboolture, Logan
and Albert rivers, Tingalpa, Cabbage Tree and Bald Hills creeks, Tangalooma
Wrecks, Manly Harbour, Lake Somerset and Sunshine Coast speed limits, Moreton Bay Marine Park go slow areas, the Lake Wivenhoe and Noosa River marine zones, the Tallebudgera Creek
PWC ban, the Gold Coast and Sunshine Coast freestyling and waterskiing
bans, the Marine Stadium ban and Gold Coast 6 knot waters), tagged by
region; practice deals it like
any other area. Includes a mock test mode shaped like the real BoatSafe
assessment, with a form picker: RMDL (50 questions across all subject
areas, no PWC content), PWC only (40 questions from the PWC pool), or
combined RMDL and PWC (those 50 plus a 20-question PWC add-on). No
form ever includes a Local waters question, because the real test
covers statewide rules only.
Every form gives no feedback until the end, then a full review of
anything missed: each miss shows the correct answer, the explanation and
links to the rules it tests. The result also shows how long the test
took against the real test's 45 minute limit, with no clock running
during the test. A test in progress, and its review, survive
a reload or a phone closing the background tab: the test resumes at the
same question, or the result shows again, until you exit the test or go
back to practice. A read-only practical day page lists what
the RMDL and PWCL on-water assessments cover (pre-departure checks,
launching, berthing and mooring, the bowline, the three point turn, the
PWC distance and speed judgements, the figure eight and righting), each
point with its source reference. It ships in the main bundle, so it
works offline on course day; it has no questions or scoring.

**This is an unofficial study aid, not legal advice, and not affiliated
with the Queensland Government, Maritime Safety Queensland, or any
BoatSafe training provider.** Only an accredited BoatSafe provider can
assess you for a licence. Rules change: the in-force legislation and MSQ
guidance always take precedence. Content was verified against the
in-force regulation in July 2026; `docs/rule-corrections.md` records
where current law differs from older workbook material (notably the
lifejacket wear laws that commenced 1 December 2024).

## Development

```
npm install
npm run dev      # the app
npm test         # vitest: renderer, engine, bank validation and app flows
npm run build    # type check + static bundle in dist/
```

Tests run under Node by default. App-level tests that drive the page
(`src/quiz/app.test.ts`, and `src/quiz/boot.test.ts` for the disclaimer
gate) opt into a happy-dom browser environment with a
`// @vitest-environment happy-dom` comment at the top of the file.

`demo.html` renders the scene gallery for eyeballing the renderer.

App icons: `public/icon.svg` is the source artwork. The PNG icons phones
need to install the app (`icon-192.png` and `icon-512.png` in the
manifest, and the full bleed `apple-touch-icon.png` for iOS) are
rendered from it and committed; after changing the SVG, re-render them
with `node scripts/render-icons.ts`.

Offline support: at build time a small Vite plugin
(`src/offline/precache.ts`) writes the app shell's file list into
`dist/sw.js`, whose service worker caches all of it on the first visit
so the app then loads with no connection, under a cache name that
changes with each deploy so older caches are deleted. Pages are fetched
network-first, and only a successful response updates the cached copy,
so an error page from the host never replaces the page used offline.

## Content pipeline

Questions live in `src/quiz/bank/`: hand-authored exemplars and Local
waters questions (`localWaters.ts`) plus generated batches. New batches are validated and trial-rendered by
`node scripts/integrate-generated.ts <batch.json>`; anything failing
structural validation or scene rendering, or reusing a question id
already in the bank, is dropped. Each batch becomes a new slice file in
`src/quiz/bank/generated/`; the script refuses to overwrite an existing
slice unless passed `--replace`. See
`docs/authoring-guide.md` for the authoring contract and
`docs/knowledge-base.md` for the digested source facts. Facts current
law has replaced are marked superseded there, and a test checks each
marker names where the current rule lives.

Study lessons live in `src/quiz/studyPath.ts`: key points paraphrased
from `docs/knowledge-base.md` and `docs/rule-corrections.md` (current
law wins), each citing its source. Tests require exactly one lesson per
topic and only sources those two files record.

Sources: the official BoatSafe workbook, RMDL/PWCL competency standards
and MSQ factsheets (not distributed in this repo), the in-force
Transport Operations (Marine Safety) Regulation 2016 on
legislation.qld.gov.au, and msq.qld.gov.au guidance pages. Local waters
content also draws on the in-force Transport Infrastructure (Waterways
Management) Regulation 2012 and Marine Parks (Moreton Bay) Zoning Plan
2019 on legislation.qld.gov.au, and Gold Coast Waterways Authority
notices and pages on gcwa.qld.gov.au.

## Scripts

Maintenance scripts in `scripts/`, run with Node from the repository root:

- `node scripts/integrate-generated.ts [--check] [--replace] <batch.json> [...more]`:
  adds question batches to the bank as described above, and regenerates
  `src/quiz/bank/generated/index.ts`; `--check` reports what would be
  dropped without writing anything.
- `scripts/integrate.ts`: the library `integrate-generated.ts` uses
  (citation shorthand, normalizing and validating a question with a trial
  render, id collisions, the slice index source); not run directly, and
  tested by `scripts/integrate.test.ts`.
- `node scripts/check-bank.ts`: validates the whole bank and prints its
  structural errors, ignoring the minimum of two questions per topic;
  exits non-zero if there are any.
- `node scripts/audit-scene-text.ts`: prints every question whose scene
  shows text or an identifying hint (each card's icon, label and badge, a
  lights view silhouette, distance ring labels) beside its question and
  correct answer, for checking by eye that no scene gives the answer
  away. Read only.
- `node scripts/apply-scene-patches.ts <patches.json> [...more]`: applies
  JSON patch files of scene text fixes (card label, badge or icon, lights
  view silhouette, distance ring labels; the format is in its header
  comment) to the question files in `src/quiz/bank/generated/`. It edits
  those slice files directly with no validation, so run `npm test` after
  it. Ids it cannot find there, such as hand-authored questions, are
  listed for fixing by hand, and so are ids whose patch changed nothing
  because none of its fields fits the question's scene layout (or no
  distance ring matched).
- `scripts/scenePatches.ts`: the library `apply-scene-patches.ts` uses
  (applying one patch to a question's scene layout, and the patch
  types); not run directly, and tested by `scripts/scenePatches.test.ts`.
- `node scripts/render-static.ts [--sample N]`: validates every demo
  gallery scene and every bank scene and renders each to its own page at
  `screenshots/<scene id>.html` (gitignored), without a browser;
  `--sample N` renders about N scenes spread across the list. Exits
  non-zero if any scene fails validation.
- `node scripts/render-icons.ts`: re-renders the PNG app icons in
  `public/` from `public/icon.svg` (see Development).

A test (`scripts/readme.test.ts`) fails if a script in `scripts/` is
missing from this list.

## Deploying

Pushes to `main` run tests, build, and deploy to GitHub Pages via
`.github/workflows/deploy.yml`.
