# Decisions

Running log of decisions made during the autonomous build. Candidates for
real ADRs if this graduates further.

## D1: Clone the road-rules architecture wholesale

The queensland-road-rules app already solved the hard problems (pure SVG
string renderer testable under Node, practice queue, progress, PWA,
Pages deploy). The domain-neutral spine was copied file-for-file; only
the scene model, renderers, taxonomy and content are new. This traded
novelty for a working, familiar app in one night.

## D2: Four scene layouts instead of road layouts

openWater (encounters, distance rules), channel (buoyage, shipping),
lightsView (a viewer-perspective night panel - the only way lights
questions make sense), and card (pictogram panels so knowledge questions
still get a visual). Card is the escape hatch that keeps "every question
has a scene" true without forcing fake on-water diagrams.

## D3: Current law beats the workbook

The BoatSafe workbook 6th edition predates the December 2024 lifejacket
wear laws, the September 2025 AS 4758 cutoff, and the June 2024 removal
of the level-flotation exemption. docs/rule-corrections.md records the
verified current rules (checked against the in-force TOMSR on
legislation.qld.gov.au) and question content follows it over the
workbook. Questions deliberately use the old rules as distractors.

## D4: Mock test mirrors the real CAT

Research showed the real assessment is ~50 multiple choice, closed book,
pass mark effectively 100 percent with same-day retraining on misses.
The mock test starts with a form picker (open question 1): RMDL draws
50 questions stratified by subject area with pwc-tagged questions
excluded; combined adds a 20-question PWC add-on section, also
stratified, after those 50; PWC only draws 40 from the pwc-tagged
pool, which the bank keeps above 40 so each sitting differs. Each
section gives every subject area the floor or the ceiling of its
exact share of the section's pool, with leftover slots apportioned by
systematic sampling from one random offset so every area gets exactly
its share on average, whatever its place in topic order. No form
draws from the Local waters area, pwc-tagged or not, and its questions
never count toward a section's pool. A form
whose pool falls short of a section shows as unavailable with the
reason rather than dealing a short test. Every form gives no feedback
until the end, then reviews every miss with citations, and states
plainly that the real test requires every answer correct. The result
also shows how long the test took against the real test's 45 minute
limit, with no clock or cut-off during the test.

## D5: Generation pipeline with a hard validation gate

Question batches (agent-authored) enter through
scripts/integrate-generated.ts, which normalizes citations, validates
structure, trial-renders every scene, and drops anything that fails.
The committed bank is therefore always render-clean and cited. Same
pattern as road-rules' pipeline.

## D6: Source PDFs stay out of the repo

The BoatSafe workbook and factsheets are Queensland Government copyright.
They live in source-material/ (gitignored); the repo carries only
paraphrased facts (docs/knowledge-base.md) and questions written in our
own words, each citing official sources by reference and URL.

## D7: Lights views encode the mirror rule

A vessel seen bow-on shows its red (port) light on the viewer's RIGHT.
This is counterintuitive, was initially drawn wrong, and is now
documented in the authoring guide with per-aspect templates so every
generated lights question keeps the geometry honest.

## D8: Me first, public as a side effect

Resolved from open question 6 (planning session, July 2026). The primary
user is Sam preparing for his own licence. The public Pages site and
flag-an-issue links stay because they cost nothing, but outside users get
no commitment: no maintenance obligation, no triage SLA. Maintenance is
driven by the owner's own needs, not a service promise.

## D9: Precache the app shell from the build graph

The service worker registers on page load, after the page, entry
script and stylesheet are already fetched, so caching only what it sees
fetched left a first visit unable to load offline. The build now walks
the main entry's chunk graph (static and dynamic imports plus their
CSS) and writes that list, the page and the public files into sw.js,
which precaches them on install. The demo gallery is not precached.
The cache name is a hash of the list, so every deploy gets a fresh
cache. On activate the worker deletes only caches named with this app's
`qwr-` prefix: GitHub Pages serves queensland-road-rules from the same
xariov.github.io origin, and cache storage is shared per origin, so
deleting every other cache would wipe that app's offline copy.

## D10: Study in small steps before practice

Issue 36 asked for a study component ahead of the questions that is not
just reading long documents. The study path gives every topic one lesson
of three to eight key points, shown one at a time, and ends each lesson
with practice of only that topic's questions, so each small chunk is
read and then recalled straight away; the existing mastery and spaced
repetition take over from there. Key points follow the practical day
page's rules: paraphrased from the knowledge base and rule corrections
(current law wins), each showing its source, checked by a test. The path
order is foundations first rather than the topic list's order: water
limits come before the equipment and lifejacket levels they decide, the
rules of the road before marks and lights, and Local waters last.
Lessons are never locked; the path offers the next unstudied one. Which
lessons are studied is kept under its own storage key, so the progress
format is untouched, and Reset progress clears both. A first visit with
nothing answered or studied opens the path above the first question; a
shared question link skips it.
