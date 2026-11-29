# Open questions

Raised during the autonomous build; all seven were resolved in the
planning session of July 2026. Each entry below records its resolution.
The domain language agreed in that session lives in /CONTEXT.md.

1. **PWC add-on test mode.** Resolved (planning session, July 2026):
   everyday rolling practice stays the heart of the app and keeps PWC
   questions mixed in; the mock test grows a form picker offering the
   three real structures - RMDL (50, pwc-tagged questions excluded),
   PWC only (40), and combined (50+20). Constraint: the bank had only
   27 pwc-tagged questions, so the PWC-only form needed the PWC pool
   grown past 40 through the generation pipeline before it could ship.
   The pwc-extra batch (November 2026) grew the pool to 46, and the
   picker now offers all three forms; PWC only enabled itself with no
   change to the mock test logic.

2. **Practical assessment content.** Resolved (planning session, July
   2026): build a read-only in-app practical day page from the MSQ
   checklists (RMDL and PWC), offline-capable for course day. The PRD
   scope and non-goals were amended to match; no practical questions or
   scoring, ever. The first version (November 2026) is the Practical day
   header button: an RMDL section and a PWCL section of short points
   paraphrased from the knowledge base (sections 11, 12, 16 and 18) and
   the assessment facts in rule-corrections.md, each showing its source
   reference. Its content lives in src/quiz/practicalDay.ts and ships in
   the main bundle, so the page works offline wherever the app does.

3. **Water limits geography.** Resolved (planning session, July 2026):
   yes, as part of a new Local waters area covering the owner's home
   waters (Moreton Bay/Brisbane, Gold Coast, Sunshine Coast). Water
   limit boundary questions are the highest-value local content because
   the boundary determines required safety equipment. Hand-authored
   against the real maps, roughly 8-12 questions per region, tagged by
   region. See also question 7.

4. **Question depth vs the 100 percent bar.** Resolved (planning
   session, July 2026): mastered means the last two answers to a
   question were both correct, and any wrong answer resets it - see
   CONTEXT.md. Stored progress now keeps a per-question streak of
   consecutive correct answers, an optional field in the versioned
   format so earlier saves still load; questions saved before it have
   no streak and count as not yet mastered until answered correctly
   twice in a row.

5. **Fact drift.** Resolved (planning session, July 2026): two moves,
   no standing schedule. (1) Indexed amounts (fees, fines, penalty
   units) are never the tested fact - rule added to the authoring
   guide and enforced by a bank test; the one offender (the lifejacket
   fine question in generated/safety.json) was rephrased to test who
   can be fined, not the amount. (2) One full re-verification pass
   against legislation.qld.gov.au pinned to just before the owner's
   course date. rule-corrections.md keeps recording verified-as-at dates.

6. **Sharing with learners.** Resolved: me first, public as a side
   effect - see docs/decisions.md D8. The site and flag links stay
   public, but there is no commitment to outside users.

7. **Local marine zones.** Resolved (planning session, July 2026):
   covered by the same Local waters area as question 3 - Gold Coast PWC
   curfews and Broadwater zones, Moreton Bay and Sunshine Coast local
   rules. The area is excluded from every mock test form because the
   CAT tests statewide rules only; practice mode deals it like any
   other area.
