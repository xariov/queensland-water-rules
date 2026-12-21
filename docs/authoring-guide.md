# Question authoring guide

How to write question batches for the generation pipeline
(`scripts/integrate-generated.ts`). Every question is validated and its
scene trial-rendered; anything that fails is dropped, so follow this file
exactly.

## Sources of truth

1. `docs/rule-corrections.md` - current law. ALWAYS wins.
2. `docs/knowledge-base.md` - the digested BoatSafe corpus, organized by topic.
   A fact marked **[superseded: ...]** must never be taught as current; teach
   the rule its marker names instead. A bank test fails on a correct option,
   study path key point, practical day item or topic summary that teaches a
   replaced lifejacket rule as current: old PFD types or standards (PFD Type
   1, 2 or 3; AS 1512, AS 1499 or AS 2260) without saying they no longer
   count, a level flotation statement or grab rails or lines excusing a boat
   from carrying lifejackets, or the children's or bar crossing wear rule
   limited to open boats under 4.8 m. Explanations and wrong options may
   still name the old rules to warn against them.
3. Exemplars in `src/quiz/bank/exemplars.ts` - the style to match.

## Indexed amounts are never the tested fact

Licence fees, fines and penalty units index every 1 July, so any dollar
amount in the bank silently goes stale within a year. Never make an
indexed amount the tested fact, a distractor discriminator, or part of
an explanation. Test the durable structure instead: who can be fined,
what the obligation is, who it binds. "You can be fined on the spot" is
fine; "fines start at $333" is not. One check
(`statesIndexedAmount` in `src/quiz/indexedAmount.ts`) finds any dollar
amount or penalty units, and tests fail when it finds one in a
question's stem, options, explanation or scene, a study path key point,
or a practical day section heading, group heading or item.

## Batch file shape

```json
{
  "slice": "overtaking",
  "questions": [
    {
      "id": "overtaking-any-vessel",
      "topicId": "give-way-power",
      "question": "You are overtaking a slower vessel. Who must keep clear?",
      "options": [
        "You must keep clear until you are finally past and clear.",
        "The slower vessel must speed up or move aside.",
        "Whichever vessel is smaller must keep clear.",
        "The overtaken vessel must stop."
      ],
      "explanation": "Any vessel overtaking another keeps out of the way until finally past and clear, and this overrides every other give-way rule, even sail versus power.",
      "citations": [
        { "colregs": ["13", "overtaking"] }
      ],
      "scene": { }
    }
  ]
}
```

Rules:
- The CORRECT answer is always FIRST in `options` (the app shuffles display order). Do not set `correctIndex`.
- 3 or 4 options, all different. The script drops any question that does not have 3 or 4 options, or that repeats an option (ignoring case and surrounding spaces). Every option ends with `.`, `?` or `!`. Options must not start with a bare vessel label like "Vessel A - ...".
- Distractors must be plausible: common misconceptions, the number from a neighbouring rule (30 m vs 60 m, 6 kn vs 10 kn), the old pre-2024 rule.
- `id`: `<slice>-<kebab-slug>`, unique across the whole bank (exemplars, Local waters and every generated slice). The script drops any question whose id is already taken; see "Integrating your batch".
- `question`: one clear scenario or fact question, second person where natural.
- `explanation`: 1 to 3 sentences that teach the why, not just restate the answer. Mention traps where useful. The script drops any question whose explanation has more than 3 sentences. A sentence ends at `.`, `?` or `!` followed by a space and a capital letter or a digit; the full stop in `No.`, `e.g.`, `i.e.` or `vs.` and the point in a decimal such as `0.5` do not end one.
- Citation shorthands: `{"tomsr": ["81", "title"]}`, `{"colregs": ["15", "title"]}`, `{"msq": "lifejackets|speedLimits|pwc|safetyEquipment|buoyage|waterLimits"}`, or a full `{"reference": "...", "url": "https://..."}`.
- A full citation's `url` must link to the cited Act, section or page itself (for an Act, its in-force page on legislation.qld.gov.au, such as `https://www.legislation.qld.gov.au/view/whole/html/inforce/current/act-1994-014`), never a site's home page. The script drops any question with a citation URL whose path is empty or `/`.
- When a full citation's `reference` names a section or schedule of a Queensland Act or regulation, its `url` links to that section or schedule: the in-force page plus `#sec.<number>` or `#sch.<number>`, such as `https://www.legislation.qld.gov.au/view/whole/html/inforce/current/act-1994-014#sec.125` or `https://www.legislation.qld.gov.au/view/whole/html/inforce/current/sl-2016-0154#sch.1`. Keep any letter suffix (`#sec.23A`), and where the reference names two sections, link the first. A reference that names no section or schedule keeps the whole in-force page. The `tomsr` shorthand links to its section itself. A bank test fails on a legislation citation that names a section or schedule but links elsewhere.
- House style: never use em dashes or en dashes anywhere; use hyphens. Australian English. Exact numbers from the sources. A bank test fails on an em or en dash in a question's stem, options, explanation, citation references, scene title, card label or badge, or distance ring labels.

## Scenes

Every question needs a `scene` (omit its `id`; the pipeline sets it).
Four layouts exist. WHEN IN DOUBT USE A CARD - a wrong coordinate fails
the whole question.

### Card (safest; knowledge questions)

```json
{
  "title": "Lifejacket wear rules at night",
  "layout": { "kind": "card", "icon": "lifejacket", "label": "Open boat under 4.8 m at night", "badge": "4.8 m" },
  "vessels": []
}
```

Icons: lifejacket, epirb, flare, vSheet, fireExtinguisher, anchor, radio,
fuel, firstAid, torch, chart, divingFlag, skiFlag, checklist, weather,
bar, licence, registration, alcohol, pwc, killSwitch, lifebuoy, mayday,
signalMirror. `label` max 44 chars; `badge` max 5 chars. Both optional.
The validator rejects a longer label or badge, as a badge over 5
characters spills out of its small circle.

NO GIVEAWAYS: nothing visible in the scene may reveal facts that appear
only in the answer. Labels and badges may restate facts the QUESTION
already gives, or name the topic neutrally ("After a capsize", "Marine
radio") - never the tested fact ("Stay with the boat", badge "CH 16" on
a which-channel question). The same applies to distance ring labels (a
ring labelled "30 m" is fine when the question says "within 30 metres"
and asks the speed; wrong when the question asks the distance), to
lightsView silhouettes on identify-the-vessel questions (use "none"),
and to icons whose art contains answer text (the mayday icon spells
MAYDAY - use the radio icon when asking which call to make). A bank
test fails on any number in a card's label or badge, or a distance
ring's label, that the correct option states but neither the question
nor any wrong option does (whole numbers, decimals included, so "5"
never matches "50"). Silhouettes, icon art and worded facts are not
checked, so review those yourself.

### Open water (encounters, distance rules, anchoring)

Coordinates: x east, y south, origin at frame center. Headings compass
degrees, 0 = north, 90 = east, range [0, 360). Keep all positions within
plus or minus (width/2, height/2). Width and height 30 to 400 (typical 110
to 170). Vessels are ~6 m long; keep encounters 40 to 80 m apart.

```json
{
  "title": "Crossing: B approaches from A's starboard side",
  "layout": { "kind": "openWater", "width": 130, "height": 110 },
  "vessels": [
    { "id": "A", "x": -32, "y": 8, "heading": 90, "movement": { "kind": "asternOf", "vessel": "B" } },
    { "id": "B", "x": 18, "y": 38, "heading": 0, "movement": { "kind": "straight", "distance": 55 } }
  ]
}
```

- Vessel ids: single capital letters.
- `vesselKind`: powerboat (default) | sailboat | pwc | ship | fishingVessel | paddlecraft.
- Sailboat: add `"sails": "up"` (sailing) or `"down"` (motoring). Only sailboats.
- `"trawling": true` only on fishingVessel. `"towing": "skier"|"tube"` only on powerboat or pwc (or a vessel with no `vesselKind`, which is a powerboat); the validator rejects `towing` on any other kind.
- `"anchored": true` or `"moored": true` never combine with `movement`.
- Movements: `{"kind":"straight","distance":40}` | `{"kind":"turnTo","heading":45}` | `{"kind":"asternOf","vessel":"B"}` (the give-way maneuver). A test fails on an `asternOf` path that crosses the other vessel's track line (through its starting position along its heading) ahead of its stern; move the give-way vessel or adjust a heading until it clearly passes behind.
- `"holding": true` shows the intent arrow without moving (use with `"animate": false` on the scene for static questions).
- Night scenes: `"night": true` on the scene; vessels then show navigation lights automatically. A night scene can show powerboats and PWC that are not towing, sailboats, paddlecraft (a single white light, like a rowed boat's torch), and anchored or moored boats of those kinds. A night scene with a fishing vessel, a ship or a towing vessel is rejected, as the top-down view cannot draw their extra lights; ask about those vessels' lights with a lights view scene (below).
- Shores: `"shores": [{"side":"south","depth":26,"kind":"beach"}]` (kind: beach|rocks|built). Jetty/boatRamp features require a shore on their side.
- Features: marks `{"kind":"mark","id":"m1","markType":"lateralPort","x":-20,"y":0}` (markTypes: lateralPort, lateralStarboard, cardinalNorth/East/South/West, isolatedDanger, safeWater, special; add `"structure":"pile"` on laterals only); `{"kind":"shallows","id":"s","x":0,"y":0,"radius":15}`; `{"kind":"swimArea","id":"sa","x":-48,"y":36,"width":42,"height":22}`; `{"kind":"jetty","id":"j","side":"south","at":40,"length":22}`; `{"kind":"boatRamp","id":"r","side":"south","at":70}`; distance rings `{"kind":"distanceRing","id":"ring","around":"A","radius":30,"label":"30 m"}` (`around` = vessel id, feature id, or `{"x":..,"y":..}`).
- Swimmers: `"swimmers": [{"x":22,"y":18}]` on the scene.

### Channel (buoyage, keep starboard, shipping)

South-to-north fairway. `upstream` says which way "returning from
seaward" points. Vessels within about plus or minus channelWidth/2 in x.

```json
{
  "title": "Travelling up a marked channel",
  "layout": {
    "kind": "channel", "length": 150, "channelWidth": 40, "upstream": "north",
    "features": [
      { "kind": "mark", "id": "p1", "markType": "lateralPort", "x": -20, "y": 48 },
      { "kind": "mark", "id": "s1", "markType": "lateralStarboard", "x": 20, "y": 48 }
    ]
  },
  "vessels": [ { "id": "A", "x": 11, "y": 30, "heading": 0, "movement": { "kind": "straight", "distance": 62 } } ]
}
```

Length 40-400, channelWidth 10-120. Put lateral marks ON the channel
edges (x = plus or minus channelWidth/2), 2 or 3 pairs down the length.

### Lights view (night identification questions)

What the skipper sees ahead. Panel is 100 wide by 60 tall, horizon at
y = 38; put lights between y 18 and 34, centered near x 50. Vessels array
MUST be empty.

```json
{
  "title": "Masthead light over both sidelights, dead ahead",
  "layout": {
    "kind": "lightsView",
    "silhouette": "powerboat",
    "lights": [
      { "color": "white", "x": 50, "y": 22, "size": "small" },
      { "color": "green", "x": 44, "y": 31 },
      { "color": "red", "x": 56, "y": 31 }
    ]
  },
  "vessels": []
}
```

Colors: red, green, white, yellow. Silhouette: powerboat | sailboat |
ship | none.

Light geometry cheat sheet (you are the viewer, the other vessel is
ahead). Mirror effect: a vessel bow-on to you shows its port (red) light
on YOUR RIGHT and its starboard (green) light on YOUR LEFT. The scene
validator enforces this: a red and a green light within 1 unit of the
same y are read as a pair of sidelights, and the scene is rejected unless
the green one has the smaller x.
- Head-on power vessel: green at x 44, red at x 56, white masthead above
  center (add a second, higher white light for a large vessel).
- Crossing from your left to your right: GREEN only (you see its
  starboard side). It must give way to you.
- Crossing from your right to your left: RED only (you see its port
  side). You must give way.
- Sailing vessel: sidelights but NO masthead light.
- Stern view (you are overtaking): a single white light, low.
- Anchored under 50 m: a single all-round white light.
- Trawling: green over white above the sidelights; fishing (not
  trawling): red over white.
- Restricted in ability to manoeuvre, such as a night diving boat: red,
  white, red all-round lights in a vertical line.

## Integrating your batch

1. Author the batch under a NEW slice name, one that no file in
   `src/quiz/bank/generated/` already uses. A slice name is 2 to 16
   lowercase letters, digits and hyphens, starting with a letter. The
   script refuses a batch whose slice file already exists: it exits
   non-zero and writes nothing.
2. Check it, from the project root:

   ```
   node scripts/integrate-generated.ts --check /path/to/your-batch.json
   ```

   Fix the batch and rerun until it reports 0 dropped and 0 refused.
   --check writes nothing, so it is safe to run while other sessions do
   the same.
3. Integrate it by running once without --check:

   ```
   node scripts/integrate-generated.ts /path/to/your-batch.json
   ```

   This writes `src/quiz/bank/generated/<slice>.json` and regenerates
   `src/quiz/bank/generated/index.ts`.
4. Run `npm test`, then commit the new slice file and the regenerated
   index. Do not commit the raw batch.

`--replace` overwrites an existing slice file with the batch's accepted
questions, and every question in that file the batch does not carry is
lost. Use it only for a slice whose raw batch you hold. The raw batches
behind the committed slices are not in the repository, so to add to one
of those topics, author a new slice instead.

Question ids must be unique across the whole bank. The script drops any
question whose id is already in the bank (other than in the slice being
replaced) or appears earlier in the batch, and counts it as dropped.

## Study lessons

The study path (`src/quiz/studyPath.ts`) has one lesson per topic, so a
new topic needs a lesson in the same change; a test fails otherwise.
Place it in the path where its foundations are already taught. Key
points follow the same sources of truth as questions: one short fact
each (200 characters at most), in our own words, with the source
reference the knowledge base or rule corrections give for it, and no
indexed amounts.

A topic's own source references (`sourceRefs` in `src/quiz/topics.ts`)
come from the same place. Name each BoatSafe workbook section the
knowledge base cites for the topic's facts, as `BoatSafe workbook s3.1`
or a range such as `BoatSafe workbook s5.3 to s5.8`, never a bare
chapter or the workbook alone; a test fails otherwise. TOMSR schedules
follow the knowledge base too: water limits come from Schedules 7, 8
and 9, written `TOMSR Sch 7`, `TOMSR Sch 8` and `TOMSR Sch 9`.
