# Queensland Water Rules

Practice app for the knowledge side of the Queensland recreational marine
licences. The language below is the canonical vocabulary for questions,
code, and docs.

## Language

### Licensing domain

**RMDL**:
The Queensland recreational marine driver licence - the boat licence.
_Avoid_: boat licence (in code and docs; fine in question prose)

**PWCL**:
The Queensland personal watercraft licence, held in addition to an RMDL.
_Avoid_: jet ski licence

**CAT**:
The Common Assessment Tool - the real closed-book knowledge test run by
BoatSafe providers, effectively requiring 100 percent.

**BoatSafe**:
The accredited Queensland training and assessment scheme; the only path
to a licence.

### App domain

**Bank**:
The full set of committed questions.

**Topic**:
The smallest content unit a question belongs to (32 exist).

**Area**:
A named grouping of topics (12 exist): 11 mirror the CAT subject areas,
plus **Local waters**.

**Practice**:
The everyday mode: questions dealt from a shuffled pass of the whole
bank, wrong answers requeued sooner.
_Avoid_: quiz, drill

**Pass**:
One complete deal of every question in practice, those last answered
wrong first, then unseen ones, then the rest; a new pass starts when the
queue empties. Questions added to the bank during a pass join it straight
after the current question.

**Study path**:
The ordered run of **Lessons**, one per **Topic**, meant to come before
practice; a first visit opens it. Its order puts foundations first, not
the order of the topic list.
_Avoid_: course, tutorial (the BoatSafe course is the real thing)

**Lesson**:
One **Topic**'s handful of **Key points**, shown one at a time, ending
with practice of just that topic's questions.

**Key point**:
One short fact in a **Lesson**, paraphrased from the knowledge base or
rule corrections, showing its source reference.
_Avoid_: card, slide

**Studied**:
A **Lesson** read through to its last **Key point**. It says nothing
about answering questions; only **Mastered** does. Reset progress clears
both.
_Avoid_: completed, done

**Mock test**:
The fidelity mode mirroring one real CAT form: fixed draw, no feedback
until the end, then a review of every miss.

**Form**:
One of the three real CAT structures a mock test can take: RMDL (50
questions, no PWC content), PWC only (40), or combined (50 + 20 PWC
add-on).
_Avoid_: variant, mode (for these)

**Practical day page**:
The read-only page listing what the RMDL and PWCL on-water practical
assessments cover, each point citing its source. It never asks
questions, scores or stores anything.
_Avoid_: practical test, practical quiz

**Mastered**:
A question whose last two answers were both correct; any wrong answer
resets it.
_Avoid_: learned, known

**Mistake**:
A question the user is still getting wrong: its last answer was wrong,
or it has been missed more often than answered right and is not yet
**Mastered**. A **Mastered** question is never a mistake. "Practice my
mistakes" deals only these.

**Citation**:
The rule reference every question carries - usually a TOMSR section,
COLREGS rule, or MSQ guidance page. **Local waters** questions also cite
the Transport Infrastructure (Waterways Management) Regulation 2012, the
Marine Parks (Moreton Bay) Zoning Plan 2019, and Gold Coast Waterways
Authority notices and pages. Its link opens the cited Act, section or
page itself, never a site's home page.

**Local waters**:
The Area holding region-specific content (water limit boundaries, local
zone rules) for the owner's home waters; real-world safety content the
CAT does not test. It has one Topic and one tag per region: Moreton Bay
and Brisbane, the Gold Coast, and the Sunshine Coast.

## Relationships

- A **Topic** belongs to exactly one **Area**
- Every **Topic** has exactly one **Lesson** on the **Study path**, and
  every **Key point** cites a source
- The practice a **Lesson** ends with deals only that lesson's **Topic**
- Every question in the **Bank** belongs to one **Topic** and carries at
  least one **Citation**
- A **Mock test** draws from the **Bank** according to its **Form**
- The combined **Form** is the RMDL form plus the PWC add-on section
- No **Form** ever draws from **Local waters** - the CAT tests
  statewide rules only

## Example dialogue

> **Dev:** "Should the RMDL **Form** ever deal a PWC question?"
> **Domain expert:** "No - on the real day PWC questions only exist in
> the add-on section, so the RMDL form excludes them. **Practice** keeps
> them mixed in, because practice covers the whole **Bank**."

## Flagged ambiguities

- "mastered" was used for "answered correctly at least once, ever" -
  resolved: **Mastered** now means the last two answers were correct,
  matching the CAT's retrain-on-any-miss bar.
