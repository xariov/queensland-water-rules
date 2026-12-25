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
   region. See also question 7. The first slice landed in November
   2026: the Local waters area in src/quiz/topics.ts with one topic and
   one tag per region, and a first set of questions in
   src/quiz/bank/localWaters.ts (the Moreton Bay 0.5 nm smooth strip and
   2 nm EPIRB belt, the Lake Wivenhoe marine zone) written only from
   facts already in the knowledge base and rule-corrections.md. The
   fuller 8-12 per region, authored against the real MSQ maps,
   followed in December 2026. For the Gold Coast, the facts those
   questions need were sourced in December 2026 into knowledge-base.md
   section 19 (see question 7), and the Gold Coast had 11 questions
   written from them, within the 8-12 goal. None of those tested a
   water limit or a coastal bar, so the Gold Coast water limits and
   designated coastal bars were sourced into section 19 in December
   2026 too, and two more questions now test the Seaway water limit
   boundary and the Gold Coast Seaway Bar (see question 7), bringing
   the Gold Coast to 13. A fourteenth, added later in December 2026,
   tests the Currumbin Bar (see question 7), bringing the Gold Coast
   to 14, a little over the roughly 8-12 goal. Two more, added later
   in December 2026, test the Tallebudgera Bar and the Crab Island
   morning 6 knot limit (see question 7), bringing the Gold Coast to
   16, over the roughly 8-12 goal. Another, added later in December
   2026, tests the Coomera Island speed limit, which splits at 6.5 m
   (see question 7), bringing the Gold Coast to 17. For the
   Sunshine Coast, the facts were sourced in December 2026 into
   knowledge-base.md section 20 (see question 7), and the Sunshine
   Coast questions were written from them, a little over the roughly
   8-12 goal. For Moreton Bay and Brisbane, the facts were sourced in
   December 2026 into knowledge-base.md section 21 (see question 7),
   written against TOMSR Schedules 7 and 8 and MSQ's real Brisbane
   north and south water limits maps: the partially smooth limits of
   the bay (South Point and Skirmish Point on Bribie Island, Comboyuro
   Point and Short Point on Moreton Island, Amity Point and Cleveland
   Point), smooth southern Moreton Bay south of the Cleveland Point to
   Amity Point line, smooth Pumicestone Passage, and how the northern
   entrance, South Passage, Jumpinpin and the Gold Coast Seaway are
   treated. The Moreton Bay and Brisbane questions were written from
   them, over the roughly 8-12 goal and led by water limit
   boundaries (see question 7). The existing Moreton Bay questions in
   generated/ops.json and the Broadwater buoyage question in
   generated/marks.json stay in their statewide topics, because they
   come from the statewide workbook and may be on the CAT. Today the
   bank holds 26 Moreton Bay and Brisbane questions, 27 Gold Coast
   questions and 22 Sunshine Coast questions.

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
   other area. The first slice landed in November 2026 (see question
   3): the mock test leaves Local waters questions out of every form
   section and every pool count, pwc-tagged ones included, and the
   first questions cover the Tallebudgera Creek PWC ban, the Noosa
   River Marine Zone and the Gold and Sunshine Coast waterways
   management plans. Gold Coast PWC rules and Broadwater zones were
   sourced in December 2026 into knowledge-base.md section 19, from
   legislation.qld.gov.au and the Gold Coast Waterways Authority: the
   Tallebudgera Creek marine zone (the only marine zone in Gold Coast
   waters), the time-limited Marine Stadium ban on powered watercraft,
   the freestyling and waterskiing bans in the Transport Infrastructure
   (Waterways Management) Regulation 2012, the gazetted 6 knot zones in
   the Broadwater, rivers and creeks from the MSQ schedule of speed
   limits, and the Paradise Point Channel 6 knot trial. Looked for but
   not confirmed on any official page, so left out of the knowledge
   base:
   - A Gold Coast PWC curfew or time-of-day restriction. Neither
     regulation has one; the only Gold Coast hours found are
     waterskiing windows, and the only marine zone with a sunset to
     sunrise ban is Lake Wivenhoe.
   - PWC prohibited areas beyond Tallebudgera Creek and Marine Stadium.
     MSQ's restricted areas, marine zones and personal watercraft pages
     on msq.qld.gov.au refused automated fetches (HTTP 403), so MSQ's
     list of other restricted areas (which may name Gold Coast lakes
     closed to motorised ships) was not checked.
   - Separate no-wash zones. None are gazetted as such; the only wash
     rule found is the general one that a posted speed does not excuse
     damaging wash.
   The 2012 regulation also repealed the Gold Coast and Sunshine Coast
   waterways management plans and now lists the freestyling bans
   itself.
   The Gold Coast questions from these facts landed in December 2026,
   bringing the region to 11: the freestyling bans in listed waters
   and near other craft and people, the waterskiing bans on the
   Coomera River south arm and Tallebudgera Creek, the marine zone
   exemption for rescue work, the Marine Stadium ban and its jetty
   exemption, the 6 knot limit on named residential lakes and the
   Paradise Point Channel trial. The local-gold-coast-freestyle-plans question (its id
   kept so saved progress carries over), its study path key point and
   the Gold Coast topic's source references now point at the
   regulation instead of the plans.
   The Marine Stadium notice (to March 2027) and the Paradise Point
   Channel trial (to September 2027) are time-limited, so their
   questions need checking when those dates pass.
   Sunshine Coast rules were sourced in December 2026 into
   knowledge-base.md section 20, from legislation.qld.gov.au and MSQ
   PDFs: the regulation's definition of Sunshine Coast waters;
   confirmation that it repealed the Sunshine Coast waterways
   management plan, so the plan is no longer in force and the
   freestyling bans now sit in the regulation's schedule 2; the full
   Noosa River marine zone (its waters, the freestyling, PWC,
   hovercraft, airboat and aircraft bans, the 8 am to 5 pm
   waterskiing areas at Tewantin, and the commercial PWC and transit
   exceptions); MSQ's restricted water ski areas, which hold the
   Sunshine Coast waterskiing bans because the regulation has none
   there; the Sunshine Coast entries in the MSQ schedule of speed
   limits for Pumicestone Passage, the Mooloolah, Maroochy and Noosa
   rivers and Currimundi Lake; and the Noosa, Maroochy, Mooloolah and
   Caloundra designated coastal bars. Pumicestone Passage is recorded
   in section 20 because both the regulation and the MSQ schedule of
   speed limits file it under the Sunshine Coast; the regulation's
   Sunshine Coast waters stop at a line from latitude 27 degrees 6
   minutes south to South Point on Bribie Island, so anything south
   of that line is left for a later Moreton Bay section. Looked for
   but not confirmed on any official page, so left out of the
   knowledge base:
   - Which region the Bribie Island Bar belongs to. TOMSR Schedule 1
     lists it but gives no coordinates, so section 20 records it
     without saying it is in Sunshine Coast waters; a Moreton Bay
     section may need it too.
   - The gazette notices behind the Noosa River commercial PWC area
     and the restricted water ski areas, and MSQ's maps of the
     Sunshine Coast speed limits. TOMSR says MSQ's website carries
     them, but MSQ's HTML pages refused automated fetches (HTTP 403),
     so section 20 relies on MSQ's speed limit and restricted water
     ski area PDFs.
   - A Sunshine Coast PWC curfew, or PWC bans outside the Noosa River
     marine zone. Neither regulation has one.
   - Notices or speed limit maps from the Sunshine Coast Waterways
     Authority, which now decides approvals under the regulation for
     Sunshine Coast waters. A search of qld.gov.au found none.
   The Sunshine Coast questions from these facts landed in December
   2026, bringing the region to 11: the freestyling bans on the
   Mooloolah River and other listed waters, the Noosa River marine
   zone's PWC ban on its lakes, its PWC transit exception and its
   8 am to 5 pm waterskiing areas at Tewantin, the restricted water
   ski areas on the Mooloolah River and Currimundi Lake, the Noosa
   River holiday 6 knot limit, the Pumicestone Passage 6 knot strip at
   Caloundra and the Mooloolah Bar as a designated coastal bar. The
   local-sunshine-coast-freestyle-plans question (its id kept so saved
   progress carries over), its study path key point and the Sunshine
   Coast topic now point at the regulation instead of the plan, and
   the local-noosa-river-zone explanation and citation follow the
   fuller Schedule 5 record. A bank test now fails if any correct
   answer, key point, or topic summary or source reference names a
   waterways management plan, so a repealed plan cannot be taught as
   current again; explanations and distractors may still mention the
   old plans. Two more, added later in December 2026, bring the region
   to 13: one tests the 6 knot limit for every vessel on the Mooloolah
   River downstream of McKenzies Bridge, the Mooloolaba Boat Harbour
   included, against the 40 knot smooth waters limit with the
   statewide distance-off rules, a limit binding only vessels 8 m and
   over and Pumicestone Passage's 20 knots; the other tests the 20 knot
   limit for every vessel on the Maroochy River from 1,500 m below the
   Coolum Creek junction to 1,050 m above the David Low Bridge, against
   6 knots on the whole river, the 40 knot smooth waters limit and a
   limit binding only vessels 8 m and over. Three more, added later in
   December 2026, bring the region to 16, one for each of the other
   Sunshine Coast designated coastal bars, against the Mooloolah Bar
   being the only one on the Sunshine Coast, no wear rule for adults in
   daylight and only children under 12 having to wear one: crossing
   the Noosa Bar in daylight in a 5 m open runabout with two adults
   aboard, where the bar is the only rule that makes either of them
   wear a lifejacket; crossing the Maroochy Bar in a 6 m open runabout
   with two adults and a 9 year old, where all three must wear one,
   not only the child; and crossing the Caloundra Bar, at the northern
   end of Pumicestone Passage, in a cabin cruiser with adults in its
   open cockpit, where everyone aged 1 or more in an open area must.
   The Sunshine Coast lesson, still eight key points, now teaches the
   Maroochy River's 20 knot reach for every vessel above the David Low
   Bridge in the same point as the 6 knot limits on Currimundi Lake,
   the Mooloolah River below McKenzies Bridge and the 100 m strip of
   Pumicestone Passage along Caloundra.
   Two more, added later in December 2026, bring the region to 18,
   both on MSQ's restricted water ski areas: one tests Eudlo Creek's
   reach from 50 m to 1,500 m upstream of the Fishermans Road public
   boat ramp, where only a boat no longer than 6.4 m may tow, on a
   single line, so a 7 m ski boat may not, against the reach being
   open to any boat, the Tewantin 8 am to 5 pm hours and towing one
   person with an observer aboard; the other tests the waters within
   50 m north or south of the Bribie Island Bridge at Bellara, where
   no one may be towed, a child on a tube included, against only
   waterskiing being restricted, keeping to 6 knots under the bridge
   and 8 am to 5 pm hours.
   Two more, also added in December 2026, bring the region to 20: one
   tests section 19 of the Waterways Management Regulation, which bans
   freestyling, surfing and wave jumping within 100 m of Bribie
   Island's shore south of Wrights Creek, so a PWC rider 50 m off that
   shore may not jump the swell, against the statewide 200 m rule
   applying only near visible houses, the 30 m and 60 m distances
   being enough and the bans covering only the Mooloolah River; the
   other tests the lower Noosa River downstream of the line from the
   eastern side of Sheep Island to Noosa North Shore in early
   November, where a runabout mid-river is held to the permanent 20
   knot limit, against the holiday 6 knot limit applying all year,
   the 40 knot smooth waters limit and a 6 knot limit for the marine
   zone.
   Two more, also added in December 2026, bring the region to 22: one
   tests the Maroochy River reach from 1,500 m below the Coolum Creek
   junction to 1,050 m above the David Low Bridge, where every vessel
   may do 20 knots but which is an MSQ restricted water ski area, so a
   5 m ski boat may not tow a skier there, against a 20 knot reach
   being open to towing, the Tewantin 8 am to 5 pm hours and Eudlo
   Creek's 6.4 m single line allowance; the other tests the waters
   marked off by speed signs near the Maroochy River mouth, between a
   point about 110 m downstream of the Picnic Point boat ramp, Channel
   and Goat islands, and the most downstream groyne at Cotton Tree,
   which are 6 knots for every vessel, against the reach's 20 knots,
   the 40 knot smooth waters limit and a limit binding only vessels
   8 m and over.
   The Sunshine Coast lesson, still eight key points, now also teaches
   the freestyling ban within 100 m of Bribie Island south of Wrights
   Creek; the towing bans on Currimundi Lake, within 50 m either side
   of the Bribie Island Bridge and on the Maroochy River's 20 knot
   reach above the David Low Bridge; Eudlo Creek's 6.4 m single line
   allowance beside the Mooloolah River's 4.3 m reach; and the lower
   Noosa River's 20 knots below Sheep Island outside the holiday limit.
   To make room, its two Noosa River marine zone points on the PWC
   transit and the Tewantin 8 am to 5 pm waterskiing hours were merged
   into one.
   Moreton Bay and Brisbane rules were sourced in December 2026 into
   knowledge-base.md section 21, from legislation.qld.gov.au and MSQ
   PDFs: the partially smooth limits of Moreton Bay (TOMSR Schedule
   7) and the smooth waters of southern Moreton Bay and Pumicestone
   Passage (TOMSR Schedule 8), with what MSQ's Brisbane north and
   south water limits maps show of the 0.5 nm strip, the rivers and
   the 2 nm EPIRB line in the northern entrance and South Passage; the
   South Passage and Jumpinpin designated coastal bars, and the absence
   of a designated bar for the northern entrance; the Brisbane and
   Moreton Bay entries in the MSQ schedule of speed limits for the
   Brisbane River, Cabbage Tree, Bald Hills and Tingalpa creeks, the
   Caboolture and Pine rivers, Manly Harbour, the Tangalooma Wrecks
   anchorage and Lake Somerset, plus the Logan and Albert rivers, which
   the schedule files under the Gold Coast; and the Moreton Bay Marine
   Park go slow areas for turtles and dugongs and for natural values,
   from the Marine Parks (Moreton Bay) Zoning Plan 2019, with their
   ban on planing and motorised water sports (which limits a PWC to
   travelling by the most direct route) and the 10 knot cap for
   vessels over 8 m in four southern bay areas. Looked for but not
   confirmed, or left out:
   - The Riverston Bay marine zone. TOMSR Schedule 5 places it at about
     latitude 24 degrees south and exempts Gladstone Area Water Board
     staff, so it is near Gladstone, not in Moreton Bay or Brisbane
     waters, and section 21 does not record it. No Schedule 5 marine
     zone lies in Moreton Bay itself; Lake Wivenhoe stays the only one
     near Brisbane.
   - Which region the Bribie Island Bar belongs to. Section 21 points
     to section 20 for it, and the question above stays open.
   - The other bars in TOMSR Schedule 1 near the region (the Gold
     Coast Seaway, Currumbin and Tallebudgera bars). They are on the
     Gold Coast, so they were left for section 19, which now records
     them (below).
   - MSQ's speed limit maps (the S8sp series) and the marine parks
     indicative map of the go slow areas. MSQ's HTML pages refused
     automated fetches (HTTP 403) and the indicative map is not part
     of the zoning plan, so section 21 relies on the written
     descriptions in the speed limit schedule and the plan. One
     Brisbane River 6 knot reach and the Lake Somerset 6 knot area
     are fixed by coordinates only, with no named landmark.
   - The zoning plan's zones and its other designated areas
     (no-anchoring, mooring and grey nurse shark areas). These were
     outside this pass, which took boating rules from the go slow
     areas only and left out fishing rules.
   The Moreton Bay and Brisbane questions from these facts landed in
   December 2026, bringing the region to 11. Five test water limit
   boundaries and what they decide: crossing the Cleveland Point to
   Amity Point line north from smooth southern Moreton Bay into the
   partially smooth bay, which needs flares and a V sheet; Pumicestone
   Passage as smooth waters outright; the northern entrance, where the
   2 nm EPIRB line runs along the bay's partially smooth limit; South
   Passage as beyond partially smooth waters, which needs level 100 or
   higher lifejackets; and the Jumpinpin Bar as a designated coastal
   bar. The other two cover the Brisbane River's 15 knot limit for
   vessels 8 m and over between the Story Bridge and the William Jolly
   Bridge, and what a PWC may do in a Moreton Bay Marine Park go slow
   area. A twelfth question, added later in December 2026, tests the 6
   knot limit across the Tangalooma Wrecks anchorage, between the wrecks
   and Moreton Island's western shore, against the 40 knot smooth waters
   limit and the statewide 6 knot rule within 30 m of anchored boats and
   people. A thirteenth, added later in December 2026, tests the 10 knot
   cap a 9 m cruiser meets in Krummel Passage, one of the four southern
   bay go slow areas (with Weinam Creek, Garden Island and Karragarra
   Channel) that cap vessels more than 8 m long overall at 10 knots on
   top of the ban on planing, against the 40 knot smooth waters limit, a
   cap binding only PWC and a 6 knot limit in every go slow area. A
   fourteenth, added later in December 2026, tests where the Manly
   Harbour 6 knot area ends: past the breakwaters at the line through
   the No. 7 starboard and No. 8 port lateral beacons, against clearing
   the breakwaters, the 0.5 nm smooth waters strip and the statewide 6
   knot rule within 30 m of moored boats. Two more, added later in
   December 2026, bring the region to 16: one tests that the North
   Pine River's 6 knot limit, like the Caboolture River's, binds only
   vessels 8 m and over, so a 5 m runabout is held to the 40 knot
   smooth waters limit and the statewide 6 knot rule within 30 m,
   against 6 knots for every vessel, the Brisbane River city reach's
   15 knots and smooth waters being 6 knots; the other tests the 6 knot
   limit for every vessel in the creeks running into the Brisbane
   River, the Bremer River excepted, against the 40 knot smooth waters
   limit, the city reach's 15 knots and a limit binding only vessels
   8 m and over. Two more, added later in December 2026, bring the
   region to 18: one tests the 6 knot limit for every vessel on the
   Logan River upstream of the overhead road bridge at Waterford, like
   the Albert River's above the downstream overhead road bridge at
   Yatala, against the 40 knot smooth waters limit with a limit
   binding only vessels 8 m and over, the city reach's 15 knots and a
   limit covering only the river's tributaries; the other tests the 6
   knot limit for every vessel on Tingalpa Creek upstream of Molle
   Road, Ransome, like Cabbage Tree Creek's upstream of the line off
   Baxter's Jetty, against a limit binding only vessels 8 m and over
   as on Bald Hills Creek, the 40 knot smooth waters limit and the city
   reach's 15 knots. A nineteenth, added later in December 2026, brings
   the region to 19: it tests the go slow areas for natural values,
   where a 5 m runabout in the Tripcony Bight-Long Island area in
   Pumicestone Passage must stay off the plane outside the marked
   navigation channel, against go slow rules binding only in areas for
   turtles and dugongs, a 10 knot cap binding only vessels over 8 m and
   the 40 knot smooth waters limit. A twentieth, added later in
   December 2026, brings the region to 20: it tests that Bald Hills
   Creek's 6 knot limit binds vessels 8 m and over, so a 9 m cruiser is
   held to 6 knots there even well clear of people and boats, against
   the 40 knot smooth waters limit, the city reach's 15 knots and the
   statewide 6 knot rule within 30 m. Two more, added later in December
   2026, bring the region to 22: one tests that the Brisbane River's 8
   knot limit upstream of Luggage Point, like its 13 knot limit from the
   entrance beacons to Luggage Point, binds only ships drawing 3.0 m or
   more, so it does not bind a 6 m runabout, against 8 knots for every
   vessel, a limit binding only vessels 8 m and over and 13 knots for
   every vessel; the other tests the Logan River's 6 knot limit for
   every vessel in the reach around the M1 bridges marked by advisory
   signs, against the 40 knot smooth waters limit with the river's 6
   knot limits applying only upstream of Waterford and in its
   tributaries, a limit binding only vessels 8 m and over as on the Pine
   and Caboolture rivers and the city reach's 15 knots. A
   twenty-third, added later in December 2026, brings the region to 23:
   it tests that Lake Somerset has no speed limit, not even the 40 knot
   smooth waters limit, except a 6 knot area across its northern part
   that binds every vessel, against 40 knots across the whole lake, a
   limit binding only vessels 8 m and over and no limit but the
   statewide 6 knot rule within 30 m. Two more, added later in
   December 2026, bring the region to 25: one tests that crossing the
   South Passage Bar, a designated coastal bar like Jumpinpin, in a 6 m
   open runabout by day means everyone aged 1 or more aboard must wear
   a lifejacket, against the old rule covering only open boats under
   4.8 m, Jumpinpin being the bay's only designated coastal bar and
   only children under 12 having to; the other tests that idling in
   slow circles off the plane in the Hays Inlet go slow area is a
   banned motorised water sport, against go slow areas banning only
   planing, go slow rules binding only in the areas for turtles and
   dugongs and only a PWC having to keep to the most direct route. A
   twenty-sixth, added later in December 2026, brings the region to 26:
   it tests the Brisbane River's 6 knot limit for every vessel from the
   public boat ramp at Kookaburra Park up to Mount Crosby Weir, against
   the 40 knot smooth waters limit, a limit binding only vessels 8 m and
   over as on the Pine and Caboolture rivers and the river's 8 knot
   limit upstream of Luggage Point, which binds only ships drawing 3.0 m
   or more. The Moreton Bay and Brisbane lesson now has eight key
   points, led by three on water limit boundaries and coastal bars:
   one joins the
   Cleveland Point to Amity Point line, Pumicestone Passage and the
   0.5 nm smooth strip, one joins the northern entrance EPIRB line and
   South Passage's level 100 lifejackets, and one names the South
   Passage and Jumpinpin bars. The statewide water limits lesson
   already teaches the 2 nm EPIRB belt around any land, so the
   region's lesson does not repeat it. Three speed limit points follow:
   the 6 knot limits binding every vessel (the creeks off the Brisbane
   River except the Bremer, the Logan above Waterford, Tingalpa Creek
   above Molle Road, Manly Harbour and the Tangalooma Wrecks), the
   limits binding only vessels 8 m and over (15 knots in the city reach
   and 6 knots on the Pine and Caboolture rivers and Bald Hills Creek),
   and the Brisbane River's 13 and 8 knot limits binding only ships
   drawing 3.0 m or more, with Lake Somerset's lack of any limit but
   6 knots across its north. The go slow point names circling, as well
   as planing and towing, among what every go slow area bans, and adds
   the 10 knot cap for vessels over 8 m in the four southern areas such
   as Krummel Passage, and the two Lake Wivenhoe points stay merged
   into one. The
   Brisbane River rowing light stays in its statewide topic.
   The Gold Coast water limits and designated coastal bars were
   sourced in December 2026 into knowledge-base.md section 19, from
   TOMSR Schedules 1, 7 and 8 and MSQ's Brisbane south water limits
   map. The Broadwater is part of the smooth waters of southern Moreton
   Bay, which end at the line between the outer ends of the Seaway's
   breakwaters, and the rivers, creeks and lakes such as the Nerang
   River are smooth. Schedule 7 describes no partially smooth waters
   on the Gold Coast, and the 0.5 nm smooth strip applies only inside
   Schedule 7 waters, so the water seaward of the Seaway is beyond
   partially smooth waters however close to the beach; the map shows
   the 2 nm EPIRB line offshore. Schedule 1 names all three expected
   bars: the Gold Coast Seaway Bar (the passage between Nerang Head
   and Porpoise Point), the Currumbin Bar and the Tallebudgera Bar.
   Two questions from these facts bring the Gold Coast to 13: what a
   registered boat with smooth waters gear needs once it fishes just
   outside the Seaway (level 100 or higher lifejackets, flares and a
   V sheet, because no partially smooth waters or 0.5 nm smooth
   strip lie there), and crossing the Gold Coast Seaway Bar, a
   designated coastal bar despite its breakwaters, where everyone aged
   1 or more on an open boat must wear a lifejacket. The Gold Coast lesson now
   leads with a water limits key point and a coastal bars key point.
   They replace the point naming the map the Broadwater is on and the
   Broadwater buoyage point, which the statewide lateral marks lesson
   already teaches; the Broadwater buoyage question stays in its
   statewide topic. A fourteenth question, added later in December
   2026, brings the Gold Coast to 14: crossing the Currumbin Creek
   mouth in daylight in a 4.5 m open runabout with two adults aboard,
   where the Currumbin Bar, a designated coastal bar, is the only rule
   that makes either of them wear a lifejacket, against the Seaway
   being the only Gold Coast bar, no wear rule for two adults in
   daylight, and only the skipper having to wear one. Two more, added
   later in December 2026, bring the Gold Coast to 16: one crosses the
   Tallebudgera Bar near Burleigh Heads in a cabin cruiser with adults
   on its open rear deck, where everyone aged 1 or more in an open area
   must wear a lifejacket, against no one because the boat has a
   cabin, only children under 12, and the Seaway being the only Gold
   Coast bar; the other takes a 9 m cruiser between Crab Island's
   western shore and the Runaway Bay foreshore at 10 am, where the
   MSQ schedule of speed limits holds vessels 8 m and over to 6 knots
   from 8 am to midday, against the 40 knot smooth waters limit
   because the limit applies only in the afternoon or only to vessels
   under 8 m, and 30 knots. Another, added later in December 2026,
   brings the Gold Coast to 17: it takes a 7 m cruiser through the
   waters near Coomera Island bounded by the Sovereign Islands, Rat
   Island, Coomera Island and Paradise Point, where the MSQ schedule
   of speed limits holds vessels 6.5 m and over to 6 knots, against 30
   knots for every vessel, the 40 knot smooth waters limit because the
   6 knot limit binds only vessels 8 m and over, and 6 knots only from
   8 am to midday, as at Crab Island.
   Three more, added later in December 2026, bring the Gold Coast to
   20. One tows a waterskier at 5 pm on a Sunday on the Nerang River
   between the Capri Bridge and the Bundall Road Bridge at Sorrento,
   where the Waterways Management Regulation allows towing only from
   8 am to 4 pm, against 7 am to 7 pm as on Tallebudgera Creek, no
   waterskiing ban on the river, and a ban at all times upstream of
   the Gold Coast Bridge. One takes a 9 m cruiser up the Nerang River
   upstream of the Gold Coast Highway Bridge, where the MSQ schedule
   of speed limits holds vessels 8 m and over to 6 knots, against the
   40 knot smooth waters limit because the 6 knot limit binds only
   vessels under 8 m or only the canals and watercourses running into
   the river, and 15 knots as on the Brisbane River through the city.
   The last asks when the wider 6 knot zone between the mainland
   foreshore from Biggera Waters to Labrador and Wave Break Island
   applies: on 26 January and over the Australia Day long weekend,
   against only on 26 January, every day from 1 December to 31 January
   like the Noosa River holiday limit, and every weekend in January.
   The Gold Coast lesson, still eight key points led by the water
   limits and coastal bars points, now teaches these limits too. Its
   towing point gains the Nerang River hours and takes in the
   Tallebudgera Creek PWC ban, which no longer has a point of its own;
   its residential lakes point gains the Wave Break Island Australia
   Day zone; and a new point covers the 6 knot limits that bind only
   vessels 8 m and over (the Nerang River and, from 8 am to midday,
   Crab Island) or 6.5 m and over (near Coomera Island).
   Two more, added later in December 2026, bring the Gold Coast to 22.
   One takes a 5 m runabout across the water between Jacobs Well and
   Kangaroo Island, where the MSQ schedule of speed limits holds only
   vessels 8 m and over to 6 knots, so the 40 knot smooth waters limit
   and the statewide distance-off rules apply, against 6 knots for
   every vessel, 6 knots only from 8 am to midday as at Crab Island,
   and 30 knots because the limit binds vessels 6.5 m and over as near
   Coomera Island. The other motors a 5 m runabout through the
   Jumpinpin anchorage known as Millionaires Row on a weekday, where
   every vessel is held to 6 knots, against the 40 knot smooth waters
   limit because the 6 knot limit binds only vessels 8 m and over or
   because the runabout keeps 30 m from anchored boats, and 6 knots
   only on weekends. The Gold Coast lesson keeps its eight key points,
   the most a lesson may have.
   Three more, added later in December 2026, bring the Gold Coast to
   25. One tows children on a tube on Coombabah Lake, a Moreton Bay
   Marine Park go slow area (knowledge-base.md section 21) where towing
   a person is a banned motorised water sport, against towing being
   allowed because the Gold Coast waterskiing bans name only the
   Coomera River south arm, the Nerang River and Tallebudgera Creek,
   allowed from 7 am to 7 pm as on Tallebudgera Creek, and allowed
   within the lake's 6 knot limit. One takes a 5 m runabout up
   Currumbin Creek, where every vessel is held to 6 knots, against the
   40 knot smooth waters limit with the distance-off rules, the 40 knot
   limit because the 6 knot limit binds only vessels 8 m and over as on
   the Nerang River, and 6 knots only from 8 am to midday as off Crab
   Island. The last motors a 5 m runabout into the North Wave Break
   Island anchorage on an ordinary weekday, past a lit yellow special
   mark buoy at one of its outer corners, where every vessel is held to
   6 knots, against 6 knots only on Australia Day and its long weekend
   like the wider Wave Break Island zone, the 40 knot smooth waters
   limit with the distance-off rules, and no entry because yellow buoys
   mark a swimming area. The Gold Coast topic's source references now
   name the Moreton Bay Zoning Plan, and the lesson still keeps its
   eight key points.
   Two more, added later in December 2026, bring the Gold Coast to 27.
   One motors a 5 m runabout along the Labrador Channel at Southport,
   off the foreshore between Brisbane Road and Central Street, on an
   ordinary weekday in March, where every vessel is held to 6 knots
   every day, against 6 knots only on 26 January and over the
   Australia Day long weekend as in the wider Wave Break Island zone,
   the 40 knot smooth waters limit with the distance-off rules, and the
   40 knot limit because the 6 knot limit binds only vessels 8 m and
   over as off Crab Island. The other drives a 5 m runabout in the
   lower reach of Tallebudgera Creek, seaward of the line at the
   Awoonga Avenue boat ramp, Burleigh Waters, where every vessel is
   held to 6 knots, against the 40 knot smooth waters limit with the
   distance-off rules, the 40 knot limit because the 6 knot limit binds
   only vessels 8 m and over as on the Nerang River, and no entry
   because the creek is a marine zone, which bans only PWC. The lesson
   still keeps its eight key points.
