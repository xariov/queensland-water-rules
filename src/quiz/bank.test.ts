import { describe, expect, it } from 'vitest';
import { allQuestions } from './bank/index.ts';
import { provisionUrl, TOMSR_URL } from './citations.ts';
import type { Question } from './model.ts';
import { topics } from './topics.ts';
import { validateBank } from './validateQuestion.ts';
import { renderScene } from '../render/renderScene.ts';
import { TAG_VOCABULARY } from './tags.ts';
import { isLocalWatersQuestion, isPwcQuestion } from './mockTest.ts';
import { STUDY_PATH } from './studyPath.ts';
import { PRACTICAL_DAY } from './practicalDay.ts';
import { statesIndexedAmount } from './indexedAmount.ts';
import type { Layout, Scene } from '../scene/model.ts';

/** The text a scene draws: a card's label and badge, and every distance ring's label. */
function drawnSceneText(scene: Scene): string[] {
  const { layout } = scene;
  if (layout.kind === 'card') return [layout.label, layout.badge].filter((text): text is string => text !== undefined);
  if (layout.kind === 'openWater' || layout.kind === 'channel') {
    return (layout.features ?? []).flatMap((feature) => (feature.kind === 'distanceRing' ? [feature.label] : []));
  }
  return [];
}

/** Whole number tokens, decimals included: '0.05' is one token, never '0.5' or '5'. */
const numberTokens = (text: string): string[] => text.match(/\d+(?:\.\d+)?/g) ?? [];

/**
 * The numbers a question's scene gives away: a number in its drawn text
 * (see drawnSceneText) that the correct option states but neither the
 * question nor any wrong option does. Matching whole number tokens,
 * decimals included, so 5 is not mistaken for 50, nor 0.5 for 0.05.
 */
function sceneGiveaways(
  question: Pick<Question, 'question' | 'options' | 'correctIndex' | 'scene'>,
): { text: string; number: string }[] {
  const answered = new Set(numberTokens(question.options[question.correctIndex]));
  const wrongOptions = question.options.filter((_, index) => index !== question.correctIndex);
  const stated = new Set([question.question, ...wrongOptions].flatMap((text) => numberTokens(text)));
  return drawnSceneText(question.scene).flatMap((text) =>
    [...new Set(numberTokens(text))]
      .filter((number) => answered.has(number) && !stated.has(number))
      .map((number) => ({ text, number })),
  );
}

const oldLifejacketStandard = /\bPFDs?\b|\bAS ?(?:1512|1499|2260)\b/i;
const noLongerCounts = /\bno longer\b|\bnot acceptable\b|\bunacceptable\b|\bnot accepted\b|\boutdated\b/i;
const flotationOrGrabHolds = /\blevel flotation\b|\bgrab (?:rails?|lines?)\b/i;
const lifejacket = /\blife ?jackets?\b/i;
const lifejacketsNotCarried = new RegExp(
  [
    String.raw`\bno life ?jackets?\b`,
    String.raw`\bwithout (?:any )?life ?jackets?\b`,
    String.raw`\bexempt`,
    String.raw`\bneeds? (?:not|no)\b`,
    String.raw`\b(?:do|does)(?:n't| not) (?:need|have to|require)\b`,
    String.raw`\b(?:not|never) (?:required|needed|necessary)\b`,
    String.raw`\boptional\b`,
    String.raw`\bskip`,
    String.raw`\bleave\b[^.!?]*\b(?:ashore|behind|at home)\b`,
    String.raw`\breplac(?:e|es|ed|ing)\b`,
    String.raw`\binstead of\b`,
    String.raw`\bin place of\b`,
    String.raw`\bdo without\b`,
  ].join('|'),
  'i',
);
const exemptionGone = /\bno longer\b|\b(?:removed|deleted)\b/i;
const childWearer = /\bchild(?:ren)?\b|\bunder 12\b/i;
const underFourPointEight = /\b(?:under|below|less than|shorter than) 4\.8(?!\d)|\b4\.8 ?(?:m|metres?)? or (?:less|under|shorter)\b/i;
const barCrossing = /\bbars?\b/i;
const anyLength = /\bany length\b/i;
const boatingAloneRule = /\balone\b|\bonly one person\b/i;
const nightRule = /\bat night\b|\bsunset\b|\bafter dark\b/i;

/**
 * The lifejacket rules current law replaced that a text teaches as
 * current (docs/rule-corrections.md, and the knowledge base facts marked
 * superseded by it), checked a sentence at a time:
 * - an old PFD type or standard, unless the sentence says it no longer
 *   counts ("Lifejacket standards (from 1 September 2025)");
 * - a level flotation statement or grab rails or lines excusing a boat
 *   from carrying lifejackets, replacing them or letting them stay ashore
 *   ("Level flotation exemption removed (1 June 2024)");
 * - the children's wear rule limited to open boats under 4.8 m
 *   ("Lifejacket wear rules", items 3 and 4). The boating alone and night
 *   rules (items 1 and 2) really are limited to them, so a sentence
 *   stating one of those passes even when it names children; "day or
 *   night" states neither;
 * - the bar crossing wear rule limited to open boats under 4.8 m (item 5).
 * Only wording such as "under 4.8 m" or "4.8m or less" names that limit;
 * a boat over 4.8 m does not.
 */
function replacedLifejacketRules(text: string): string[] {
  const problems = new Set<string>();
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    if (oldLifejacketStandard.test(sentence) && !noLongerCounts.test(sentence)) {
      problems.add('old PFD types or standards still count');
    }
    if (
      flotationOrGrabHolds.test(sentence) &&
      lifejacket.test(sentence) &&
      lifejacketsNotCarried.test(sentence) &&
      !exemptionGone.test(sentence)
    ) {
      problems.add('level flotation or grab rails excuse carrying lifejackets');
    }
    if (!underFourPointEight.test(sentence) || anyLength.test(sentence)) continue;
    if (childWearer.test(sentence) && !boatingAloneRule.test(sentence) && !nightRule.test(sentence)) {
      problems.add("children's wear rule limited to open boats under 4.8 m");
    }
    if (barCrossing.test(sentence)) problems.add('bar crossing wear rule limited to open boats under 4.8 m');
  }
  return [...problems];
}

/**
 * Whether a question cites a schedule of the 2016 Regulation (TOMSR).
 * Matching whole schedule numbers, so schedule 1 is not mistaken for a
 * schedule 10 or 11.
 */
function citesTomsrSchedule(question: Question, schedule: number): boolean {
  const reference = new RegExp(`^Transport Operations \\(Marine Safety\\) Regulation 2016, schedule ${schedule}\\b`);
  return question.citations.some((citation) => reference.test(citation.reference));
}

describe('question bank', () => {
  it('is structurally valid', () => {
    expect(validateBank(allQuestions, topics)).toEqual([]);
  });

  it('has substantial coverage', () => {
    expect(allQuestions.length).toBeGreaterThanOrEqual(220);
    const areas = new Set(topics.map((topic) => topic.area));
    expect(areas.size).toBeGreaterThanOrEqual(10);
  });

  it('covers every topic', () => {
    for (const topic of topics) {
      const count = allQuestions.filter((question) => question.topicId === topic.id).length;
      expect(count, `topic ${topic.id}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('covers pollution, wildlife and wrecks with statewide questions mock test forms can deal', () => {
    // Knowledge base section 3 "Pollution" and "Noise, wildlife and wrecks"
    // is statewide CAT content, so it must never sit in Local waters.
    expect(topics.find((topic) => topic.id === 'environment')?.area).toBe('Safe operation');
    const environment = allQuestions.filter((question) => question.topicId === 'environment');
    expect(environment.length).toBeGreaterThanOrEqual(8);
    expect(environment.filter(isLocalWatersQuestion).map((question) => question.id)).toEqual([]);
  });

  it('covers navigation basics and the bowline', () => {
    // Knowledge base section 17 "Navigation basics" and "Lines and knots":
    // navigation is one of the five RMDL course units, and the bowline is
    // the knot the RMDL practical assessment requires.
    expect(topics.find((topic) => topic.id === 'navigation')?.area).toBe('Seamanship');
    const navigation = allQuestions.filter((question) => question.topicId === 'navigation');
    expect(navigation.length).toBeGreaterThanOrEqual(5);
    const bowline = allQuestions.filter(
      (question) => question.topicId === 'boat-handling' && /\bbowline\b/i.test(question.options[question.correctIndex]),
    );
    expect(bowline.length).toBeGreaterThanOrEqual(1);
  });

  it('covers leads, channel lights, code flags and the Brisbane River rowing light', () => {
    // Knowledge base section 7 "Leads, sector lights and signs" and section 8
    // "International code of signals" and "Non-powered and anchored boats":
    // statewide workbook content the CAT may test, so none of it may sit in
    // Local waters.
    const asks = (question: Question, pattern: RegExp): boolean =>
      pattern.test(question.question) || pattern.test(question.options[question.correctIndex]);
    const leads = allQuestions.filter(
      (question) => question.topicId === 'cardinal-marks' && asks(question, /\bleads\b/i),
    );
    expect(leads.length).toBeGreaterThanOrEqual(2);
    const bridges = allQuestions.filter(
      (question) => /\bbridges?\b/i.test(question.question) && /\bblue lights?\b/i.test(question.options[question.correctIndex]),
    );
    expect(bridges.length).toBeGreaterThanOrEqual(1);
    const flags = { O: /\bflag O\b|\bOscar\b/, V: /\bflag V\b|\bVictor\b/, NC: /\bflags NC\b|\bNovember Charlie\b/ };
    const flagged: Question[] = [];
    for (const [flag, pattern] of Object.entries(flags)) {
      const matches = allQuestions.filter((question) => asks(question, pattern));
      expect(matches.length, `code flag ${flag}`).toBeGreaterThanOrEqual(1);
      flagged.push(...matches);
    }
    const rowing = allQuestions.filter(
      (question) => question.topicId === 'nav-lights' && /\browing\b/i.test(question.question) && /\bBrisbane River\b/.test(question.question),
    );
    expect(rowing.length).toBeGreaterThanOrEqual(1);
    const matched = [...leads, ...bridges, ...flagged, ...rowing];
    expect(matched.filter(isLocalWatersQuestion).map((question) => question.id)).toEqual([]);
  });

  it('covers Moreton Bay and Brisbane with Local waters questions no mock test form can deal', () => {
    // Knowledge base section 21 "Local waters: Moreton Bay and Brisbane":
    // region-specific rules the CAT does not test, so every one must sit in
    // Local waters, which no mock test form draws from.
    const moretonBay = allQuestions.filter((question) => question.topicId === 'local-moreton-bay-brisbane');
    expect(moretonBay.length).toBeGreaterThanOrEqual(8);
    expect(moretonBay.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('tests the Tangalooma Wrecks anchorage speed limit with a Local waters question', () => {
    // Knowledge base section 21 "Gazetted speed limits in Brisbane and Moreton
    // Bay waters": the MSQ schedule of speed limits makes the Tangalooma Wrecks
    // anchorage, between the wrecks and Moreton Island's western shore, 6 knots.
    const tangalooma = allQuestions.filter(
      (question) =>
        question.topicId === 'local-moreton-bay-brisbane' &&
        /\bTangalooma Wrecks\b/.test(question.question) &&
        question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference)),
    );
    expect(tangalooma.length).toBeGreaterThanOrEqual(1);
    expect(tangalooma.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('tests where the Manly Harbour 6 knot area ends with a Local waters question', () => {
    // Knowledge base section 21 "Gazetted speed limits in Brisbane and Moreton
    // Bay waters": the MSQ schedule of speed limits makes Manly Harbour 6 knots
    // inside a line from its breakwaters out to the No. 7 starboard and No. 8
    // port lateral beacons.
    const manly = allQuestions.filter(
      (question) =>
        question.topicId === 'local-moreton-bay-brisbane' &&
        /\bManly Harbour\b/.test(question.question) &&
        /\b7\b/.test(question.options[question.correctIndex]) &&
        /\b8\b/.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference)),
    );
    expect(manly.length).toBeGreaterThanOrEqual(1);
    expect(manly.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('tests the Pine and Caboolture rivers and the Brisbane River creeks speed limits with Local waters questions', () => {
    // Knowledge base section 21 "Gazetted speed limits in Brisbane and Moreton
    // Bay waters": the Caboolture River and the North and South Pine rivers
    // are 6 knots for vessels 8 m and over only, while every creek and
    // waterway running into the Brisbane River, except the Bremer River, is
    // 6 knots for every vessel, as is the river from Kookaburra Park up to
    // Mount Crosby Weir.
    const speedLimitQuestions = allQuestions.filter(
      (question) =>
        isLocalWatersQuestion(question) &&
        question.topicId === 'local-moreton-bay-brisbane' &&
        question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference)),
    );
    const pineOrCaboolture = speedLimitQuestions.filter(
      (question) =>
        /\b(?:Pine|Caboolture) River\b/.test(question.question) &&
        /\b8 (?:m|metres)\b/.test(question.options[question.correctIndex]),
    );
    const brisbaneRiverCreeks = speedLimitQuestions.filter(
      (question) =>
        /\bBrisbane River\b/.test(question.question) &&
        /\b(?:creeks?|Bremer River|Mount Crosby Weir|Kookaburra Park)\b/i.test(
          `${question.question} ${question.options[question.correctIndex]}`,
        ),
    );
    expect(pineOrCaboolture.length).toBeGreaterThanOrEqual(1);
    expect(brisbaneRiverCreeks.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Brisbane River 6 knot reach from Kookaburra Park up to Mount Crosby Weir with a Local waters question', () => {
    // Knowledge base section 21 "Gazetted speed limits in Brisbane and Moreton
    // Bay waters": the Brisbane River is 6 knots from the public boat ramp at
    // Kookaburra Park up to Mount Crosby Weir, and a limit binds all vessels
    // unless it says otherwise, so this one binds every vessel.
    const kookaburraPark = allQuestions.filter(
      (question) =>
        isLocalWatersQuestion(question) &&
        question.topicId === 'local-moreton-bay-brisbane' &&
        /\bKookaburra Park\b/.test(question.question) &&
        /\bMount Crosby Weir\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]) &&
        /\bevery vessel\b/.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference)),
    );
    expect(kookaburraPark.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Bald Hills Creek 6 knot limit for vessels 8 m and over with a Local waters question', () => {
    // Knowledge base section 21 "Gazetted speed limits in Brisbane and Moreton
    // Bay waters": Bald Hills Creek, like the Caboolture River and the North
    // and South Pine rivers, is 6 knots for vessels 8 m and over, so a
    // vessel of 8 m or more is held to 6 knots there.
    const baldHillsCreek = allQuestions.filter(
      (question) =>
        question.topicId === 'local-moreton-bay-brisbane' &&
        /\bBald Hills Creek\b/i.test(question.question) &&
        /\b(?:[89]|[1-9]\d+)(?: |-)?(?:m|metres?)\b/i.test(question.question) &&
        /\b6 knots\b/i.test(question.options[question.correctIndex]) &&
        /\b8 m(?:etres)?\b/i.test(question.options[question.correctIndex]),
    );
    expect(baldHillsCreek.length).toBeGreaterThanOrEqual(1);
    expect(baldHillsCreek.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('tests the Logan and Albert rivers and the Tingalpa and Cabbage Tree creeks speed limits with Local waters questions', () => {
    // Knowledge base section 21 "Gazetted speed limits in Brisbane and Moreton
    // Bay waters": the Logan River upstream of the overhead road bridge at
    // Waterford, the Albert River above the downstream overhead road bridge
    // at Yatala, Tingalpa Creek from Molle Road, Ransome, and Cabbage Tree
    // Creek upstream of the line off Baxter's Jetty are all 6 knots for
    // every vessel, whatever its length.
    const speedLimitQuestions = allQuestions.filter(
      (question) =>
        isLocalWatersQuestion(question) &&
        question.topicId === 'local-moreton-bay-brisbane' &&
        question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference)),
    );
    const loganOrAlbert = speedLimitQuestions.filter(
      (question) =>
        /\b(?:Logan|Albert) River\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]),
    );
    const tingalpaOrCabbageTree = speedLimitQuestions.filter(
      (question) =>
        /\b(?:Tingalpa|Cabbage Tree) Creek\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]),
    );
    expect(loganOrAlbert.length).toBeGreaterThanOrEqual(1);
    expect(tingalpaOrCabbageTree.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Brisbane River limits for ships drawing 3.0 m or more and the Logan River M1 bridges reach with Local waters questions', () => {
    // Knowledge base section 21 "Gazetted speed limits in Brisbane and Moreton
    // Bay waters": the Brisbane River's 13 knots from the entrance beacons to
    // Luggage Point and 8 knots upstream of it bind only ships drawing 3.0 m
    // or more, while the Logan River is 6 knots for every vessel in a reach
    // around the M1 bridges marked by advisory signs.
    const speedLimitQuestions = allQuestions.filter(
      (question) =>
        isLocalWatersQuestion(question) &&
        question.topicId === 'local-moreton-bay-brisbane' &&
        question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference)),
    );
    const luggagePoint = speedLimitQuestions.filter(
      (question) =>
        /\bLuggage Point\b/.test(question.question) &&
        /\b3\.0 m(etres)?\b/.test(question.options[question.correctIndex]),
    );
    const m1Bridges = speedLimitQuestions.filter(
      (question) =>
        /\bM1\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]),
    );
    expect(luggagePoint.length).toBeGreaterThanOrEqual(1);
    expect(m1Bridges.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Lake Somerset 6 knot area with a Local waters question', () => {
    // Knowledge base section 21 "Gazetted speed limits in Brisbane and Moreton
    // Bay waters": Lake Somerset has no speed limit, except a 6 knot area
    // across its northern part that binds every vessel.
    const lakeSomerset = allQuestions.filter(
      (question) =>
        question.topicId === 'local-moreton-bay-brisbane' &&
        /\bLake Somerset\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]) &&
        /\bnorthern part\b/.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference)),
    );
    expect(lakeSomerset.length).toBeGreaterThanOrEqual(1);
    expect(lakeSomerset.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('tests the 10 knot cap in the southern bay go slow areas with a Local waters question', () => {
    // Knowledge base section 21 "Moreton Bay Marine Park go slow areas":
    // Weinam Creek, Garden Island, Karragarra Channel and Krummel Passage are
    // go slow areas for turtles and dugongs that also cap vessels more than
    // 8 m long overall at 10 knots.
    const goSlowCap = allQuestions.filter(
      (question) =>
        question.topicId === 'local-moreton-bay-brisbane' &&
        /\b(?:Weinam Creek|Garden Island|Karragarra Channel|Krummel Passage)\b/.test(question.question) &&
        /\b10 knots\b/.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /\bMarine Parks \(Moreton Bay\) Zoning Plan 2019\b/.test(citation.reference)),
    );
    expect(goSlowCap.length).toBeGreaterThanOrEqual(1);
    expect(goSlowCap.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('tests the go slow areas for natural values with a Local waters question', () => {
    // Knowledge base section 21 "Moreton Bay Marine Park go slow areas": the
    // go slow areas for natural values, such as Tripcony Bight-Long Island in
    // Pumicestone Passage, ban planing like every go slow area, and at
    // Tripcony Bight-Long Island the rules do not apply in the marked
    // navigation channel.
    const naturalValues = allQuestions.filter(
      (question) =>
        isLocalWatersQuestion(question) &&
        question.topicId === 'local-moreton-bay-brisbane' &&
        /\b(?:natural values|Tripcony Bight)\b/i.test(question.question) &&
        /\bplan(?:e|ing)\b/i.test(question.options[question.correctIndex]),
    );
    expect(naturalValues.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the South Passage Bar and circling off the plane in a go slow area with Local waters questions', () => {
    // Knowledge base section 21 "Designated coastal bars": schedule 1 names
    // the South Passage Bar, so everyone aged 1 or more on an open boat must
    // wear a lifejacket crossing it. "Moreton Bay Marine Park go slow areas":
    // every go slow area bans motorised water sports, which include driving
    // other than in a straight line, such as circling, even off the plane.
    const moretonBay = allQuestions.filter(
      (question) => isLocalWatersQuestion(question) && question.topicId === 'local-moreton-bay-brisbane',
    );
    const southPassageBar = moretonBay.filter(
      (question) =>
        /\bSouth Passage\b/.test(question.question) &&
        /\bdesignated coastal bar\b/.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /\bschedule 1\b/.test(citation.reference)),
    );
    const goSlowCircling = moretonBay.filter(
      (question) =>
        /\bcircl/i.test(question.question) &&
        /\bmotorised water sport\b/.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /\bZoning Plan\b/.test(citation.reference)),
    );
    expect(southPassageBar.length).toBeGreaterThanOrEqual(1);
    expect(goSlowCircling.length).toBeGreaterThanOrEqual(1);
  });

  it('covers the Gold Coast with Local waters questions no mock test form can deal', () => {
    // Knowledge base section 19 "Local waters: Gold Coast": region-specific
    // rules the CAT does not test, so every one must sit in Local waters,
    // which no mock test form draws from.
    const goldCoast = allQuestions.filter((question) => question.topicId === 'local-gold-coast');
    expect(goldCoast.length).toBeGreaterThanOrEqual(6);
    expect(goldCoast.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('tests the Gold Coast water limits and designated coastal bars with Local waters questions', () => {
    // Knowledge base section 19 "Water limits" and "Designated coastal bars":
    // the Seaway boundary of TOMSR schedule 8 (smooth waters) and the Gold
    // Coast bars of schedule 1 (coastal bars).
    const goldCoast = allQuestions.filter((question) => question.topicId === 'local-gold-coast');
    expect(goldCoast.filter((question) => citesTomsrSchedule(question, 8)).length).toBeGreaterThanOrEqual(1);
    expect(goldCoast.filter((question) => citesTomsrSchedule(question, 1)).length).toBeGreaterThanOrEqual(1);
    expect(goldCoast.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('tests the Currumbin Bar as a designated coastal bar with a Local waters question', () => {
    // Knowledge base section 19 "Designated coastal bars": TOMSR schedule 1
    // names the Currumbin Bar, where Currumbin Creek meets the sea, so a
    // small creek mouth brings the bar-crossing lifejacket rule.
    const currumbin = allQuestions.filter(
      (question) =>
        question.topicId === 'local-gold-coast' &&
        /\bCurrumbin\b/.test(question.question) &&
        /\bdesignated coastal bar\b/.test(question.options[question.correctIndex]) &&
        citesTomsrSchedule(question, 1),
    );
    expect(currumbin.length).toBeGreaterThanOrEqual(1);
    expect(currumbin.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('tests the Tallebudgera Bar on a cabin boat and the Crab Island morning 6 knot limit with Local waters questions', () => {
    // Knowledge base section 19 "Designated coastal bars": TOMSR schedule 1
    // names the Tallebudgera Bar near Burleigh Heads, and on a boat that is
    // not an open boat everyone aged 1 or more in an open area must wear a
    // lifejacket while crossing. "Gazetted speed limits in Gold Coast
    // waters": between Crab Island's western shore and the Hollywell and
    // Runaway Bay foreshore, vessels 8 m and over are held to 6 knots from
    // 8 am to midday only.
    const goldCoast = allQuestions.filter(
      (question) => isLocalWatersQuestion(question) && question.topicId === 'local-gold-coast',
    );
    const tallebudgeraBar = goldCoast.filter(
      (question) =>
        /\bTallebudgera\b/.test(question.question) &&
        citesTomsrSchedule(question, 1) &&
        /\bopen areas?\b/i.test(question.options[question.correctIndex]),
    );
    const crabIsland = goldCoast.filter(
      (question) =>
        /\bCrab Island\b/.test(question.question) &&
        question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference)) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]),
    );
    expect(tallebudgeraBar.length).toBeGreaterThanOrEqual(1);
    expect(crabIsland.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Coomera Island speed limit, which splits at 6.5 m, with a Local waters question', () => {
    // Knowledge base section 19 "Gazetted speed limits in Gold Coast
    // waters": near Coomera Island and the Coomera River south branch, in
    // the waters bounded by the Sovereign Islands, Rat Island, Coomera
    // Island and Paradise Point, the limit is 6 knots for vessels 6.5 m and
    // over and 30 knots for vessels under 6.5 m.
    const coomeraIsland = allQuestions.filter(
      (question) =>
        isLocalWatersQuestion(question) &&
        question.topicId === 'local-gold-coast' &&
        question.citations.some((citation) => /\bschedule of speed limits\b/i.test(citation.reference)) &&
        /\bCoomera Island\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]),
    );
    expect(coomeraIsland.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Nerang River towing hours and 8 m speed limit and the Wave Break Island Australia Day zone with Local waters questions', () => {
    // Knowledge base section 19 "Waterskiing bans": upstream of the Gold
    // Coast Bridge, towing on the Nerang River is allowed between the Capri
    // Bridge and the Bundall Road Bridge, Sorrento, only from 8 am to 4 pm.
    // "Gazetted speed limits in Gold Coast waters": the Nerang River is 6
    // knots for vessels 8 m and over upstream of the Gold Coast Highway
    // Bridge, and a wider 6 knot zone between the mainland foreshore and
    // Wave Break Island applies on 26 January and over the Australia Day
    // long weekend.
    const goldCoast = allQuestions.filter(
      (question) => isLocalWatersQuestion(question) && question.topicId === 'local-gold-coast',
    );
    const citesSpeedLimitSchedule = (question: Question): boolean =>
      question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference));
    const nerangSkiHours = goldCoast.filter(
      (question) =>
        /\bNerang River\b/.test(question.question) &&
        /\b(?:Capri Bridge|Bundall Road Bridge)\b/.test(question.question) &&
        /\b8 am\b/.test(question.options[question.correctIndex]) &&
        /\b4 pm\b/.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /\bsection 18\b/.test(citation.reference)),
    );
    const nerangLargeVesselSpeed = goldCoast.filter(
      (question) =>
        /\bNerang River\b/.test(question.question) &&
        /\b(?:8|9|10|11|12) m(?:etre)?\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]) &&
        citesSpeedLimitSchedule(question),
    );
    const waveBreakAustraliaDay = goldCoast.filter(
      (question) =>
        /\bWave Break Island\b/.test(question.question) &&
        /\b26 January\b/.test(question.options[question.correctIndex]) &&
        /\blong weekend\b/.test(question.options[question.correctIndex]) &&
        citesSpeedLimitSchedule(question),
    );
    expect(nerangSkiHours.length).toBeGreaterThanOrEqual(1);
    expect(nerangLargeVesselSpeed.length).toBeGreaterThanOrEqual(1);
    expect(waveBreakAustraliaDay.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Jacobs Well 8 m speed limit and the Millionaires Row 6 knot limit with Local waters questions', () => {
    // Knowledge base section 19 "Gazetted speed limits in Gold Coast
    // waters": between Jacobs Well and Kangaroo Island the 6 knot limit
    // binds only vessels 8 m and over, so a smaller boat keeps the 40 knot
    // smooth waters limit; Tipplers Passage and the Jumpinpin anchorage
    // known as Millionaires Row are 6 knots for every vessel.
    const goldCoast = allQuestions.filter(
      (question) => isLocalWatersQuestion(question) && question.topicId === 'local-gold-coast',
    );
    const citesSpeedLimitSchedule = (question: Question): boolean =>
      question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference));
    const jacobsWell = goldCoast.filter(
      (question) =>
        /\bJacobs Well\b/.test(question.question) &&
        /\b40 knots?\b/.test(question.options[question.correctIndex]) &&
        citesSpeedLimitSchedule(question),
    );
    const millionairesRow = goldCoast.filter(
      (question) =>
        /\bMillionaires Row\b|\bTipplers Passage\b/.test(question.question) &&
        /\b6 knots?\b/.test(question.options[question.correctIndex]) &&
        citesSpeedLimitSchedule(question),
    );
    expect(jacobsWell.length).toBeGreaterThanOrEqual(1);
    expect(millionairesRow.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Coombabah Lake go slow area, the Currumbin Creek 6 knot limit and the North Wave Break Island anchorage with Local waters questions', () => {
    // Knowledge base section 21 "Moreton Bay Marine Park go slow areas":
    // Coombabah Lake is a go slow area for natural values, where towing a
    // person is a banned motorised water sport, though the Gold Coast
    // waterskiing bans in section 19 do not name it. Section 19 "Gazetted
    // speed limits in Gold Coast waters": Currumbin Creek is 6 knots for
    // every vessel, and the North Wave Break Island anchorage is 6 knots,
    // with lit yellow special mark buoys at its outer corners.
    const goldCoast = allQuestions.filter(
      (question) => isLocalWatersQuestion(question) && question.topicId === 'local-gold-coast',
    );
    const citesSpeedLimitSchedule = (question: Question): boolean =>
      question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference));
    const coombabahLake = goldCoast.filter(
      (question) =>
        /\bCoombabah Lake\b/.test(question.question) &&
        /go slow/i.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /Zoning Plan/.test(citation.reference)),
    );
    const currumbinCreek = goldCoast.filter(
      (question) =>
        /\bCurrumbin Creek\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]) &&
        /every vessel|all vessels/.test(question.options[question.correctIndex]) &&
        citesSpeedLimitSchedule(question),
    );
    const northWaveBreak = goldCoast.filter(
      (question) =>
        /\bWave Break Island\b/.test(question.question) &&
        /\byellow\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]) &&
        citesSpeedLimitSchedule(question),
    );
    expect(coombabahLake.length).toBeGreaterThanOrEqual(1);
    expect(currumbinCreek.length).toBeGreaterThanOrEqual(1);
    expect(northWaveBreak.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Labrador Channel and lower Tallebudgera Creek 6 knot limits with Local waters questions', () => {
    // Knowledge base section 19 "Gazetted speed limits in Gold Coast
    // waters": the Labrador Channel and the water inshore of it at
    // Southport, from the foreshore near Brisbane Road to south of Central
    // Street, are 6 knots for every vessel, every day, unlike the wider
    // Wave Break Island zone that is 6 knots only over Australia Day.
    // Tallebudgera Creek is 6 knots seaward of a line across the creek at
    // the Awoonga Avenue boat ramp, Burleigh Waters, and upstream of a line
    // at Mallawa Drive, Palm Beach.
    const goldCoast = allQuestions.filter(
      (question) => isLocalWatersQuestion(question) && question.topicId === 'local-gold-coast',
    );
    const citesSpeedLimitSchedule = (question: Question): boolean =>
      question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference));
    const labradorChannel = goldCoast.filter(
      (question) =>
        /\bLabrador Channel\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]) &&
        /every vessel|all vessels/.test(question.options[question.correctIndex]) &&
        citesSpeedLimitSchedule(question),
    );
    const tallebudgeraCreek = goldCoast.filter(
      (question) =>
        /\bTallebudgera Creek\b/.test(question.question) &&
        /\bAwoonga Avenue\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]) &&
        citesSpeedLimitSchedule(question),
    );
    expect(labradorChannel.length).toBeGreaterThanOrEqual(1);
    expect(tallebudgeraCreek.length).toBeGreaterThanOrEqual(1);
  });

  it('covers the Sunshine Coast with Local waters questions no mock test form can deal', () => {
    // Knowledge base section 20 "Local waters: Sunshine Coast": region-specific
    // rules the CAT does not test, so every one must sit in Local waters,
    // which no mock test form draws from.
    const sunshineCoast = allQuestions.filter((question) => question.topicId === 'local-sunshine-coast');
    expect(sunshineCoast.length).toBeGreaterThanOrEqual(6);
    expect(sunshineCoast.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('tests the Mooloolah River and Maroochy River speed limits with Local waters questions', () => {
    // Knowledge base section 20 "Gazetted speed limits in Sunshine Coast
    // waters": the Mooloolah River is 6 knots for every vessel downstream of
    // McKenzies Bridge, the Mooloolaba Boat Harbour included, and the Maroochy
    // River is 20 knots from 1,500 m below the Coolum Creek junction to
    // 1,050 m above the David Low Bridge.
    const speedLimitQuestions = allQuestions.filter(
      (question) =>
        isLocalWatersQuestion(question) &&
        question.topicId === 'local-sunshine-coast' &&
        question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference)),
    );
    const mooloolah = speedLimitQuestions.filter(
      (question) =>
        /\bMooloolah River\b/.test(question.question) &&
        /\bMcKenzies Bridge\b/.test(`${question.question} ${question.options[question.correctIndex]}`) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]),
    );
    const maroochy = speedLimitQuestions.filter(
      (question) =>
        /\bMaroochy River\b/.test(question.question) &&
        /\b20 knots\b/.test(question.options[question.correctIndex]),
    );
    expect(mooloolah.length).toBeGreaterThanOrEqual(1);
    expect(maroochy.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Noosa, Maroochy and Caloundra bars as designated coastal bars with Local waters questions', () => {
    // Knowledge base section 20 "Designated coastal bars": TOMSR schedule 1
    // names the Noosa, Maroochy, Mooloolah and Caloundra bars, so crossing
    // any of them brings the bar-crossing lifejacket rule.
    const barQuestions = allQuestions.filter(
      (question) =>
        isLocalWatersQuestion(question) &&
        question.topicId === 'local-sunshine-coast' &&
        citesTomsrSchedule(question, 1) &&
        /\bdesignated coastal bar\b/.test(question.options[question.correctIndex]),
    );
    const untested = ['Noosa', 'Maroochy', 'Caloundra'].filter(
      (bar) =>
        !barQuestions.some(
          (question) =>
            new RegExp(`\\b${bar}\\b`).test(question.question) &&
            new RegExp(`\\b${bar} Bar\\b`).test(question.options[question.correctIndex]),
        ),
    );
    expect(untested).toEqual([]);
  });

  it('tests the Eudlo Creek towing reach and the Bribie Island Bridge restricted water ski area with Local waters questions', () => {
    // Knowledge base section 20 "Waterskiing restrictions": MSQ's restricted
    // water ski areas take in Eudlo Creek except the reach from 50 m to
    // 1,500 m upstream of the Fishermans Road public boat ramp, where a boat
    // no longer than 6.4 m may tow on a single line, and the waters within
    // 50 m north or south of the Bribie Island Bridge at Bellara.
    const restrictedAreaQuestions = allQuestions.filter(
      (question) =>
        isLocalWatersQuestion(question) &&
        question.topicId === 'local-sunshine-coast' &&
        question.citations.some((citation) => /\brestricted water ski areas\b/.test(citation.reference)),
    );
    const eudloCreek = restrictedAreaQuestions.filter(
      (question) =>
        /\bEudlo Creek\b/.test(question.question) && /\b6\.4\b/.test(question.options[question.correctIndex]),
    );
    const bribieBridge = restrictedAreaQuestions.filter(
      (question) =>
        /\bBribie Island Bridge\b/.test(question.question) &&
        /\brestricted water ski area\b/i.test(question.options[question.correctIndex]),
    );
    expect(eudloCreek.length).toBeGreaterThanOrEqual(1);
    expect(bribieBridge.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Maroochy River 20 knot reach being closed to towing and the 6 knot limit off Cotton Tree with Local waters questions', () => {
    // Knowledge base section 20: MSQ's restricted water ski areas include the
    // Maroochy River from 1,500 m below the Coolum Creek junction to 1,050 m
    // above the David Low Bridge, the same reach the MSQ schedule of speed
    // limits makes 20 knots, and the schedule makes the signed waters between
    // the Picnic Point boat ramp, Channel and Goat islands and the most
    // downstream groyne at Cotton Tree 6 knots for every vessel.
    const sunshineCoastQuestions = allQuestions.filter(
      (question) => isLocalWatersQuestion(question) && question.topicId === 'local-sunshine-coast',
    );
    const maroochyReachTowing = sunshineCoastQuestions.filter(
      (question) =>
        /\bMaroochy River\b/.test(question.question) &&
        /\bDavid Low Bridge\b/.test(question.question) &&
        /\brestricted water ski area\b/i.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /\brestricted water ski areas\b/.test(citation.reference)),
    );
    const cottonTree = sunshineCoastQuestions.filter(
      (question) =>
        /\bCotton Tree\b/.test(question.question) &&
        /\b6 knots\b/.test(question.options[question.correctIndex]) &&
        /every vessel|all vessels/.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /\bschedule of speed limits\b/.test(citation.reference)),
    );
    expect(maroochyReachTowing.length).toBeGreaterThanOrEqual(1);
    expect(cottonTree.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the Bribie Island freestyling ban south of Wrights Creek and the lower Noosa River 20 knot limit outside the holidays with Local waters questions', () => {
    // Knowledge base section 20: section 19 of the Waterways Management
    // Regulation bans freestyling, surfing and wave jumping within 100 m of
    // Bribie Island's shore south of Wrights Creek, and MSQ's schedule of
    // speed limits makes the lower Noosa River downstream of a line from the
    // eastern side of Sheep Island to Noosa North Shore 20 knots, with the
    // holiday 6 knot limit on top only from 1 December to 31 January and at
    // Easter.
    const sunshineCoastQuestions = allQuestions.filter(
      (question) => isLocalWatersQuestion(question) && question.topicId === 'local-sunshine-coast',
    );
    const bribieFreestyle = sunshineCoastQuestions.filter(
      (question) =>
        /\bWrights Creek\b/.test(question.question) &&
        /freestyl|wave jump/i.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /section 19/.test(citation.reference)),
    );
    const noosaLowerRiver = sunshineCoastQuestions.filter(
      (question) =>
        /\bSheep Island\b/.test(question.question) &&
        /\bNovember\b/.test(question.question) &&
        /\b20 knots\b/.test(question.options[question.correctIndex]) &&
        question.citations.some((citation) => /schedule of speed limits/.test(citation.reference)),
    );
    expect(bribieFreestyle.length).toBeGreaterThanOrEqual(1);
    expect(noosaLowerRiver.length).toBeGreaterThanOrEqual(1);
  });

  it('never teaches a repealed waterways management plan as current', () => {
    // Knowledge base sections 19 and 20: the Transport Infrastructure
    // (Waterways Management) Regulation 2012 repealed the Gold Coast and
    // Sunshine Coast waterways management plans. Explanations and
    // distractors may still name the old plans; nothing taught as true may.
    const repealedPlan = /waterways management plan/i;
    const taught = [
      ...allQuestions.map((question) => ({ from: question.id, text: question.options[question.correctIndex] })),
      ...STUDY_PATH.flatMap((lesson) =>
        lesson.points.flatMap((point) => [point.text, point.source].map((text) => ({ from: lesson.topicId, text }))),
      ),
      ...topics.flatMap((topic) => [topic.summary, ...topic.sourceRefs].map((text) => ({ from: topic.id, text }))),
    ];
    expect(taught.filter(({ text }) => repealedPlan.test(text))).toEqual([]);
  });

  it('never teaches a lifejacket rule current law replaced as current', () => {
    // The check itself (see replacedLifejacketRules), first on each
    // replaced rule as the workbook taught it, then on current law that
    // names the same things.
    expect(replacedLifejacketRules('Old PFD Type 1, 2 and 3 jackets still count while in good condition.')).toEqual([
      'old PFD types or standards still count',
    ]);
    expect(replacedLifejacketRules('A boat with a level flotation statement and grab rails needs no lifejackets in a river.')).toEqual([
      'level flotation or grab rails excuse carrying lifejackets',
    ]);
    expect(
      replacedLifejacketRules('Leave the lifejackets ashore in rivers and creeks, because level flotation replaces them.'),
    ).toEqual(['level flotation or grab rails excuse carrying lifejackets']);
    expect(replacedLifejacketRules('Children under 12 must wear a lifejacket in an open boat under 4.8 m.')).toEqual([
      "children's wear rule limited to open boats under 4.8 m",
    ]);
    expect(
      replacedLifejacketRules('Children under 12 must wear a lifejacket on an open boat under 4.8m, day or night.'),
    ).toEqual(["children's wear rule limited to open boats under 4.8 m"]);
    expect(
      replacedLifejacketRules('Everyone in an open boat under 4.8 m must wear a lifejacket when crossing a coastal bar.'),
    ).toEqual(['bar crossing wear rule limited to open boats under 4.8 m']);
    const currentLaw = [
      'Since 1 September 2025 only AS 4758 lifejackets count. Old PFD Type 1, 2 and 3 jackets no longer do.',
      'Stay aboard and bail, because the swamped boat floats level and resists capsize.',
      'Children aged 1 to under 12 wear one on an open boat of any length.',
      'Open boat under 4.8 m by day with only one person aged 12 or older aboard: that person wears one, and so does every child aged 1 to under 12.',
      'Open boat under 4.8 m at night: everyone aged 1 or older, children included, wears one.',
      'Crossing a designated coastal bar: everyone aged 1 or older on an open boat of any length.',
      'Only the children, because the boat is over 4.8 metres.',
    ];
    for (const text of currentLaw) expect(replacedLifejacketRules(text), text).toEqual([]);
    // What the app teaches as true. Explanations and distractors are not
    // checked: they may name the old rules to warn against them.
    const taught = [
      ...allQuestions.map((question) => ({ from: question.id, text: question.options[question.correctIndex] })),
      ...STUDY_PATH.flatMap((lesson) => lesson.points.map((point) => ({ from: lesson.topicId, text: point.text }))),
      ...PRACTICAL_DAY.flatMap((section) =>
        section.groups.flatMap((group) => group.items.map((item) => ({ from: section.id, text: item.text }))),
      ),
      ...topics.map((topic) => ({ from: topic.id, text: topic.summary })),
    ];
    const problems = taught.flatMap(({ from, text }) =>
      replacedLifejacketRules(text).map((rule) => `${from}: '${text}' teaches ${rule}`),
    );
    expect(problems).toEqual([]);
  });

  it('tags every question from the vocabulary', () => {
    const vocabulary = new Set<string>(TAG_VOCABULARY);
    for (const question of allQuestions) {
      expect(question.tags && question.tags.length, question.id).toBeTruthy();
      for (const tag of question.tags!) {
        expect(vocabulary.has(tag), `${question.id} tag '${tag}'`).toBe(true);
      }
    }
  });

  it('cites a source for every question', () => {
    for (const question of allQuestions) {
      expect(question.citations.length, question.id).toBeGreaterThan(0);
    }
  });

  it('links every legislation citation naming a section or schedule to it (see the authoring guide)', () => {
    const misdirected: string[] = [];
    let linked = 0;
    for (const question of allQuestions) {
      for (const citation of question.citations) {
        const url = new URL(citation.url);
        const cited = citation.reference.match(/\b(section|schedule)s? (\d+[A-Z]?)\b/);
        if (url.hostname !== 'www.legislation.qld.gov.au' || cited === null) continue;
        const actUrl = `${url.origin}${url.pathname}`;
        const expected = provisionUrl(actUrl, cited[1] as 'section' | 'schedule', cited[2]);
        if (citation.url === expected) linked += 1;
        else misdirected.push(`${question.id}: ${citation.reference} links to ${citation.url}, not ${expected}`);
      }
    }
    expect(misdirected).toEqual([]);
    expect(linked).toBeGreaterThan(0);
  });

  it('cites the TOMSR provisions that set the towing, registration and Lake Wivenhoe facts', () => {
    // TOMSR s83 is the speed limit for wash and s26 the application of
    // registration requirements, so neither sets these questions' facts:
    // towing is s60 (no unlicensed driver), s81 (30 metres) and s199
    // (observer); registration symbols s37; transfer of registration s158.
    const regulation = 'Transport Operations (Marine Safety) Regulation 2016';
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const wrongSections = [
      'ops-lic-towing-skier',
      'ops-reg-symbols-display',
      'ops-reg-planing-height',
      'ops-reg-transfer-14-days',
      'pwctow-tow-observer-required',
      'pwctow-tow-driver-lookout',
      'pwctow-tow-near-others',
      'pwctow-tow-drop-off-shore',
      'pwctow-tow-with-pwc',
    ].flatMap((id) => {
      const question = byId.get(id);
      expect(question, id).toBeDefined();
      return question!.citations
        .filter((citation) => citation.reference.startsWith(regulation) && /\bsections? (83|26)\b/.test(citation.reference))
        .map((citation) => `${id}: ${citation.reference}`);
    });
    expect(wrongSections).toEqual([]);
    for (const id of ['local-wivenhoe-pwc', 'local-wivenhoe-allowed']) {
      const question = byId.get(id);
      expect(question, id).toBeDefined();
      const schedule5 = question!.citations.filter((citation) => citation.reference.startsWith(`${regulation}, schedule 5 `));
      expect(schedule5.map((citation) => citation.url), id).toEqual([provisionUrl(TOMSR_URL, 'schedule', '5')]);
    }
  });

  it('never tests an indexed amount (see the authoring guide)', () => {
    for (const question of allQuestions) {
      const texts = [question.question, ...question.options, question.explanation, JSON.stringify(question.scene)];
      for (const text of texts) {
        expect(statesIndexedAmount(text), `${question.id}: '${text.slice(0, 60)}'`).toBe(false);
      }
    }
  });

  it('never shows a number in a scene that only the correct option states (see the authoring guide)', () => {
    // The check itself, on the authoring guide's examples: a ring labelled
    // 30 m gives the answer away on a question that asks the distance, but
    // not on one that states the distance and asks the speed; a badge
    // CH 16 gives away a which-channel answer; a number a wrong option also
    // states gives nothing away; and whole tokens never match a part, so 5
    // is not 50 and 0.5 is not 0.05.
    const example = (question: string, options: string[], layout: Layout) => ({
      question,
      options,
      correctIndex: 0,
      scene: { id: 'example', title: 'Example', layout, vessels: [] },
    });
    const ring = (label: string): Layout => ({
      kind: 'openWater',
      width: 110,
      height: 95,
      features: [{ kind: 'distanceRing', id: 'ring', around: { x: 0, y: 0 }, radius: 30, label }],
    });
    const card = (label: string, badge: string): Layout => ({ kind: 'card', icon: 'radio', label, badge });
    expect(
      sceneGiveaways(example('Within what distance of a moored boat must you slow down?', ['30 metres.', '60 metres.', '10 metres.'], ring('30 m'))),
    ).toEqual([{ text: '30 m', number: '30' }]);
    expect(
      sceneGiveaways(example('What is the maximum speed within 30 metres of a moored boat?', ['6 knots.', '10 knots.', '4 knots.'], ring('30 m'))),
    ).toEqual([]);
    expect(
      sceneGiveaways(example('Which channel do you call for help on?', ['VHF channel 16.', 'VHF channel 22.', 'VHF channel 67.'], card('Marine radio', 'CH 16'))),
    ).toEqual([{ text: 'CH 16', number: '16' }]);
    expect(
      sceneGiveaways(example('Within what distance must you slow down?', ['30 metres.', '30 metres, but only by day.', '60 metres.'], ring('30 m'))),
    ).toEqual([]);
    expect(sceneGiveaways(example('How far off must you stay?', ['50 metres.', '100 metres.', '200 metres.'], ring('5 m')))).toEqual([]);
    expect(
      sceneGiveaways(example('How wide is the smooth waters strip?', ['0.5 nautical miles.', '1 nautical mile.', '2 nautical miles.'], card('Water limits', '0.05'))),
    ).toEqual([]);
    const problems = allQuestions.flatMap((question) =>
      sceneGiveaways(question).map(({ text, number }) => `${question.id}: scene text '${text}' gives away ${number}`),
    );
    expect(problems).toEqual([]);
  });

  it('uses no em dash or en dash (see the authoring guide)', () => {
    const dash = /[\u2013\u2014]/;
    const problems: string[] = [];
    for (const question of allQuestions) {
      const texts = [
        question.question,
        ...question.options,
        question.explanation,
        ...question.citations.map((citation) => citation.reference),
        question.scene.title,
        ...drawnSceneText(question.scene),
      ];
      for (const text of texts) if (dash.test(text)) problems.push(`${question.id}: '${text}'`);
    }
    expect(problems).toEqual([]);
  });

  it('teaches the EPIRB carriage rule as two conditions that must both hold', () => {
    // TOMSR Part 2: an EPIRB is required only beyond smooth and partially
    // smooth waters AND more than 2 nautical miles from land. A sentence
    // that sets that requirement names partially smooth waters (in the
    // sentence or earlier in the same text, for "That is where ..."), and
    // never offers the 2 nm distance as an alternative condition.
    // Distractors are not checked: they may hold the misconception.
    const epirb = /\bepirb/i;
    const carriageCondition = /\bsmooth\b|\b2 (?:nautical miles?|nm) (?:from|of) land\b/i;
    const partiallySmooth = /partially smooth/i;
    const distanceAlone = /\b(?:or|any ?time|anywhere|whenever)(?: you are| when| if| operating)? (?:more than|beyond|over) 2 (?:nautical miles?|nm)\b/i;
    const problems: string[] = [];
    for (const question of allQuestions) {
      const texts = [
        { text: question.options[question.correctIndex], aboutEpirb: epirb.test(question.question) },
        { text: question.explanation, aboutEpirb: false },
      ];
      for (const { text, aboutEpirb } of texts) {
        const sentences = text.split(/(?<=[.!?])\s+/);
        sentences.forEach((sentence, index) => {
          if (!(aboutEpirb || epirb.test(sentence)) || !carriageCondition.test(sentence)) return;
          const soFar = sentences.slice(0, index + 1).join(' ');
          if (!partiallySmooth.test(soFar)) problems.push(`${question.id} drops partially smooth waters: '${sentence}'`);
          if (distanceAlone.test(sentence)) problems.push(`${question.id} makes 2 nm a condition on its own: '${sentence}'`);
        });
      }
    }
    expect(problems).toEqual([]);
  });

  it('teaches that the 0.05 limit binds a boat in navigation, not one tied up at its berth', () => {
    // TORUM Act s79(11)(e) (rule-corrections.md "When the 0.05 limit binds
    // on a boat"): the drink driving offences apply to a person in charge
    // of a vessel that is being used, or is apparently about to be used, in
    // navigation. A boat anchored partway through a trip still is; a boat
    // tied up at its berth that nobody is about to take out is not. So the
    // berth question answers no, the anchor question answers yes, and
    // nothing taught as true says the limit applies at all times.
    // Distractors are not checked: they may hold the misconception.
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const berth = byId.get('ops-al-marina-berth')!;
    expect(berth.options[berth.correctIndex]).toMatch(/^No\b.*\bberth\b.*\bnobody is about to take it out\./);
    expect(berth.explanation).toMatch(/\bbeing used, or is apparently about to be used, in navigation\b/);
    const anchor = byId.get('ops-al-at-anchor')!;
    expect(anchor.options[anchor.correctIndex]).toMatch(/^Yes\b/);
    expect(anchor.explanation).toMatch(/\bin navigation\b/);

    const alcohol = /\b0\.05\b|\balcohol\b|\bdrink/i;
    const atAllTimes = /\bat all times\b|\bapplies (?:always|everywhere)\b/i;
    const taught = [
      ...allQuestions.flatMap((question) => [
        { from: question.id, text: question.options[question.correctIndex], aboutAlcohol: alcohol.test(question.question) },
        { from: question.id, text: question.explanation, aboutAlcohol: false },
      ]),
      ...STUDY_PATH.flatMap((lesson) =>
        lesson.points.map((point) => ({ from: lesson.topicId, text: point.text, aboutAlcohol: lesson.topicId === 'alcohol' })),
      ),
    ];
    const problems = taught.flatMap(({ from, text, aboutAlcohol }) =>
      text
        .split(/(?<=[.!?])\s+/)
        .filter((sentence) => (aboutAlcohol || alcohol.test(sentence)) && atAllTimes.test(sentence))
        .map((sentence) => `${from} says the limit applies at all times: '${sentence}'`),
    );
    expect(problems).toEqual([]);
  });

  it('never teaches an anchor scope below 5 to 1 as enough', () => {
    // Knowledge base section 9 "Scope": 5 to 1 in normal conditions and
    // up to 8 to 1 in extreme conditions. Distractors are not checked:
    // they may hold the 3 to 1 misconception.
    const shortScope = /\b3 ?(?:to|:) ?1\b|\b3 to 5 times\b/i;
    const problems = allQuestions
      .filter((question) => question.topicId === 'anchoring')
      .flatMap((question) =>
        [question.options[question.correctIndex], question.explanation]
          .filter((text) => shortScope.test(text))
          .map((text) => `${question.id}: '${text}'`),
      );
    expect(problems).toEqual([]);
  });

  it('tests the towed person lifejacket and recovering a skier with the engine stopped', () => {
    // Knowledge base section 15 "Waterskiing and towing rules": the towed
    // person wears a level 50, 50S or 100 lifejacket, and skiers are
    // recovered with the engine stopped. Statewide workbook content the CAT
    // may test, so none of it may sit in Local waters.
    const towing = allQuestions.filter((question) => question.topicId === 'towing');
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const lifejacket = towing.filter(
      (question) =>
        /\b(?:skiers?|tubes?|towed (?:person|people))\b/i.test(question.question) &&
        /\blevel 50\b/.test(correctOption(question)),
    );
    expect(lifejacket.length).toBeGreaterThanOrEqual(1);
    const recovery = towing.filter((question) =>
      /\bengine (?:stopped|off)\b|\bstop (?:the|your) engine\b/i.test(correctOption(question)),
    );
    expect(recovery.length).toBeGreaterThanOrEqual(1);
    expect([...lifejacket, ...recovery].filter(isLocalWatersQuestion).map((question) => question.id)).toEqual([]);
  });

  it('tests the general safety obligation, 6 knots in harbours and marinas, and passing a cable ferry', () => {
    // Knowledge base section 3 "The general safety obligation (GSO)" and
    // "Speed and distance rules": the owner and master must keep the boat
    // safe and operate it safely; 6 knots in harbours and marinas, signed or
    // not; and within 100 m of a cable ferry, slow to 6 knots, sound one long
    // blast and pass astern. Statewide workbook content the CAT may test, so
    // only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const obligation = statewide.filter(
      (question) =>
        /general safety obligation/i.test(question.question) || /general safety obligation/i.test(correctOption(question)),
    );
    expect(obligation.length).toBeGreaterThanOrEqual(1);
    const marina = statewide.filter(
      (question) =>
        question.topicId === 'speed-distance' &&
        /\b(?:marina|harbour)\b/i.test(question.question) &&
        /\b6 knots\b/.test(correctOption(question)),
    );
    expect(marina.length).toBeGreaterThanOrEqual(1);
    const cableFerry = statewide.filter(
      (question) =>
        /\bcable ferry\b/i.test(question.question) && /\b100 (?:m|metres)\b/.test(correctOption(question)),
    );
    expect(cableFerry.length).toBeGreaterThanOrEqual(1);
  });

  it('tests picking up a mooring, berthing into the tide, wheel steering and streaming a drogue', () => {
    // Knowledge base section 12 "Berthing, mooring, lines": approach a
    // mooring slowly into the stronger of wind or tide; "Wind, tide and
    // steering effects": berth heading into the stream; "Hulls and
    // propulsion": wheel steer an outboard above about 25 horsepower; and
    // section 9 "Anchor types": a drogue from the bow holds a disabled boat
    // into the waves. Statewide workbook content the CAT may test, so only
    // questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const handling = statewide.filter((question) => question.topicId === 'boat-handling');
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const mooring = handling.filter(
      (question) => /\bmooring\b/i.test(question.question) && /\b(?:wind|tide)\b/i.test(correctOption(question)),
    );
    expect(mooring.length).toBeGreaterThanOrEqual(1);
    const berthing = handling.filter(
      (question) =>
        !mooring.includes(question) &&
        /\b(?:berth|alongside|jetty|pontoon|wharf)\b/i.test(question.question) &&
        /\b(?:tide|stream|current)\b/i.test(correctOption(question)),
    );
    expect(berthing.length).toBeGreaterThanOrEqual(1);
    const steering = handling.filter(
      (question) =>
        (/\btiller\b/i.test(question.question) || /\btiller\b/i.test(correctOption(question))) &&
        /\bwheel\b/i.test(correctOption(question)),
    );
    expect(steering.length).toBeGreaterThanOrEqual(1);
    const drogue = statewide.filter((question) => /\b(?:drogue|sea anchor)\b/i.test(correctOption(question)));
    expect(drogue.length).toBeGreaterThanOrEqual(1);
  });

  it('tests winds around highs and lows, squalls, pressure and tide heights, and charted overhead clearances', () => {
    // Knowledge base section 10 "Reading a weather map": wind flows
    // anticlockwise out of a high and clockwise into a low; "Wind and
    // waves": in a sudden squall keep the bow into or slightly off the
    // wind; "Tides": low pressure raises the actual sea level, and charted
    // overhead clearances are measured above highest astronomical tide.
    // Statewide workbook content the CAT may test, so only questions
    // outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const weather = statewide.filter((question) => question.topicId === 'weather');
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const highsAndLows = weather.filter(
      (question) =>
        /\b(?:high|low)\b/i.test(question.question) && /\b(?:anti)?clockwise\b/i.test(correctOption(question)),
    );
    expect(highsAndLows.length).toBeGreaterThanOrEqual(1);
    const squall = weather.filter(
      (question) => /\bsquall\b/i.test(question.question) && /\bbow\b/i.test(correctOption(question)),
    );
    expect(squall.length).toBeGreaterThanOrEqual(1);
    const pressure = statewide.filter(
      (question) =>
        question.topicId === 'tides-bars' &&
        (/\b(?:low|high) pressure\b/i.test(question.question) ||
          /\b(?:low|high) pressure\b/i.test(correctOption(question))),
    );
    expect(pressure.length).toBeGreaterThanOrEqual(1);
    const clearance = statewide.filter((question) =>
      /\bhighest astronomical tide\b|\bHAT\b/.test(correctOption(question)),
    );
    expect(clearance.length).toBeGreaterThanOrEqual(1);
  });

  it('tests fighting a fire afloat, abandoning a burning boat, an LPG leak and the gas and cooking oil fire classes', () => {
    // Knowledge base section 13 "Fire": turn so the wind carries the
    // flames outboard; leave a burning boat, or approach one, from
    // windward; the LPG emergency drill; and section 4 "Fire fighting
    // equipment": C combustible gases such as LPG, F cooking oils and fats.
    // Statewide workbook content the CAT may test, so only questions
    // outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const fightingFire = statewide.filter(
      (question) =>
        (question.topicId === 'emergencies' || question.topicId === 'fire-safety') &&
        /\bfire\b/i.test(question.question) &&
        /\bwind\b/i.test(correctOption(question)),
    );
    expect(fightingFire.length).toBeGreaterThanOrEqual(1);
    const abandoning = statewide.filter(
      (question) =>
        /\b(?:abandon\w*|burning)\b/i.test(question.question) &&
        /\b(?:windward|upwind)\b/i.test(correctOption(question)),
    );
    expect(abandoning.length).toBeGreaterThanOrEqual(1);
    const fireSafety = statewide.filter((question) => question.topicId === 'fire-safety');
    const gasLeak = fireSafety.filter(
      (question) =>
        (/\b(?:LPG|gas)\b/i.test(question.question) || /\b(?:LPG|gas)\b/i.test(correctOption(question))) &&
        /\bvalves?\b/i.test(correctOption(question)) &&
        /\bswitch(?:es)?\b/i.test(correctOption(question)),
    );
    expect(gasLeak.length).toBeGreaterThanOrEqual(1);
    const fireClass = fireSafety.filter((question) => /\bclass [CF]\b/i.test(correctOption(question)));
    expect(fireClass.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the VHF operator certificate, why a phone is no substitute for marine radio, and who listens on 27 MHz', () => {
    // Knowledge base section 14 "Radio equipment": VHF operators must hold
    // an operating certificate; most volunteer marine rescue groups monitor
    // 27 MHz channel 88 but larger ships do not listen on 27 MHz; and
    // "Mobile phones": nearby boats cannot hear a phone call, rescuers
    // cannot direction-find it and it gets no distress priority. Statewide
    // workbook content the CAT may test, so only questions outside Local
    // waters count.
    const distress = allQuestions.filter(
      (question) => question.topicId === 'distress' && !isLocalWatersQuestion(question),
    );
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const certificate = distress.filter(
      (question) => /\bVHF\b/.test(question.question) && /\bcertificate\b/i.test(correctOption(question)),
    );
    expect(certificate.length).toBeGreaterThanOrEqual(1);
    const phone = distress.filter(
      (question) =>
        (/\b(?:mobile|phone)\b/i.test(question.question) || /\b(?:mobile|phone)\b/i.test(correctOption(question))) &&
        /\b(?:hear|direction-find\w*|priority)\b/i.test(correctOption(question)),
    );
    expect(phone.length).toBeGreaterThanOrEqual(1);
    const twentySeven = distress.filter(
      (question) =>
        (/\b27 MHz\b/.test(question.question) || /\b27 MHz\b/.test(correctOption(question))) &&
        /\bships?\b/i.test(correctOption(question)),
    );
    expect(twentySeven.length).toBeGreaterThanOrEqual(1);
  });

  it('tests marine stings, blue-ringed octopus bites, righting a capsized dinghy and infant CPR', () => {
    // Knowledge base section 13 "Cold water, survival and first aid": flood
    // a box jellyfish or irukandji sting with vinegar; a firm pressure
    // bandage over the whole limb for blue-ringed octopus or cone shell
    // venom; infants under 1 get two fingers; and "Capsize": right a small
    // dinghy by gripping the keel. Statewide workbook content the CAT may
    // test, so only questions outside Local waters count.
    const emergencies = allQuestions.filter(
      (question) => question.topicId === 'emergencies' && !isLocalWatersQuestion(question),
    );
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const vinegar = emergencies.filter((question) => /\bvinegar\b/i.test(correctOption(question)));
    expect(vinegar.length).toBeGreaterThanOrEqual(1);
    const venom = emergencies.filter(
      (question) =>
        /\b(?:blue-ringed octopus|cone shell)\b/i.test(question.question) &&
        /\bpressure bandage\b/i.test(correctOption(question)),
    );
    expect(venom.length).toBeGreaterThanOrEqual(1);
    const righting = emergencies.filter(
      (question) => /\b(?:capsiz\w*|dinghy)\b/i.test(question.question) && /\bkeel\b/i.test(correctOption(question)),
    );
    expect(righting.length).toBeGreaterThanOrEqual(1);
    const infantCpr = emergencies.filter(
      (question) => /\b(?:infant|baby)\b/i.test(question.question) && /\bfingers\b/i.test(correctOption(question)),
    );
    expect(infantCpr.length).toBeGreaterThanOrEqual(1);
    const lesson = STUDY_PATH.find((candidate) => candidate.topicId === 'emergencies');
    expect(lesson?.points.some((point) => /\bvinegar\b/i.test(point.text))).toBe(true);
  });

  it('tests first aid for burns, shock, severe bleeding and heat exhaustion', () => {
    // Knowledge base section 13 "Cold water, survival and first aid": cool a
    // burn with clean fresh water for up to 20 minutes; lay a person in
    // shock down, keep them warm and raise the feet about 30 cm; direct
    // pressure and elevation for bleeding; and shade, cool sponging,
    // fanning, frequent water and 000 for heat exhaustion. Statewide
    // workbook content, so only questions outside Local waters count.
    const emergencies = allQuestions.filter(
      (question) => question.topicId === 'emergencies' && !isLocalWatersQuestion(question),
    );
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const burn = emergencies.filter(
      (question) =>
        /\bburn(?:s|ed|t)?\b/i.test(question.question) &&
        /\bfresh water\b/i.test(correctOption(question)) &&
        /\b20 minutes\b/.test(correctOption(question)),
    );
    expect(burn.length).toBeGreaterThanOrEqual(1);
    const shock = emergencies.filter(
      (question) => /\bshock\b/i.test(question.question) && /\b(?:feet|legs)\b/i.test(correctOption(question)),
    );
    expect(shock.length).toBeGreaterThanOrEqual(1);
    const bleeding = emergencies.filter(
      (question) => /\bbleed/i.test(question.question) && /\bpress/i.test(correctOption(question)),
    );
    expect(bleeding.length).toBeGreaterThanOrEqual(1);
    const heatExhaustion = emergencies.filter(
      (question) => /\bheat exhaustion\b/i.test(question.question) && /\bshade\b/i.test(correctOption(question)),
    );
    expect(heatExhaustion.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the main causes of breakdown, engine servicing and flushing, and replacing worn anodes', () => {
    // Knowledge base section 11 "Boat and equipment checks": the major
    // causes of breakdown at sea are fuel shortage or contamination,
    // mechanical failure and battery failure; and routine maintenance:
    // service the engine at least yearly or every 100 hours, flush it with
    // fresh water after every salt water use, and replace sacrificial
    // anodes worn to less than 60 percent of original size. Statewide
    // workbook content the CAT may test, so only questions outside Local
    // waters count.
    const planning = allQuestions.filter(
      (question) => question.topicId === 'planning' && !isLocalWatersQuestion(question),
    );
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const breakdown = planning.filter(
      (question) =>
        /\bbreak ?downs?\b/i.test(question.question) &&
        /\bfuel\b/i.test(correctOption(question)) &&
        /\bmechanical\b/i.test(correctOption(question)) &&
        /\bbatter(?:y|ies)\b/i.test(correctOption(question)),
    );
    expect(breakdown.length).toBeGreaterThanOrEqual(1);
    const anode = planning.filter(
      (question) =>
        (/\banodes?\b/i.test(question.question) || /\banodes?\b/i.test(correctOption(question))) &&
        /\b60 percent\b/.test(correctOption(question)),
    );
    expect(anode.length).toBeGreaterThanOrEqual(1);
    const engineCare = planning.filter(
      (question) => /\b100 hours\b/.test(correctOption(question)) || /\bfresh water\b/i.test(correctOption(question)),
    );
    expect(engineCare.length).toBeGreaterThanOrEqual(1);
    const lesson = STUDY_PATH.find((candidate) => candidate.topicId === 'planning');
    expect(lesson?.points.some((point) => /\banodes?\b/i.test(point.text))).toBe(true);
  });

  it('tests two sailing boats meeting: wind on different sides, wind on the same side, and an unknown tack', () => {
    // Knowledge base section 6 "Sailing boat rules": with the wind on
    // different sides the boat with the wind on its port side gives way;
    // with the wind on the same side the windward boat keeps clear of the
    // leeward boat; and a port tack boat that cannot tell which tack a boat
    // to windward is on keeps clear. Statewide content the CAT may test, so
    // only questions outside Local waters count.
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const sailMeetsSail = allQuestions.filter(
      (question) =>
        question.topicId === 'give-way-sail' &&
        !isLocalWatersQuestion(question) &&
        question.citations.some((citation) => /^COLREGS, rule 12\b/.test(citation.reference)),
    );
    const mentions = (question: Question, pattern: RegExp): boolean =>
      pattern.test(question.question) || pattern.test(correctOption(question));
    expect(sailMeetsSail.filter((question) => mentions(question, /\bport\b/i)).length).toBeGreaterThanOrEqual(1);
    expect(sailMeetsSail.filter((question) => mentions(question, /\bwindward\b/i)).length).toBeGreaterThanOrEqual(1);
    expect(sailMeetsSail.length).toBeGreaterThanOrEqual(3);
  });

  it('tests PWC registration symbols, marking a tender, medicines afloat and judging 30 m', () => {
    // Four study path key points no other question checked. Knowledge base
    // section 2 "Registration symbols and labels" (PWC: both sides, at
    // least 100 mm, legible from 30 m) and "Tenders" (the word "tender" and
    // the primary boat's symbols at least 75 mm high on the exterior; never
    // the superseded signalling light); section 3 "Alcohol and drugs"
    // (medicines such as seasickness tablets count as drugs and cause
    // drowsiness, worse with alcohol) and "Speed and distance rules" (30 m
    // is about ten lengths of a 3 m boat, or five of a 6 m boat).
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const expectations: { id: string; topicId: string; facts: RegExp[] }[] = [
      {
        id: 'lesson-gaps-pwc-symbols',
        topicId: 'registration',
        facts: [/\bboth sides\b/i, /\b100 millimetres\b/, /\blegible from 30 metres\b/],
      },
      {
        id: 'lesson-gaps-tender-marking',
        topicId: 'registration',
        facts: [/"tender"/, /\bregistration symbols\b/, /\b75 millimetres\b/, /\boutside\b/],
      },
      {
        id: 'lesson-gaps-medicines',
        topicId: 'alcohol',
        facts: [/\bdrug\b/i, /\bdrowsy\b/i, /\balcohol makes that worse\b/i],
      },
      {
        id: 'lesson-gaps-judging-30-metres',
        topicId: 'speed-distance',
        facts: [/\bten lengths of a 3 metre boat\b/, /\bfive lengths of a 6 metre boat\b/],
      },
    ];
    for (const { id, topicId, facts } of expectations) {
      const question = byId.get(id);
      expect(question, id).toBeDefined();
      expect(question!.topicId, id).toBe(topicId);
      expect(isLocalWatersQuestion(question!), id).toBe(false);
      const correctOption = question!.options[question!.correctIndex];
      for (const fact of facts) expect(correctOption, `${id} states ${fact}`).toMatch(fact);
    }
    expect(byId.get('lesson-gaps-medicines')!.question).toMatch(/\bseasickness\b/i);
    expect(byId.get('lesson-gaps-pwc-symbols')!.tags).toContain('pwc');
    const tender = byId.get('lesson-gaps-tender-marking')!;
    expect(tender.options[tender.correctIndex]).not.toMatch(/\blight\b/i);
  });

  it('tests which boats carry an Australian Builders Plate and basic versus level flotation', () => {
    // Knowledge base section 2 "Australian Builders Plate (ABP) and
    // flotation": new recreational craft made in or imported into
    // Queensland since September 2006 display the plate; basic flotation
    // lets the people aboard cling to the floating hull, and level flotation
    // lets them stay aboard and bail. Rule corrections "Level flotation
    // exemption removed (1 June 2024)": level flotation never excuses
    // carrying lifejackets, so that may only be a wrong option.
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const expectations: { id: string; facts: RegExp[] }[] = [
      {
        id: 'plate-flotation-which-boats',
        facts: [/\bmade in or imported into Queensland\b/, /\bsince September 2006\b/],
      },
      { id: 'plate-flotation-basic', facts: [/\bcling to the hull\b/i, /\bstill floats\b/] },
      { id: 'plate-flotation-level', facts: [/\bstay aboard and bail\b/i, /\bfloats level\b/, /\bresists capsize\b/] },
    ];
    for (const { id, facts } of expectations) {
      const question = byId.get(id);
      expect(question, id).toBeDefined();
      expect(question!.topicId, id).toBe('registration');
      expect(isLocalWatersQuestion(question!), id).toBe(false);
      const correctOption = question!.options[question!.correctIndex];
      for (const fact of facts) expect(correctOption, `${id} states ${fact}`).toMatch(fact);
      expect(correctOption, `${id} never excuses lifejackets`).not.toMatch(/\blife ?jackets?\b/i);
    }
    expect(byId.get('plate-flotation-which-boats')!.question).toMatch(/\bAustralian Builders Plate\b/);
    expect(byId.get('plate-flotation-basic')!.question).toMatch(/\bbasic flotation\b/);
    const level = byId.get('plate-flotation-level')!;
    expect(level.question).toMatch(/\blevel flotation\b/);
    const oldExemption = level.options.findIndex((option) => /\blifejackets\b/.test(option));
    expect(oldExemption).toBeGreaterThanOrEqual(0);
    expect(oldExemption).not.toBe(level.correctIndex);
    const lesson = STUDY_PATH.find((candidate) => candidate.topicId === 'registration');
    expect(lesson?.points.some((point) => /\bbuilders plate\b/i.test(point.text) && /\bflotation\b/i.test(point.text))).toBe(
      true,
    );
  });

  it('tests the lifejacket stowage sign, how long an EPIRB transmits, and the anchor and bilge pump scale for boats 8 m and over', () => {
    // Knowledge base section 4: lifejackets out of sight are marked by a
    // sign with the word "lifejackets" in red on white or white on red;
    // an EPIRB transmits continuously for at least 48 hours once
    // activated; boats 8 m and over should carry two anchors with at
    // least 37 m of cable each and a 70 L per minute bilge pump.
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const expectations: { id: string; topicId: string; facts: RegExp[] }[] = [
      {
        id: 'equipment-scale-lifejacket-sign',
        topicId: 'lifejacket-types',
        facts: [/\bsign\b/, /"lifejackets"/, /\bred letters on a white background\b/, /\bwhite letters on red\b/],
      },
      {
        id: 'equipment-scale-epirb-48-hours',
        topicId: 'signalling-equipment',
        facts: [/\bcontinuously\b/i, /\bat least 48 hours\b/],
      },
      {
        id: 'equipment-scale-anchors-8m',
        topicId: 'equipment-scales',
        facts: [/\btwo anchors\b/i, /\beach\b/, /\bat least 37 metres\b/],
      },
      {
        id: 'equipment-scale-bilge-pump-8m',
        topicId: 'equipment-scales',
        facts: [/\bbilge pump\b/i, /\b70 litres per minute\b/],
      },
    ];
    for (const { id, topicId, facts } of expectations) {
      const question = byId.get(id);
      expect(question, id).toBeDefined();
      expect(question!.topicId, id).toBe(topicId);
      expect(isLocalWatersQuestion(question!), id).toBe(false);
      const correctOption = question!.options[question!.correctIndex];
      for (const fact of facts) expect(correctOption, `${id} states ${fact}`).toMatch(fact);
    }
    expect(byId.get('equipment-scale-epirb-48-hours')!.question).toMatch(/\bEPIRB\b/);
    expect(byId.get('equipment-scale-anchors-8m')!.question).toMatch(/\b8\.5 metre\b/);
    expect(byId.get('equipment-scale-bilge-pump-8m')!.question).toMatch(/\b9 metre\b/);
  });

  it('tests symbol height on boats that cannot plane, the safe water light, the reach of Queensland pollution law, and the chart and compass recommendation', () => {
    // Knowledge base: boats other than PWC that cannot plane show symbols
    // at least 75 mm high on both sides or on the stern (section 2); a safe
    // water mark shows a white light with one long flash every 10 seconds
    // (buoyage); MSQ manages ship-sourced pollution out to 3 nautical miles
    // from the territorial sea baseline, Commonwealth law beyond (section 3);
    // a chart and a liquid damped compass suited to the area, or other
    // direction finding or positioning equipment, are recommended in
    // partially smooth and open waters (section 4).
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const expectations: { id: string; topicId: string; facts: RegExp[] }[] = [
      {
        id: 'statewide-gaps-symbols-cannot-plane',
        topicId: 'registration',
        facts: [/\bat least 75 millimetres\b/i, /\bon both sides or on the stern\b/],
      },
      {
        id: 'statewide-gaps-safe-water-light',
        topicId: 'cardinal-marks',
        facts: [/\bwhite\b/i, /\bone long flash every 10 seconds\b/],
      },
      {
        id: 'statewide-gaps-pollution-reach',
        topicId: 'environment',
        facts: [/\b3 nautical miles\b/, /\bterritorial sea baseline\b/, /\bCommonwealth law\b/],
      },
      {
        id: 'statewide-gaps-chart-compass',
        topicId: 'equipment-scales',
        facts: [/\bchart\b/i, /\bliquid damped compass\b/, /\bsuited to the area\b/, /\bother direction finding or positioning equipment\b/],
      },
    ];
    for (const { id, topicId, facts } of expectations) {
      const question = byId.get(id);
      expect(question, id).toBeDefined();
      expect(question!.topicId, id).toBe(topicId);
      expect(isLocalWatersQuestion(question!), id).toBe(false);
      const correctOption = question!.options[question!.correctIndex];
      for (const fact of facts) expect(correctOption, `${id} states ${fact}`).toMatch(fact);
    }
    expect(byId.get('statewide-gaps-symbols-cannot-plane')!.question).toMatch(/\bcannot plane\b/);
    expect(byId.get('statewide-gaps-safe-water-light')!.question).toMatch(/\bsafe water mark\b/);
    expect(byId.get('statewide-gaps-pollution-reach')!.citations.map((citation) => citation.reference)).toContain(
      'Transport Operations (Marine Pollution) Act 1995',
    );
    expect(byId.get('statewide-gaps-chart-compass')!.question).toMatch(/\bpartially smooth waters\b/);
  });

  it('tests how far out coastal waters forecasts reach, how fast seas build, sea versus swell and the Beaufort scale', () => {
    // Knowledge base section 10: Bureau of Meteorology coastal waters
    // forecasts cover waters within 60 nm of the coast; seas roughly double
    // in size over 12 hours of steady wind; swell comes from distant weather
    // systems and is long and smooth with a period over 8 seconds; force 6
    // on the Beaufort scale is a strong breeze of 22 to 27 knots.
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const expectations: { id: string; facts: RegExp[] }[] = [
      {
        id: 'sea-state-forecast-reach',
        facts: [/\b60 (?:nautical miles|nm)\b/],
      },
      {
        id: 'sea-state-seas-build',
        facts: [/\b12 hours\b/, /\bdouble\b/],
      },
      {
        id: 'sea-state-swell',
        facts: [/\bdistant weather systems\b/, /\bperiod over 8 seconds\b/],
      },
      {
        id: 'sea-state-beaufort-force-6',
        facts: [/\b22 to 27 knots\b/],
      },
    ];
    for (const { id, facts } of expectations) {
      const question = byId.get(id);
      expect(question, id).toBeDefined();
      expect(question!.topicId, id).toBe('weather');
      expect(isLocalWatersQuestion(question!), id).toBe(false);
      const correctOption = question!.options[question!.correctIndex];
      for (const fact of facts) expect(correctOption, `${id} states ${fact}`).toMatch(fact);
    }
    expect(byId.get('sea-state-forecast-reach')!.question).toMatch(/\bcoastal waters forecast\b/);
    expect(byId.get('sea-state-forecast-reach')!.citations.map((citation) => citation.reference)).toContain(
      'Bureau of Meteorology: marine forecasts and warnings',
    );
    expect(byId.get('sea-state-seas-build')!.question).toMatch(/\bsteady wind\b/);
    expect(byId.get('sea-state-swell')!.question).toMatch(/\bswell\b/);
    expect(byId.get('sea-state-beaufort-force-6')!.question).toMatch(/\bforce 6 on the Beaufort scale\b/);
  });

  it('tests SOS, a horn sounding continuously, and the 27 MHz and HF mayday frequencies', () => {
    // Knowledge base section 14: SOS by any method (three short, three long,
    // three short) and continuous sounding of a fog signal are recognised
    // distress signals; a mayday goes out on 27.88 MHz on a 27 MHz set and
    // on 4125, 6215 or 8291 kHz on MF/HF.
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const expectations: { id: string; facts: RegExp[] }[] = [
      {
        id: 'distress-calls-sos-torch',
        facts: [/\bSOS\b/, /\bthree short, three long, three short\b/],
      },
      {
        id: 'distress-calls-continuous-horn',
        facts: [/\bdistress\b/],
      },
      {
        id: 'distress-calls-27mhz-mayday',
        facts: [/\b27\.88 MHz\b/],
      },
      {
        id: 'distress-calls-hf-mayday',
        facts: [/\b4125\b/, /\b6215\b/, /\b8291 kHz\b/],
      },
    ];
    for (const { id, facts } of expectations) {
      const question = byId.get(id);
      expect(question, id).toBeDefined();
      expect(question!.topicId, id).toBe('distress');
      expect(question!.tags, id).not.toContain('channels');
      const correctOption = question!.options[question!.correctIndex];
      for (const fact of facts) expect(correctOption, `${id} states ${fact}`).toMatch(fact);
    }
    expect(byId.get('distress-calls-sos-torch')!.question).toMatch(/\btorch\b/);
    expect(byId.get('distress-calls-continuous-horn')!.question).toMatch(/\bhorn continuously\b/);
    expect(byId.get('distress-calls-27mhz-mayday')!.question).toMatch(/\bonly a 27 MHz\b/);
    expect(byId.get('distress-calls-hf-mayday')!.question).toMatch(/\bMF\/HF\b/);
  });

  it('tests motor-sailing lights, red over green masthead lights, the combined lantern and small sailing boats', () => {
    // Knowledge base section 8, sailing boats under way: a sailing boat
    // using its motor shows power boat lights; all-round red over green at
    // the masthead marks a sailing vessel; from 7 m to 20 m the sidelights
    // and stern light may be one combined lantern at or near the masthead;
    // under 7 m a torch or lantern showing a white light is kept ready.
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const expectations: { id: string; facts: RegExp[] }[] = [
      {
        id: 'sail-lights-motor-sailing',
        facts: [/\b(?:power-driven|power boat)\b/],
      },
      {
        id: 'sail-lights-red-over-green',
        facts: [/\bsailing vessel\b/, /\bred over green\b/],
      },
      {
        id: 'sail-lights-combined-lantern',
        facts: [/\bcombined lantern\b/],
      },
      {
        id: 'sail-lights-dinghy-torch',
        facts: [/\btorch or lantern\b/],
      },
    ];
    for (const { id, facts } of expectations) {
      const question = byId.get(id);
      expect(question, id).toBeDefined();
      expect(question!.topicId, id).toBe('nav-lights');
      const correctOption = question!.options[question!.correctIndex];
      for (const fact of facts) expect(correctOption, `${id} states ${fact}`).toMatch(fact);
    }
    expect(byId.get('sail-lights-motor-sailing')!.question).toMatch(/\bsails still up\b/);
    expect(byId.get('sail-lights-combined-lantern')!.question).toMatch(/\b9 m\b/);
    expect(byId.get('sail-lights-dinghy-torch')!.question).toMatch(/\b5 m sailing dinghy\b/);

    // The identify question shows red directly above green, with no
    // silhouette to give the answer away.
    const { layout } = byId.get('sail-lights-red-over-green')!.scene;
    expect(layout.kind).toBe('lightsView');
    if (layout.kind !== 'lightsView') return;
    expect(layout.silhouette).toBe('none');
    const redOverGreen = layout.lights.some(
      (red) =>
        red.color === 'red'
        && layout.lights.some((green) => green.color === 'green' && green.x === red.x && green.y > red.y + 1),
    );
    expect(redOverGreen, 'a red light directly above a green light').toBe(true);
  });

  it('tests planing versus displacement hulls, why petrol inboards are avoided, what a fire needs and launching at a ramp', () => {
    // Knowledge base sections 11 to 13: a planing hull lifts and skims and
    // is less stable at slow speed; petrol inboards carry a much higher fire
    // and explosion risk than diesel; fire needs fuel, heat, oxygen and a
    // chemical chain reaction; at a ramp a bow line goes on before the winch
    // is released.
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const expectations: { id: string; topicId: string; facts: RegExp[] }[] = [
      {
        id: 'hull-fire-ramp-planing-hull',
        topicId: 'boat-handling',
        facts: [/\blifts and skims\b/, /\bless stable at slow speed\b/],
      },
      {
        id: 'hull-fire-ramp-petrol-inboard',
        topicId: 'boat-handling',
        facts: [/\bpetrol\b/, /\bfire and explosion\b/],
      },
      {
        id: 'hull-fire-ramp-fire-needs',
        topicId: 'emergencies',
        facts: [/\bfuel\b/i, /\bheat\b/, /\boxygen\b/, /\bchain reaction\b/],
      },
      {
        id: 'hull-fire-ramp-launching',
        topicId: 'planning',
        facts: [/\bbow line before releasing the winch\b/],
      },
    ];
    for (const { id, topicId, facts } of expectations) {
      const question = byId.get(id);
      expect(question, id).toBeDefined();
      expect(question!.topicId, id).toBe(topicId);
      // No wording such as "at speed" or "trailer lights" adds an unrelated tag.
      for (const tag of ['speed limits', 'navigation lights', 'towing and skiing'] as const) {
        expect(question!.tags, id).not.toContain(tag);
      }
      const correctOption = question!.options[question!.correctIndex];
      for (const fact of facts) expect(correctOption, `${id} states ${fact}`).toMatch(fact);
    }
    expect(byId.get('hull-fire-ramp-planing-hull')!.question).toMatch(/\bplaning hull\b.*\bdisplacement hull\b/);
    expect(byId.get('hull-fire-ramp-petrol-inboard')!.question).toMatch(/\bpetrol inboard\b.*\bdiesel\b/);
    expect(byId.get('hull-fire-ramp-launching')!.question).toMatch(/\bboat ramp\b/);
  });

  it('tests what a voyage plan records, never jumping in after a person overboard, and reboarding any boat over the stern', () => {
    // Knowledge base section 11 "The voyage plan": it records where you are
    // going, your expected time of return, everyone aboard and the boat; and
    // section 13 "Person overboard": never jump in after them, and
    // "Capsize": reboard any boat over the stern. Statewide workbook content
    // the CAT may test, so only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const voyagePlan = statewide.filter(
      (question) =>
        question.topicId === 'planning' &&
        /\bvoyage plan\b/i.test(question.question) &&
        /\breturn\b/i.test(correctOption(question)),
    );
    expect(voyagePlan.length).toBeGreaterThanOrEqual(1);
    const emergencies = statewide.filter((question) => question.topicId === 'emergencies');
    const neverJumpIn = emergencies.filter(
      (question) =>
        /\boverboard\b/i.test(question.question) &&
        /\bjump\b/i.test(question.question) &&
        /^No\b/.test(correctOption(question)),
    );
    expect(neverJumpIn.length).toBeGreaterThanOrEqual(1);
    // The skier and PWC cases are tested elsewhere, and a stern in the
    // correct option alone also matches turning the stern away from a person
    // overboard, so the question must be about climbing back aboard.
    const overTheStern = emergencies.filter(
      (question) =>
        !/\bski|\bPWC\b/i.test(question.question) &&
        /\b(?:climb|reboard)\w*\b/i.test(question.question) &&
        /\bstern\b/i.test(correctOption(question)),
    );
    expect(overTheStern.length).toBeGreaterThanOrEqual(1);
  });

  it('tests what a right-handed propeller means for turns, coming alongside and picking up a mooring, and the pivot point in reverse', () => {
    // Knowledge base section 12 "Wind, tide and steering effects": with a
    // right-handed propeller turning circles are tighter to port, coming
    // alongside is easier port side to, and a mooring buoy is kept slightly
    // on the starboard bow; in reverse the pivot point moves aft and the bow
    // follows obediently. The stern walking to port astern and the pivot
    // point well forward going ahead are tested elsewhere.
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const boatHandling = allQuestions.filter((question) => question.topicId === 'boat-handling');
    const rightHanded = boatHandling.filter((question) => /\bright.handed\b/i.test(question.question));
    const tighterToPort = rightHanded.filter(
      (question) => /\bturning circle\b/i.test(question.question) && /^To port\b/.test(correctOption(question)),
    );
    expect(tighterToPort.length).toBeGreaterThanOrEqual(1);
    const portSideTo = rightHanded.filter((question) =>
      /\bport side to\b|\bport\b.*\balongside\b/i.test(correctOption(question)),
    );
    expect(portSideTo.length).toBeGreaterThanOrEqual(1);
    const mooringOnStarboardBow = rightHanded.filter(
      (question) => /\bmooring\b/i.test(question.question) && /\bstarboard bow\b/i.test(correctOption(question)),
    );
    expect(mooringOnStarboardBow.length).toBeGreaterThanOrEqual(1);
    const pivotAftInReverse = boatHandling.filter(
      (question) => /\bpivot point\b/i.test(correctOption(question)) && /\baft\b/i.test(correctOption(question)),
    );
    expect(pivotAftInReverse.length).toBeGreaterThanOrEqual(1);
  });

  it('tests untreated sewage with 16 or more aboard, grade B treated sewage, stranding and the owner reporting an abandoned boat', () => {
    // Knowledge base section 3 "Pollution": a boat with 16 or more people
    // aboard may not discharge untreated sewage anywhere in open waters, and
    // grade B treated sewage stays 700 m from a reef, aquaculture resources
    // or a person in the water; and "Marine incidents and reporting":
    // stranding is a reportable incident, and the owner reports the loss,
    // presumed loss or abandonment of a boat. Statewide workbook content the
    // CAT may test, so only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const environment = statewide.filter((question) => question.topicId === 'environment');
    const untreatedSixteenAboard = environment.filter(
      (question) => /\buntreated\b/i.test(question.question) && /\b16\b/.test(question.question),
    );
    expect(untreatedSixteenAboard.length).toBeGreaterThanOrEqual(1);
    const gradeB = environment.filter(
      (question) => /\bgrade B\b/i.test(question.question) && /\b700 m(?:etres)?\b/i.test(correctOption(question)),
    );
    expect(gradeB.length).toBeGreaterThanOrEqual(1);
    const incidents = statewide.filter((question) => question.topicId === 'incidents');
    const stranding = incidents.filter((question) => /\bstrand|aground\b/i.test(question.question));
    expect(stranding.length).toBeGreaterThanOrEqual(1);
    const ownerReportsAbandonment = incidents.filter(
      (question) => /\babandon/i.test(question.question) && /\bowner\b/i.test(correctOption(question)),
    );
    expect(ownerReportsAbandonment.length).toBeGreaterThanOrEqual(1);
  });

  it('tests secondary places in the tide tables, where the tidal range is greatest, and the heavy swell height', () => {
    // Knowledge base section 10 "Tides": the Queensland Tide Tables give
    // secondary place tides by applying a time correction and a height ratio
    // plus correction to the nearest standard port, and the tidal range is
    // about 6 m around Mackay; and "Wind and waves": a heavy swell is over
    // 4 m. Statewide workbook content the CAT may test, so only questions
    // outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const tidesBars = statewide.filter((question) => question.topicId === 'tides-bars');
    const secondaryPlace = tidesBars.filter(
      (question) =>
        /\bsecondary (?:place|port)s?\b/i.test(question.question) &&
        /\bstandard port\b/i.test(correctOption(question)) &&
        /\bcorrection\b/i.test(correctOption(question)),
    );
    expect(secondaryPlace.length).toBeGreaterThanOrEqual(1);
    const greatestRange = tidesBars.filter((question) => /\bMackay\b/.test(correctOption(question)));
    expect(greatestRange.length).toBeGreaterThanOrEqual(1);
    const heavySwell = statewide.filter(
      (question) =>
        question.topicId === 'weather' &&
        /\bheavy swell\b/i.test(question.question) &&
        /\b4 m(?:etres)?\b/.test(correctOption(question)),
    );
    expect(heavySwell.length).toBeGreaterThanOrEqual(1);
  });

  it('tests a night diving boat\'s red, white, red lights, code flag W, and how closely an EPIRB with GPS is located', () => {
    // Knowledge base section 6 "Channels and shipping" and section 8
    // "Lights and shapes that mean keep clear": a boat diving at night shows
    // red, white, red all-round lights in a vertical line, the lights of a
    // vessel restricted in its ability to manoeuvre; section 8
    // "International code of signals": code flag W means I require medical
    // assistance; and section 4 "EPIRBs": position accuracy is roughly 5 km,
    // improving to about 120 m with built-in GPS. Statewide workbook content
    // the CAT may test, so only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const redWhiteRed = statewide.filter((question) => {
      const { layout } = question.scene;
      if (question.topicId !== 'nav-lights' || layout.kind !== 'lightsView') return false;
      if (layout.lights.length !== 3 || new Set(layout.lights.map((light) => light.x)).size !== 1) return false;
      const topToBottom = [...layout.lights].sort((above, below) => above.y - below.y).map((light) => light.color);
      return topToBottom.join(',') === 'red,white,red' && /\brestricted\b/i.test(correctOption(question));
    });
    expect(redWhiteRed.length).toBeGreaterThanOrEqual(1);
    const flagW = statewide.filter(
      (question) =>
        question.topicId === 'shapes-sounds' &&
        /\bflag W\b/.test(question.question) &&
        /\bmedical\b/i.test(correctOption(question)),
    );
    expect(flagW.length).toBeGreaterThanOrEqual(1);
    const epirbWithGps = statewide.filter(
      (question) =>
        question.topicId === 'signalling-equipment' &&
        /\bGPS\b/.test(question.question) &&
        /\b120 m(?:etres)?\b/.test(correctOption(question)) &&
        /\b5 km\b/.test(correctOption(question)),
    );
    expect(epirbWithGps.length).toBeGreaterThanOrEqual(1);
  });

  it('tests avoiding running aground, a displacement boat left aground by a falling tide, and wind against tide', () => {
    // Knowledge base section 13 "Grounding": avoid it by watching for
    // ripples and colour changes, wearing polarised sunglasses and using the
    // chart and echo sounder; a grounded displacement boat or yacht can fall
    // over as the tide leaves; and section 10 "Tides": wind against tide,
    // and tidal races in narrow channels, create hazardous seas. The coastal
    // bar questions test an ebb against swell, so the wind against tide
    // question must not be about a bar. Statewide workbook content, so only
    // questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const emergencies = statewide.filter((question) => question.topicId === 'emergencies');
    const polarised = emergencies.filter((question) => /\bpolari[sz]ed\b/i.test(correctOption(question)));
    expect(polarised.length).toBeGreaterThanOrEqual(1);
    const fallsOverOnFallingTide = emergencies.filter(
      (question) =>
        /\b(?:aground|grounded)\b/i.test(question.question) &&
        /\btide\b/i.test(question.question) &&
        /\bfall\b/i.test(correctOption(question)),
    );
    expect(fallsOverOnFallingTide.length).toBeGreaterThanOrEqual(1);
    const windAgainstTide = statewide.filter(
      (question) =>
        (question.topicId === 'tides-bars' || question.topicId === 'weather') &&
        !/\bbar\b/i.test(question.question) &&
        /\bwind\b/i.test(correctOption(question)) &&
        /\bagainst\b/i.test(correctOption(question)) &&
        /\btid(?:e|al)\b/i.test(correctOption(question)),
    );
    expect(windAgainstTide.length).toBeGreaterThanOrEqual(1);
  });

  it('tests a dye marker as a daytime distress signal, code flag U and code flag B', () => {
    // Knowledge base section 14 "Recognised distress signals": a dye marker
    // by day is a distress signal; section 4 "Flares, V sheet and other
    // signalling gear": its yellow stain shows by day only and disperses
    // after about 20 minutes; and section 8 "International code of signals":
    // code flag U means you are running into danger, and code flag B means
    // carrying, loading or discharging dangerous goods. Statewide workbook
    // content, so only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const dyeMarker = statewide.filter(
      (question) =>
        question.topicId === 'distress' &&
        (/\bdye marker\b/i.test(question.question) || /\bdye marker\b/i.test(correctOption(question))) &&
        /\bday(?:time|light)?\b/i.test(correctOption(question)) &&
        /\b20 minutes\b/.test(correctOption(question)),
    );
    expect(dyeMarker.length).toBeGreaterThanOrEqual(1);
    const flagU = statewide.filter(
      (question) =>
        question.topicId === 'shapes-sounds' &&
        /\bflag U\b/.test(question.question) &&
        /\brunning into danger\b/i.test(correctOption(question)),
    );
    expect(flagU.length).toBeGreaterThanOrEqual(1);
    const flagB = statewide.filter(
      (question) =>
        question.topicId === 'shapes-sounds' &&
        /\bflag B\b/.test(question.question) &&
        /\bdangerous goods\b/i.test(correctOption(question)),
    );
    expect(flagB.length).toBeGreaterThanOrEqual(1);
  });

  it('tests which fires a water and a wet chemical extinguisher suit, and a fire blanket for a boat with a stove', () => {
    // Knowledge base section 4 "Fire fighting equipment": a water
    // extinguisher (all red) is for class A only, a wet chemical
    // extinguisher (oatmeal band) is for class F cooking oils and fats and
    // class A, and a fire blanket should be carried where a cooking device
    // is installed, stored away from the stove. Statewide workbook content,
    // so only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const fireSafety = statewide.filter((question) => question.topicId === 'fire-safety');
    const waterExtinguisher = fireSafety.filter(
      (question) =>
        /\bwater extinguisher\b/i.test(question.question) &&
        /\bclass A\b/.test(correctOption(question)) &&
        /\bonly\b/i.test(correctOption(question)),
    );
    expect(waterExtinguisher.length).toBeGreaterThanOrEqual(1);
    const wetChemical = fireSafety.filter(
      (question) =>
        /\bcooking oil\b/i.test(question.question) && /\bwet chemical\b/i.test(correctOption(question)),
    );
    expect(wetChemical.length).toBeGreaterThanOrEqual(1);
    const fireBlanket = fireSafety.filter(
      (question) =>
        /\bfire blanket\b/i.test(correctOption(question)) && /\baway from the stove\b/i.test(correctOption(question)),
    );
    expect(fireBlanket.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the PWC sub-planing regime, judging 60 m and how speed cuts the time to assess a collision risk', () => {
    // Knowledge base section 16 "How a PWC works": the speed regimes are
    // trolling (idle, bow down, no wake), sub-planing (bow up, stern deep,
    // big wake) and planing (level, minimal wake); "PWC distance and speed
    // laws": 60 m is 10 m longer than an Olympic swimming pool; and "PWC
    // pre-departure and assessment points": a PWC's extra speed shrinks the
    // time available to assess collision risk. PWCL content, so only
    // pwc-tagged questions outside Local waters count, as the PWC mock
    // test forms can deal only those.
    const pwc = allQuestions.filter(
      (question) => question.topicId === 'pwc' && isPwcQuestion(question) && !isLocalWatersQuestion(question),
    );
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const subPlaning = pwc.filter((question) => /\bsub-planing\b/i.test(correctOption(question)));
    expect(subPlaning.length).toBeGreaterThanOrEqual(1);
    const sixtyMetres = /\b60 m(etres)?\b/i;
    const judgingSixtyMetres = pwc.filter(
      (question) =>
        (sixtyMetres.test(question.question) || sixtyMetres.test(correctOption(question))) &&
        /\bOlympic\b/i.test(correctOption(question)),
    );
    expect(judgingSixtyMetres.length).toBeGreaterThanOrEqual(1);
    const collisionRisk = pwc.filter((question) => /\b(less|shorter) time\b/i.test(correctOption(question)));
    expect(collisionRisk.length).toBeGreaterThanOrEqual(1);
  });

  it('tests berthing lines, leaving a berth, twin screw turns, setting an anchor, the plough anchor and using someone\'s mooring', () => {
    // Knowledge base section 12 "Berthing, mooring, lines": a bigger boat
    // adds bow and stern springs to its bow and stern lines, a non-floating
    // berth needs slack for the tide, and you leave a berth stern out first
    // or by reversing away; "Wind, tide and steering effects": a twin screw
    // boat spins in place with one engine ahead and one astern; section 9
    // "Technique": motor gently astern to dig the anchor in, and moorings
    // belong to someone; "Anchor types": a CQR or plough anchor is not for
    // reef. Statewide workbook content the CAT may test, so only questions
    // outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const handling = statewide.filter((question) => question.topicId === 'boat-handling');
    const anchoring = statewide.filter((question) => question.topicId === 'anchoring');
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const fixedBerth = handling.filter((question) => /\bslack\b/i.test(correctOption(question)));
    expect(fixedBerth.length).toBeGreaterThanOrEqual(1);
    const springs = handling.filter((question) => /\bsprings?\b/i.test(correctOption(question)));
    expect(springs.length).toBeGreaterThanOrEqual(1);
    const leavingBerth = handling.filter(
      (question) =>
        /\bleav(?:e|ing)\b/i.test(question.question) &&
        /\bstern out\b/i.test(correctOption(question)) &&
        /\breverse\b/i.test(correctOption(question)),
    );
    expect(leavingBerth.length).toBeGreaterThanOrEqual(1);
    const twinScrew = handling.filter(
      (question) =>
        /\btwin\b/i.test(question.question) &&
        /\bahead\b/i.test(correctOption(question)) &&
        /\bastern\b/i.test(correctOption(question)),
    );
    expect(twinScrew.length).toBeGreaterThanOrEqual(1);
    const settingAnchor = anchoring.filter((question) => /\bdig\b/i.test(correctOption(question)));
    expect(settingAnchor.length).toBeGreaterThanOrEqual(1);
    const ploughOnReef = anchoring.filter(
      (question) => /\b(CQR|plough)\b/i.test(question.question) && /\breef\b/i.test(correctOption(question)),
    );
    expect(ploughOnReef.length).toBeGreaterThanOrEqual(1);
    const someonesMooring = anchoring.filter(
      (question) => /\bmooring\b/i.test(question.question) && /\bpermission\b/i.test(correctOption(question)),
    );
    expect(someonesMooring.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the signs of severe hypothermia, making a routine radio call and what to do when visibility drops', () => {
    // Knowledge base section 13 "Cold water, survival and first aid":
    // shivering stops when hypothermia is severe, with slurred speech,
    // confusion and drowsiness; section 14 "Emergency calls": a routine
    // call names the station called, then "this is" and your boat name,
    // ends with "over", and you always listen before transmitting; section
    // 6 "Channels and shipping" and the channels-traffic lesson: in
    // restricted visibility slow down or stop and be ready to act at once.
    // Statewide workbook content the CAT may test, so only questions
    // outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const severeHypothermia = statewide.filter(
      (question) => question.topicId === 'emergencies' && /\bsevere hypothermia\b/i.test(correctOption(question)),
    );
    expect(severeHypothermia.length).toBeGreaterThanOrEqual(1);
    const routineCall = statewide.filter(
      (question) =>
        question.topicId === 'distress' &&
        /\blisten\b/i.test(correctOption(question)) &&
        /\bthis is\b/i.test(correctOption(question)),
    );
    expect(routineCall.length).toBeGreaterThanOrEqual(1);
    const poorVisibility = statewide.filter(
      (question) => question.topicId === 'channels-traffic' && /\bslow down or stop\b/i.test(correctOption(question)),
    );
    expect(poorVisibility.length).toBeGreaterThanOrEqual(1);
  });

  it('teaches crossing a shipping channel behind a ship, never a clearance for crossing ahead of it', () => {
    // Knowledge base section 6 "Channels and shipping" and the
    // channels-traffic lesson: cross a channel at right angles, behind a
    // large ship, when clear. No source gives a clearance for crossing
    // ahead of a ship; the only 500 m in the knowledge base is rain
    // cutting visibility, in section 17.
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const fiveHundredMetres = /\b500\s*(?:m|metres)\b/i;
    const statesFiveHundredMetres = allQuestions
      .filter((question) => question.topicId === 'channels-traffic')
      .filter((question) =>
        [question.question, ...question.options, question.explanation].some((text) => fiveHundredMetres.test(text)),
      )
      .map((question) => question.id);
    expect(statesFiveHundredMetres).toEqual([]);
    const shipCrossing = allQuestions.find((question) => question.id === 'gw-500-metre-clearance');
    expect(shipCrossing?.topicId).toBe('channels-traffic');
    expect(correctOption(shipCrossing!)).toMatch(/\bbehind\b/i);
    expect(correctOption(shipCrossing!)).toMatch(/\bright angles\b/i);
  });

  it('teaches that a PWC seating two or more may tow, with no seat for the towed skier and no towed people in the capacity count', () => {
    // Knowledge base section 15 and the towing lesson: a cruising PWC that
    // seats two or more may tow, so the observer can ride along (Workbook
    // s7.5). TOMSR s199 requires only the observer on board. No source
    // gives the recovered skier a seat or counts people being towed toward
    // a boat's capacity, so no towing question may claim either.
    const byId = new Map(allQuestions.map((question) => [question.id, question]));
    const pwcTowing = byId.get('pwctow-tow-with-pwc');
    expect(pwcTowing?.topicId).toBe('towing');
    expect(pwcTowing!.explanation).toMatch(/\bseats? two or more\b/i);
    expect(pwcTowing!.explanation).not.toMatch(/\brecovered skier\b/i);
    expect(pwcTowing!.explanation).not.toMatch(/\bthree\b/i);

    const capacity = byId.get('pwctow-tow-skier-capacity');
    expect(capacity?.topicId).toBe('towing');
    const towedCount = /\btowed\b[^.]*\b(?:counts? (?:toward|towards|against)|capacity)\b/i;
    const seatForSkier = /\bseat(?:s|ing)?\b[^.;]*\b(?:recovered|towed) (?:skier|person)\b/i;
    const unsourced = allQuestions
      .filter((question) => question.topicId === 'towing')
      .filter((question) =>
        [question.question, ...question.options, question.explanation].some(
          (text) => towedCount.test(text) || seatForSkier.test(text),
        ),
      )
      .map((question) => question.id);
    expect(unsourced).toEqual([]);
  });

  it('tests servicing an EPIRB by its expiry date, an accidental EPIRB activation and disposing of an old EPIRB', () => {
    // Knowledge base section 4 "EPIRBs": an EPIRB must show a printed expiry
    // date and be serviced or replaced by the manufacturer or agent by that
    // date; after an accidental activation, switch it off and tell the
    // Rescue Coordination Centre, police or local volunteer marine rescue
    // group, as every activation triggers a response; and to dispose of an
    // old beacon, remove the battery and disable it, as a beacon in landfill
    // can set itself off. Statewide workbook content the CAT may test, so
    // only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const signalling = statewide.filter((question) => question.topicId === 'signalling-equipment');
    const expiry = signalling.filter(
      (question) =>
        /\bexpiry\b/i.test(question.question) && /\b(?:serviced|replaced)\b/i.test(correctOption(question)),
    );
    expect(expiry.length).toBeGreaterThanOrEqual(1);
    const accidentalActivation = signalling.filter(
      (question) =>
        /\bswitch\b/i.test(correctOption(question)) && /\b(?:rescue|police)\b/i.test(correctOption(question)),
    );
    expect(accidentalActivation.length).toBeGreaterThanOrEqual(1);
    const disposal = signalling.filter((question) => /\bbattery\b/i.test(correctOption(question)));
    expect(disposal.length).toBeGreaterThanOrEqual(1);
  });

  it('tests how long a small dry powder extinguisher sprays, the 5 year pressure test and when not to fight a fire', () => {
    // Knowledge base section 4 "Fire fighting equipment": a 1 kg dry
    // chemical extinguisher discharges for only about 10 to 12 seconds,
    // extinguishers should be pressure tested professionally every 5 years,
    // and you only fight a fire if the agent suits the fuel, you can put it
    // out quickly and your escape is not at risk. Statewide content from the
    // QFES fire sheet, so only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const fireSafety = statewide.filter((question) => question.topicId === 'fire-safety');
    const dischargeTime = fireSafety.filter((question) => /\b10 to 12 seconds\b/i.test(correctOption(question)));
    expect(dischargeTime.length).toBeGreaterThanOrEqual(1);
    const pressureTest = fireSafety.filter((question) => /\b5 years\b/i.test(correctOption(question)));
    expect(pressureTest.length).toBeGreaterThanOrEqual(1);
    const whenNotToFight = fireSafety.filter((question) => /\bescape\b/i.test(correctOption(question)));
    expect(whenNotToFight.length).toBeGreaterThanOrEqual(1);
  });

  it('tests a PWC needing its own licence, losing a person or a near miss as reportable incidents, and equipping for waters you pass through', () => {
    // Knowledge base section 1 "PWCL": every PWC operator must hold a
    // separate personal watercraft licence, so an RMDL alone does not let
    // you ride one. Section 3 "Marine incidents and reporting": the loss of
    // a person from a boat and danger to a person are marine incidents
    // (TOMSA s123) even with no damage. Section 4 "Framework": equip for the
    // entire trip, including waters you only pass through. Statewide
    // workbook content the CAT may test, so only questions outside Local
    // waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const pwcLicence = statewide.filter(
      (question) => question.topicId === 'licences' && /\bPWCL\b/.test(correctOption(question)),
    );
    expect(pwcLicence.length).toBeGreaterThanOrEqual(1);
    const personLostOrEndangered = statewide.filter(
      (question) =>
        question.topicId === 'incidents' &&
        /\b(?:loss of a person|danger to a person)\b/i.test(correctOption(question)),
    );
    expect(personLostOrEndangered.length).toBeGreaterThanOrEqual(1);
    const passThrough = statewide.filter(
      (question) => question.topicId === 'equipment-scales' && /\bpass(?:es)? through\b/i.test(correctOption(question)),
    );
    expect(passThrough.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the anchor lights of a vessel over 50 m, a rowed boat\'s white light, cutting an anchor snagged near a cable sign and what reef anchors are for', () => {
    // Knowledge base section 8 "Non-powered and anchored boats": over 50 m
    // at anchor shows two anchor lights, the higher one forward, and a
    // rowed boat has a torch or lantern showing a white light ready to
    // display. Section 7 "Leads, sector lights and signs": if your anchor
    // snags near a cable sign, cut the line rather than haul it up. Section
    // 9 "Anchor types": reef or grapnel anchors are designed for coral and
    // rock. Statewide workbook content the CAT may test, so only questions
    // outside Local waters count. The rowed boat and cable checks also need
    // the stem to name the situation, as the sailing dinghy torch question
    // and the general fouled anchor question already match their options.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const navLights = statewide.filter((question) => question.topicId === 'nav-lights');
    const anchoring = statewide.filter((question) => question.topicId === 'anchoring');
    const over50Anchored = navLights.filter(
      (question) => /\b50 m\b/.test(correctOption(question)) && /\bforward\b/i.test(correctOption(question)),
    );
    expect(over50Anchored.length).toBeGreaterThanOrEqual(1);
    const rowedBoat = navLights.filter(
      (question) =>
        /\brow(?:ed|ing)\b/i.test(question.question) && /\b(?:torch|lantern)\b/i.test(correctOption(question)),
    );
    expect(rowedBoat.length).toBeGreaterThanOrEqual(1);
    const cableSnag = anchoring.filter(
      (question) => /\bcable\b/i.test(question.question) && /\bcut\b/i.test(correctOption(question)),
    );
    expect(cableSnag.length).toBeGreaterThanOrEqual(1);
    const reefAnchor = anchoring.filter((question) => /\b(?:coral|rock)\b/i.test(correctOption(question)));
    expect(reefAnchor.length).toBeGreaterThanOrEqual(1);
  });

  it('tests wearing a pouch style inflatable when wearing is compulsory and the level a person towed in partially smooth waters needs', () => {
    // Knowledge base section 4 "Lifejackets": a pouch style "bum bag"
    // inflatable must be unpacked and worn around the neck, ready to
    // inflate, whenever wearing is compulsory, such as a bar crossing; and
    // a skier or other towed person needs at least a level 50 in partially
    // smooth waters, as a level 50S or buoyancy wetsuit is enough only in
    // smooth waters. Statewide workbook content the CAT may test, so only
    // questions outside Local waters count. The towing check also needs the
    // stem to name partially smooth waters, as the smooth waters towing
    // question already names a level 50 in its correct option.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const pouchAroundNeck = statewide.filter(
      (question) => question.topicId === 'lifejacket-wearing' && /\bneck\b/i.test(correctOption(question)),
    );
    expect(pouchAroundNeck.length).toBeGreaterThanOrEqual(1);
    const towedPartiallySmooth = statewide.filter(
      (question) =>
        question.topicId === 'towing' &&
        /\bpartially smooth\b/i.test(question.question) &&
        /\blevel 50\b/i.test(correctOption(question)),
    );
    expect(towedPartiallySmooth.length).toBeGreaterThanOrEqual(1);
  });

  it('says a level 50S counts for a towed person only in smooth waters wherever an explanation or correct option names it', () => {
    // Rule corrections "Lifejacket standards (from 1 September 2025)": a
    // level 50S counts only in smooth waters, and partially smooth waters
    // need a level 50 or 100. Knowledge base sections 4 "Lifejackets" and 15
    // "Waterskiing and towing rules" give a towed person the same levels. So
    // an explanation or correct option about a person being towed that names
    // a level 50S must also say it counts in smooth waters, never present it
    // as acceptable everywhere. Wrong options may keep the slip as a trap.
    const towed = allQuestions.filter((question) => /\btow(?:ed|ing)\b/i.test(question.question));
    expect(towed.length).toBeGreaterThanOrEqual(1);
    const problems = towed.flatMap((question) =>
      [question.explanation, question.options[question.correctIndex]]
        .filter((text) => /\b50S\b/.test(text) && !/\bsmooth waters\b/i.test(text))
        .map((text) => `${question.id}: '${text}'`),
    );
    expect(problems).toEqual([]);
  });

  it('tests what makes a boat an open boat, carrying an EPIRB on a boat that needs no registration, and refilling portable fuel tanks ashore', () => {
    // Rule corrections "Lifejacket wear rules", Definitions: an open boat
    // has no permanent rigid deckhouse, cabin or enclosed occupiable space.
    // Knowledge base section 4 "EPIRBs": the EPIRB rule also binds boats
    // that do not have to be registered, beyond smooth and partially smooth
    // waters and more than 2 nautical miles from land. Knowledge base
    // section 11 "Fuel planning": never refill portable fuel tanks in the
    // boat; take them ashore. Statewide content the CAT may test, so only
    // questions outside Local waters count, matched on the stem or correct
    // option. The EPIRB check also needs the stem to name a boat that needs
    // no registration, as the general carriage and AMSA registration
    // questions already name a registered EPIRB.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const stemAndAnswer = (question: Question): string =>
      `${question.question} ${question.options[question.correctIndex]}`;
    const openBoat = statewide.filter(
      (question) =>
        question.topicId === 'lifejacket-wearing' &&
        /\b(?:cabin|deckhouse)\b/.test(stemAndAnswer(question)) &&
        /open boat/i.test(stemAndAnswer(question)),
    );
    expect(openBoat.length).toBeGreaterThanOrEqual(1);
    const epirbNoRegistration = statewide.filter(
      (question) =>
        question.topicId === 'signalling-equipment' &&
        /\bregist/i.test(stemAndAnswer(question)) &&
        /\bEPIRB\b/.test(stemAndAnswer(question)) &&
        /\b(?:not|no)\b[^.?!]*\bregist/i.test(question.question),
    );
    expect(epirbNoRegistration.length).toBeGreaterThanOrEqual(1);
    const portableTankAshore = statewide.filter(
      (question) =>
        question.topicId === 'fire-safety' &&
        /\bportable\b/i.test(stemAndAnswer(question)) &&
        /\bashore\b/i.test(stemAndAnswer(question)),
    );
    expect(portableTankAshore.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the 6 knot limit in canals, the 30 knot limit for hire and drive PWC and two prolonged blasts in fog', () => {
    // Knowledge base section 19 "Gazetted speed limits in Gold Coast
    // waters", repeated in sections 20 and 21: the MSQ schedule of speed
    // limits sets 6 knots in all canals and 30 knots for hire and drive PWC
    // in all Queensland waters, statewide unless an area says otherwise.
    // Section 8 "Sound signals": two long blasts in restricted visibility
    // mean a power boat under way but stopped, not making way (COLREGS rule
    // 35). Statewide content the CAT may test, so only questions outside
    // Local waters count. The fog check needs the correct option to say the
    // vessel is stopped, as the making way question names two prolonged
    // blasts only as a wrong option.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const canals = statewide.filter(
      (question) =>
        question.topicId === 'speed-distance' &&
        /\bcanals?\b/i.test(question.question) &&
        /\b6 knots\b/.test(correctOption(question)),
    );
    expect(canals.length).toBeGreaterThanOrEqual(1);
    const hirePwc = statewide.filter(
      (question) =>
        question.topicId === 'pwc' &&
        /\bhire/i.test(question.question) &&
        /\b(?:PWC|personal watercraft)\b/i.test(question.question) &&
        /\b30 knots\b/.test(correctOption(question)),
    );
    expect(hirePwc.length).toBeGreaterThanOrEqual(1);
    const stoppedInFog = statewide.filter(
      (question) =>
        question.topicId === 'shapes-sounds' &&
        /\btwo (?:prolonged|long) blasts\b/i.test(`${question.question} ${correctOption(question)}`) &&
        /\bstopped\b|\bno way\b/i.test(correctOption(question)),
    );
    expect(stoppedInFog.length).toBeGreaterThanOrEqual(1);
  });

  it('tests falling overboard from a moving boat, freeboard and overloading, false distress signals being illegal, and oily bilge water', () => {
    // Knowledge base section 11 "Boat and equipment checks", repeated in
    // section 17 "Loading and trim": most injuries happen when people fall
    // overboard from a moving boat, so nobody rides the bow or side decks.
    // Sections 2 "Capacity" and 17: freeboard is the height from the water
    // to the gunwale, and overloading cuts it. Section 14 "Recognised
    // distress signals": using any of them except in genuine distress is
    // illegal. Sections 3 "Pollution" and 11: soak up oily bilge water with
    // absorbent pads, never pump it overboard. Statewide content the CAT
    // may test, so only questions outside Local waters count, matched on
    // the stem or correct option. The overboard and freeboard checks also
    // need the topic, as person overboard and reboarding questions in other
    // topics already name the bow or freeboard while testing something else.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const stemAndAnswer = (question: Question): string =>
      `${question.question} ${question.options[question.correctIndex]}`;
    const overboardFromBow = statewide.filter(
      (question) =>
        question.topicId === 'boat-handling' &&
        /\b(?:bow|side deck)/i.test(stemAndAnswer(question)) &&
        /\boverboard\b/i.test(stemAndAnswer(question)),
    );
    expect(overboardFromBow.length).toBeGreaterThanOrEqual(1);
    const freeboard = statewide.filter(
      (question) => question.topicId === 'boat-handling' && /\bfreeboard\b/i.test(stemAndAnswer(question)),
    );
    expect(freeboard.length).toBeGreaterThanOrEqual(1);
    const falseDistress = statewide.filter(
      (question) =>
        question.topicId === 'distress' &&
        /\billegal\b|\boffence\b/i.test(stemAndAnswer(question)) &&
        /\bdistress\b/i.test(stemAndAnswer(question)),
    );
    expect(falseDistress.length).toBeGreaterThanOrEqual(1);
    const oilyBilge = statewide.filter(
      (question) => question.topicId === 'environment' && /\babsorbent\b/i.test(stemAndAnswer(question)),
    );
    expect(oilyBilge.length).toBeGreaterThanOrEqual(1);
  });

  it('tests marine licences being virtual, what a drink driving conviction afloat can cost, actual depth from a chart and neap tides', () => {
    // Knowledge base section 1 "RMDL": Queensland marine licences are
    // virtual, with no requirement to carry physical evidence of the
    // licence. Section 3 "Alcohol and drugs": penalties range up to
    // imprisonment, and the marine licence can be suspended or cancelled.
    // Section 10 "Tides": actual depth is the charted sounding plus the
    // height of tide, a minus sign meaning below chart datum; neap tides
    // come at the first and third quarter moon, and tide times are almost
    // an hour later each day. Statewide content the CAT may test, so only
    // questions outside Local waters count, matched on the stem or correct
    // option. Each check needs its topic, and the depth and neap checks need
    // both terms, as the chart datum and spring tide questions name
    // soundings or the quarters while testing something else.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const stemAndAnswer = (question: Question): string =>
      `${question.question} ${question.options[question.correctIndex]}`;
    const virtualLicence = statewide.filter(
      (question) =>
        question.topicId === 'licences' &&
        /\b(?:carry|physical)\b/i.test(stemAndAnswer(question)) &&
        /\blicen[cs]e\b/i.test(stemAndAnswer(question)),
    );
    expect(virtualLicence.length).toBeGreaterThanOrEqual(1);
    const conviction = statewide.filter(
      (question) => question.topicId === 'alcohol' && /\b(?:suspend|cancel)/i.test(stemAndAnswer(question)),
    );
    expect(conviction.length).toBeGreaterThanOrEqual(1);
    const actualDepth = statewide.filter(
      (question) =>
        question.topicId === 'tides-bars' &&
        /\bchart(?:ed)? (?:depth|sounding)\b/i.test(stemAndAnswer(question)) &&
        /\bplus\b|\badd/i.test(stemAndAnswer(question)),
    );
    expect(actualDepth.length).toBeGreaterThanOrEqual(1);
    const neaps = statewide.filter(
      (question) =>
        question.topicId === 'tides-bars' &&
        /\bneap\b/i.test(stemAndAnswer(question)) &&
        /\bquarter\b/i.test(stemAndAnswer(question)),
    );
    expect(neaps.length).toBeGreaterThanOrEqual(1);
  });

  it('tests cold water heat loss, child CPR, the causes of boat fires and mayday priority', () => {
    // Knowledge base section 13 "Cold water, survival and first aid": cold
    // water drains body heat up to 25 times faster than air, and CPR on a
    // child aged 1 to 8 uses the heel of one hand. Section 13 "Fire": common
    // small boat fire causes include backfire into fuel vapour, hot
    // exhausts, oily rags catching fire by themselves and static while
    // refuelling. Section 14 "Emergency calls": a mayday has absolute
    // priority over all traffic and is made only on the skipper's
    // authority. Statewide content the CAT may test, so only questions
    // outside Local waters count, matched on the stem or correct option.
    // The CPR check needs the correct option, as the infant CPR question
    // names the heel of one hand as a wrong option, and the mayday check
    // needs mayday too, as the mobile phone question's correct option
    // names distress priority while testing something else.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const stemAndAnswer = (question: Question): string =>
      `${question.question} ${question.options[question.correctIndex]}`;
    const coldWater = statewide.filter(
      (question) =>
        question.topicId === 'emergencies' &&
        /\bcold water\b/i.test(stemAndAnswer(question)) &&
        /\b25 times\b/i.test(stemAndAnswer(question)),
    );
    expect(coldWater.length).toBeGreaterThanOrEqual(1);
    const childCpr = statewide.filter(
      (question) =>
        question.topicId === 'emergencies' &&
        /\bchild\b/i.test(question.question) &&
        /\bCPR\b/.test(question.question) &&
        /\bheel of one hand\b/i.test(question.options[question.correctIndex]),
    );
    expect(childCpr.length).toBeGreaterThanOrEqual(1);
    const fireCauses = statewide.filter(
      (question) =>
        question.topicId === 'emergencies' &&
        /\bcause/i.test(question.question) &&
        /\bfires?\b/i.test(question.question) &&
        /\b(?:backfire|exhaust|oily rags|static)\b/i.test(question.options[question.correctIndex]),
    );
    expect(fireCauses.length).toBeGreaterThanOrEqual(1);
    const maydayPriority = statewide.filter(
      (question) =>
        question.topicId === 'distress' &&
        /\bmayday\b/i.test(stemAndAnswer(question)) &&
        /\bpriority\b/i.test(question.options[question.correctIndex]) &&
        /\bskipper'?s authority\b/i.test(question.options[question.correctIndex]),
    );
    expect(maydayPriority.length).toBeGreaterThanOrEqual(1);
  });

  it('tests extinguisher colour bands, how far orange smoke is seen, starting an EPIRB by hand and handling a lit flare', () => {
    // Knowledge base section 4 "Fire extinguisher types": foam has a blue
    // band, carbon dioxide a black band and dry chemical powder a white
    // band. Section 4 "Flares, V sheet and other signalling gear": orange
    // smoke is seen up to about 2 nm on a clear day, a lit flare is held
    // downwind and a spent one is cooled in the sea. Section 4 "EPIRBs":
    // started by hand, an EPIRB is held with its antenna vertical and a
    // clear view of the sky, and a red flashing light after about 3 minutes
    // shows it is transmitting. Statewide content the CAT may test, so only
    // questions outside Local waters count, matched on the stem and the
    // correct option, as the bank already names these bands and the 2 nm
    // smoke range as wrong options or in explanations.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const extinguisherBand = statewide.filter(
      (question) =>
        question.topicId === 'fire-safety' &&
        /\b(?:foam|carbon dioxide|CO2|dry (?:chemical )?powder)\b/i.test(question.question) &&
        /\b(?:blue|black|white) band\b/i.test(correctOption(question)),
    );
    expect(extinguisherBand.length).toBeGreaterThanOrEqual(1);
    const smokeRange = statewide.filter(
      (question) =>
        question.topicId === 'signalling-equipment' &&
        /\borange smoke\b/i.test(question.question) &&
        /\b2 (?:nm|nautical miles)\b/i.test(correctOption(question)),
    );
    expect(smokeRange.length).toBeGreaterThanOrEqual(1);
    const epirbByHand = statewide.filter(
      (question) =>
        question.topicId === 'signalling-equipment' &&
        /\bEPIRB\b/.test(question.question) &&
        /\b(?:by hand|manually)\b/i.test(question.question) &&
        /\bvertical\b/i.test(correctOption(question)) &&
        /\bred flashing light\b/i.test(correctOption(question)),
    );
    expect(epirbByHand.length).toBeGreaterThanOrEqual(1);
    const flareHandling = statewide.filter(
      (question) =>
        question.topicId === 'signalling-equipment' &&
        /\bflare\b/i.test(question.question) &&
        /\b(?:light|lit)\b/i.test(question.question) &&
        /\bdownwind\b/i.test(correctOption(question)) &&
        /\bcool\b[^.]*\bsea\b/i.test(correctOption(question)),
    );
    expect(flareHandling.length).toBeGreaterThanOrEqual(1);
  });

  it('tests keeping clear of extra lights, a special mark\'s yellow light, a 12 to 20 m powerboat\'s lights and signals to attract attention', () => {
    // Knowledge base section 6 "Power gives way to" and section 8 "Lights
    // and shapes that mean keep clear": extra lights mean a vessel with
    // special status, so a small boat keeps clear of any vessel showing
    // them. Section 7 "Special marks": a special mark shows a yellow light
    // with a rhythm unlike any white light mark. Section 8 "Power boats
    // under way": from 12 m to under 20 m a powerboat shows a masthead
    // light, sidelights and a stern light, with no all-round white light
    // option. Section 8 "Sound signals": a white hand flare, a light beam
    // directed at the danger, or any light or sound that cannot be mistaken
    // for an authorised signal may attract attention. Statewide content the
    // CAT may test, so only questions outside Local waters count, matched on
    // the stem and the correct option, as the bank already names extra
    // lights, a yellow light and white flares only in explanations or wrong
    // options.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const extraLights = statewide.filter(
      (question) =>
        question.topicId === 'nav-lights' &&
        /\bextra lights\b/i.test(question.question) &&
        /\bkeep clear\b/i.test(correctOption(question)),
    );
    expect(extraLights.length).toBeGreaterThanOrEqual(1);
    const specialMarkLight = statewide.filter(
      (question) =>
        question.topicId === 'cardinal-marks' &&
        /\bspecial mark\b/i.test(question.question) &&
        /\byellow\b/i.test(correctOption(question)),
    );
    expect(specialMarkLight.length).toBeGreaterThanOrEqual(1);
    const powerTwelveToTwenty = statewide.filter(
      (question) =>
        question.topicId === 'nav-lights' &&
        /\bpower ?boat\b/i.test(question.question) &&
        /\b1[2-9] ?m\b/.test(question.question) &&
        /\bmasthead light\b/i.test(correctOption(question)) &&
        /\bsidelights\b/i.test(correctOption(question)) &&
        /\bstern light\b/i.test(correctOption(question)) &&
        !/\ball-round\b/i.test(correctOption(question)),
    );
    expect(powerTwelveToTwenty.length).toBeGreaterThanOrEqual(1);
    const attractAttention = statewide.filter(
      (question) =>
        question.topicId === 'shapes-sounds' &&
        /\battract\b[^.?]*\battention\b/i.test(question.question) &&
        /\bwhite hand flare\b/i.test(correctOption(question)) &&
        /\bcannot be mistaken for an authorised signal\b/i.test(correctOption(question)),
    );
    expect(attractAttention.length).toBeGreaterThanOrEqual(1);
  });

  it('tests what causes tides, the sheltered shore in an offshore breeze, bringing a displacement boat in over a bar and the greatest cause of trailer trouble', () => {
    // Knowledge base section 10 "Tides": tides are caused by the
    // gravitational pull of the sun and moon on the oceans. Section 10
    // "Wind and waves": an offshore breeze gives smaller waves near the
    // windward shore. Section 10 "Coastal bars": a displacement boat comes in
    // very slowly to avoid broaching. Section 11 "Boat and equipment checks":
    // trailer wheel bearings are the greatest cause of trailer trouble.
    // Statewide content the CAT may test, so only questions outside Local
    // waters count, matched on the stem and the correct option, as the bank
    // already names the moon, the windward side and the displacement boat
    // only in other contexts or in explanations.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const tideCause = statewide.filter(
      (question) =>
        question.topicId === 'tides-bars' &&
        /\bcaus(?:e|es|ed)\b[^.?]*\btides?\b/i.test(question.question) &&
        /\bsun\b.*\bmoon\b|\bmoon\b.*\bsun\b/i.test(correctOption(question)),
    );
    expect(tideCause.length).toBeGreaterThanOrEqual(1);
    const shelteredShore = statewide.filter(
      (question) =>
        question.topicId === 'weather' &&
        /\boffshore breeze\b/i.test(question.question) &&
        /\bsmallest waves\b/i.test(question.question) &&
        /\bwindward shore\b/i.test(correctOption(question)),
    );
    expect(shelteredShore.length).toBeGreaterThanOrEqual(1);
    const displacementBar = statewide.filter(
      (question) =>
        question.topicId === 'tides-bars' &&
        /\bdisplacement\b/i.test(question.question) &&
        /\bbar\b/i.test(question.question) &&
        /\bslowly\b/i.test(correctOption(question)) &&
        /\bbroach(?:ing)?\b/i.test(correctOption(question)),
    );
    expect(displacementBar.length).toBeGreaterThanOrEqual(1);
    const trailerTrouble = statewide.filter(
      (question) =>
        question.topicId === 'planning' &&
        /\btrailer trouble\b/i.test(question.question) &&
        /\bwheel bearings\b/i.test(correctOption(question)),
    );
    expect(trailerTrouble.length).toBeGreaterThanOrEqual(1);
  });

  it('tests flotation on boats built after July 2006, what a builders plate shows and where, MSQ endorsement from 15 m, and untreated sewage with 7 to 15 aboard', () => {
    // Knowledge base section 2 "Australian Builders Plate (ABP) and
    // flotation": every boat built after 1 July 2006 must have basic or
    // level flotation; the plate shows the maximum engine power and weight,
    // persons and load, fixed near the steering position. Section 2 "Which
    // boats must be registered": a boat 15 m or over needs MSQ endorsement
    // before registration, a transfer or a change of particulars. Section 3
    // "Pollution": with 7 to 15 people aboard, no untreated sewage within
    // 1 nm of a reef, an island or the mainland. Statewide content the CAT
    // may test, so only questions outside Local waters count, matched on
    // the stem and the correct option, as the bank already names each fact
    // only in explanations or wrong options.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const flotationAfter2006 = statewide.filter(
      (question) =>
        question.topicId === 'registration' &&
        /\b2006\b/.test(question.question) &&
        /\bflotation\b/i.test(question.question) &&
        /\b(?:basic|level) flotation\b/i.test(correctOption(question)),
    );
    expect(flotationAfter2006.length).toBeGreaterThanOrEqual(1);
    const plateContents = statewide.filter(
      (question) =>
        question.topicId === 'registration' &&
        /\bbuilders plate\b/i.test(question.question) &&
        /\bengine power\b/i.test(correctOption(question)) &&
        /\bload\b/i.test(correctOption(question)) &&
        /\bsteering position\b/i.test(correctOption(question)),
    );
    expect(plateContents.length).toBeGreaterThanOrEqual(1);
    const endorsement = statewide.filter(
      (question) =>
        question.topicId === 'registration' &&
        /\bMaritime Safety Queensland endorsement\b|\bMSQ endorsement\b/i.test(question.question) &&
        /\b15 (?:m|metres)\b/i.test(correctOption(question)),
    );
    expect(endorsement.length).toBeGreaterThanOrEqual(1);
    const untreatedNearReef = statewide.filter(
      (question) =>
        question.topicId === 'environment' &&
        /\b(?:[7-9]|1[0-5]) people\b/i.test(question.question) &&
        /\buntreated sewage\b/i.test(question.question) &&
        /\breef\b/i.test(question.question) &&
        /\b1 nautical mile\b/i.test(correctOption(question)),
    );
    expect(untreatedNearReef.length).toBeGreaterThanOrEqual(1);
  });

  it('tests approaching a burning boat from windward, 30 minutes of ventilation after a fuel spill, no radio or phone while refuelling, and the carbon dioxide extinguisher', () => {
    // Knowledge base section 13 "Fire": approach another vessel on fire
    // from windward and stay cautious. Section 11 "Fuel planning": while
    // refuelling, do not operate radios or phones, and if fuel spilt, pump
    // bilges by hand and ventilate the boat wide open for at least 30
    // minutes. Section 4 "Fire extinguisher types": carbon dioxide has a
    // black band and covers classes E and B. Statewide content the CAT may
    // test, so only questions outside Local waters count, matched on the
    // stem and the correct option, as the bank already names each fact
    // only in explanations or wrong options. The windward check skips the
    // question on abandoning your own burning boat, and the carbon dioxide
    // check rejects a vaporising liquid option, as it also covers class E
    // and would be a second right answer.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const approachWindward = statewide.filter(
      (question) =>
        question.topicId === 'emergencies' &&
        question.id !== 'fire-afloat-abandon-windward' &&
        /\b(?:on fire|burning)\b/i.test(question.question) &&
        /\bwindward\b/i.test(correctOption(question)),
    );
    expect(approachWindward.length).toBeGreaterThanOrEqual(1);
    const ventilateAfterSpill = statewide.filter(
      (question) =>
        question.topicId === 'fire-safety' &&
        /\bspil\w*/i.test(question.question) &&
        /\b30 minutes\b/.test(correctOption(question)),
    );
    expect(ventilateAfterSpill.length).toBeGreaterThanOrEqual(1);
    const noRadioOrPhone = statewide.filter(
      (question) =>
        question.topicId === 'fire-safety' &&
        /\bfuel\w*/i.test(question.question) &&
        /\bradio\b/i.test(correctOption(question)) &&
        /\bphone\b/i.test(correctOption(question)),
    );
    expect(noRadioOrPhone.length).toBeGreaterThanOrEqual(1);
    const carbonDioxideElectrical = statewide.filter(
      (question) =>
        question.topicId === 'fire-safety' &&
        /\b(?:electrical|wiring)\b/i.test(question.question) &&
        /\bcarbon dioxide\b/i.test(correctOption(question)) &&
        /\bblack band\b/i.test(correctOption(question)) &&
        !question.options.some((option) => /\bvaporising liquid\b/i.test(option)),
    );
    expect(carbonDioxideElectrical.length).toBeGreaterThanOrEqual(1);
  });

  it('tests irukandji symptoms delayed up to an hour, huddling as a group, a rescuer attached to the boat, and a constrictive bandage for life threatening bleeding', () => {
    // Knowledge base section 13 "Cold water, survival and first aid":
    // irukandji symptoms can be delayed 5 to 60 minutes after the sting,
    // huddling in a group can extend survival time by up to 50 percent,
    // and life threatening limb bleeding takes an uncovered constrictive
    // bandage at least 5 cm wide. Section 13 "Person overboard": a rescuer
    // who must enter the water wears a lifejacket and stays attached to
    // the boat by line. Statewide content the CAT may test, so only
    // questions outside Local waters count, matched on the correct option,
    // as the bank already names each fact only in explanations.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const emergencies = statewide.filter((question) => question.topicId === 'emergencies');
    const irukandjiDelay = emergencies.filter((question) =>
      /\b5 to 60 minutes\b/.test(correctOption(question)),
    );
    expect(irukandjiDelay.length).toBeGreaterThanOrEqual(1);
    const huddle = emergencies.filter(
      (question) =>
        /\bhuddl\w*/i.test(correctOption(question)) &&
        (/\b50 percent\b/.test(correctOption(question)) || /\b50 percent\b/.test(question.explanation)),
    );
    expect(huddle.length).toBeGreaterThanOrEqual(1);
    const tetheredRescuer = emergencies.filter(
      (question) =>
        /\blifejacket\b/i.test(correctOption(question)) &&
        /\b(?:attached|tied|tethered)\b/i.test(correctOption(question)),
    );
    expect(tetheredRescuer.length).toBeGreaterThanOrEqual(1);
    const constrictiveBandage = emergencies.filter(
      (question) =>
        /\bconstrictive bandage\b/i.test(correctOption(question)) &&
        /\b5 cm\b/.test(correctOption(question)),
    );
    expect(constrictiveBandage.length).toBeGreaterThanOrEqual(1);
  });

  it('tests systems moving east over 2 to 3 days, the calmer morning land breeze, warnings renewed every 6 hours, and high pressure lowering the tide', () => {
    // Knowledge base section 10 "Reading a weather map": systems generally
    // move eastward, taking two to three days to cross Australia, and the
    // morning land breeze typically gives better sea conditions early;
    // "Weather sources and products": coastal warnings are renewed every 6
    // hours; "Tides": high pressure lowers the actual sea level and wind
    // pushes water the way it blows. Statewide content the CAT may test, so
    // only questions outside Local waters count, matched on the correct
    // option, as the bank already names each fact only in explanations,
    // wrong options or the low pressure case.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const weather = statewide.filter((question) => question.topicId === 'weather');
    const systemsMoveEast = weather.filter(
      (question) =>
        /\b(?:2 to 3|two to three) days\b/.test(correctOption(question)) && /\beast/i.test(correctOption(question)),
    );
    expect(systemsMoveEast.length).toBeGreaterThanOrEqual(1);
    const morningLandBreeze = weather.filter(
      (question) => /\bmorning\b/i.test(correctOption(question)) && /\bland breeze\b/i.test(correctOption(question)),
    );
    expect(morningLandBreeze.length).toBeGreaterThanOrEqual(1);
    const warningRenewed = weather.filter(
      (question) => /\bwarning\b/i.test(question.question) && /\b6 hours\b/.test(correctOption(question)),
    );
    expect(warningRenewed.length).toBeGreaterThanOrEqual(1);
    const highPressureTide = statewide.filter(
      (question) =>
        question.topicId === 'tides-bars' &&
        /\bhigh\b/i.test(question.question) &&
        /\b(?:less|lower|shallower)\b/i.test(correctOption(question)),
    );
    expect(highPressureTide.length).toBeGreaterThanOrEqual(1);
  });

  it('tests Beaufort force 8 as a gale, force 4\'s wind and waves, the swell height and length scales, and a growing swell warning of a storm', () => {
    // Knowledge base section 10 "Wind and waves" (Workbook s2.9): force 4 is
    // a moderate breeze of 10 to 16 knots with waves about 1 to 1.5 m, and
    // force 8 a gale of 34 to 40 knots; swell height runs low 0 to 2 m,
    // moderate 2 to 4 m and heavy over 4 m, and swell length short under
    // 100 m, average 100 to 200 m and long over 200 m; a growing swell can
    // signal an approaching storm. Statewide content the CAT may test, so
    // only questions outside Local waters count, matched on the correct
    // option, as the bank already names these facts only in explanations
    // and wrong options. The scales check needs a swell figure in metres in
    // the stem, as the sea and swell question's correct option already calls
    // swell long without testing either scale.
    const weather = allQuestions.filter(
      (question) => question.topicId === 'weather' && !isLocalWatersQuestion(question),
    );
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const forceEightGale = weather.filter(
      (question) =>
        /\bforce 8\b/i.test(question.question) &&
        /\bgale\b/i.test(correctOption(question)) &&
        /\b34\b/.test(correctOption(question)),
    );
    expect(forceEightGale.length).toBeGreaterThanOrEqual(1);
    const forceFour = weather.filter(
      (question) => /\bforce 4\b/i.test(question.question) && /\b10 to 16\b/.test(correctOption(question)),
    );
    expect(forceFour.length).toBeGreaterThanOrEqual(1);
    const swellScales = weather.filter(
      (question) =>
        /\bswell\b/i.test(question.question) &&
        /\b\d+ m\b/.test(question.question) &&
        /\b(?:low|moderate)\b/i.test(correctOption(question)) &&
        /\b(?:short|average|long)\b/i.test(correctOption(question)),
    );
    expect(swellScales.length).toBeGreaterThanOrEqual(1);
    const growingSwellStorm = weather.filter(
      (question) => /\bswell\b/i.test(question.question) && /\bstorm\b/i.test(correctOption(question)),
    );
    expect(growingSwellStorm.length).toBeGreaterThanOrEqual(1);
  });

  it('tests how soon an EPIRB alert reaches search authorities, a PWC\'s electronic navigation device, and how many boating drowning victims wore no lifejacket', () => {
    // Knowledge base section 4 "EPIRBs": geostationary satellites can alert
    // search authorities within about 3 minutes, orbiting satellites within
    // about 90 minutes on average; "Anchors, bailing, oars, water, navigation
    // gear": a PWC without a chart or compass should carry an electronic
    // navigation device. Section 13
    // "Cold water, survival and first aid": more than 80 percent of drowning
    // victims in boating deaths were not wearing a lifejacket. Statewide
    // content the CAT may test, so only questions outside Local waters
    // count, matched on the correct option, as the bank already names each
    // fact only in explanations or wrong options, or not at all.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const epirbAlertTime = statewide.filter(
      (question) =>
        question.topicId === 'signalling-equipment' &&
        /\b3 minutes\b/.test(correctOption(question)) &&
        /\b90 minutes\b/.test(correctOption(question)),
    );
    expect(epirbAlertTime.length).toBeGreaterThanOrEqual(1);
    const pwcNavigationDevice = statewide.filter(
      (question) =>
        question.topicId === 'equipment-scales' &&
        /\b(?:PWC|personal watercraft)\b/.test(question.question) &&
        /\belectronic navigation device\b/i.test(correctOption(question)),
    );
    expect(pwcNavigationDevice.length).toBeGreaterThanOrEqual(1);
    const drowningWithoutLifejacket = statewide.filter(
      (question) => question.topicId === 'lifejacket-wearing' && /\b80 percent\b/.test(correctOption(question)),
    );
    expect(drowningWithoutLifejacket.length).toBeGreaterThanOrEqual(1);
  });

  it('tests Queensland using IALA A buoyage, the foam and vaporising liquid extinguisher bands, where the registration label goes, and who is a shipping inspector', () => {
    // Knowledge base section 7: Queensland uses the IALA Buoyage System A
    // (Workbook s4.2). Section 4 "Fire fighting equipment": foam has a blue
    // band and suits classes B and A, vaporising liquid a yellow band and
    // classes E, A and B (QFES Fire Sheet). Section 2 "Registration symbols
    // and labels": the label goes outside on the stern or port side near the
    // symbols, and on a PWC on the port side (Workbook s1.9, s7.2). Section 3
    // "Marine incidents and reporting": shipping inspectors include MSQ
    // marine officers, Queensland Water Police and Boating and Fisheries
    // Patrol officers (Workbook s4.13). Statewide content the CAT may test,
    // so only questions outside Local waters count, matched on the correct
    // option and the cited source, as the bank already names each fact only
    // in explanations or wrong options.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const cites = (question: Question, pattern: RegExp): boolean =>
      question.citations.some((citation) => pattern.test(citation.reference));
    const ialaA = statewide.filter(
      (question) =>
        question.topicId === 'lateral-marks' &&
        /\bQueensland\b/.test(question.question) &&
        /\bIALA Buoyage System A\b/.test(correctOption(question)) &&
        cites(question, /\bsection 4\.2: IALA buoyage system\b/),
    );
    expect(ialaA.length).toBeGreaterThanOrEqual(1);
    const foamAndVaporisingLiquid = statewide.filter(
      (question) =>
        question.topicId === 'fire-safety' &&
        /\bFoam has a blue band and suits classes B and A\b/.test(correctOption(question)) &&
        /\bvaporising liquid has a yellow band and suits classes E, A and B\b/.test(correctOption(question)) &&
        cites(question, /^QFES fire extinguishers information sheet$/),
    );
    expect(foamAndVaporisingLiquid.length).toBeGreaterThanOrEqual(1);
    const registrationLabel = statewide.filter(
      (question) =>
        question.topicId === 'registration' &&
        /\blabel\b/.test(question.question) &&
        /\bPWC\b/.test(question.question) &&
        /\boutside on the stern or the port side near the symbols\b/.test(correctOption(question)) &&
        /\bon the PWC, on the port side\b/.test(correctOption(question)) &&
        cites(question, /\bsection 1\.9: registration\b/) &&
        cites(question, /\bsection 7\.2: PWC registration\b/),
    );
    expect(registrationLabel.length).toBeGreaterThanOrEqual(1);
    const shippingInspector = statewide.filter(
      (question) =>
        question.topicId === 'incidents' &&
        /\bWho counts as a shipping inspector\b/.test(question.question) &&
        /\bMaritime Safety Queensland marine officers\b/.test(correctOption(question)) &&
        /\bQueensland Water Police\b/.test(correctOption(question)) &&
        /\bBoating and Fisheries Patrol officers\b/.test(correctOption(question)) &&
        cites(question, /\bsection 4\.13: marine incident reporting\b/),
    );
    expect(shippingInspector.length).toBeGreaterThanOrEqual(1);
  });

  it('tests anchoring on sand not coral, marking the rode and securing the bitter end, handling the anchor from the cockpit, and allowing for the tide range on a long stay', () => {
    // Knowledge base section 9 "Anchor types": in coral areas anchor on
    // sand, and on coral only in an emergency. "Ground tackle": mark the
    // rode at intervals so you know how much is out, and secure the bitter
    // end to the boat. "Technique": in small boats handle the anchor from
    // the cockpit rather than the foredeck and wear gloves when hauling, and
    // allow for tide range when anchoring for a long stay (Workbook s3.5).
    // Statewide content the CAT may test, so only questions outside Local
    // waters count, matched on the correct option and the cited workbook
    // section, as the bank already names the coral fact only in explanations.
    const anchoring = allQuestions.filter(
      (question) => question.topicId === 'anchoring' && !isLocalWatersQuestion(question),
    );
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const citesWorkbookAnchoring = (question: Question): boolean =>
      question.citations.some((citation) => /\bBoatSafe workbook sections? (?:[\d.]+ and )?3\.5\b/.test(citation.reference));
    const sandNotCoral = anchoring.filter(
      (question) =>
        /\bcoral\b/.test(question.question) &&
        /\bsand\b/.test(correctOption(question)) &&
        /\bcoral only in an emergency\b/.test(correctOption(question)) &&
        citesWorkbookAnchoring(question),
    );
    expect(sandNotCoral.length).toBeGreaterThanOrEqual(1);
    const markedRode = anchoring.filter(
      (question) =>
        /\bMark it at intervals so you know how much is out\b/.test(correctOption(question)) &&
        /\bsecure the bitter end to the boat\b/.test(correctOption(question)) &&
        citesWorkbookAnchoring(question),
    );
    expect(markedRode.length).toBeGreaterThanOrEqual(1);
    const fromTheCockpit = anchoring.filter(
      (question) =>
        /\bsmall boat\b/.test(question.question) &&
        /\bcockpit\b/.test(correctOption(question)) &&
        /\bgloves\b/.test(correctOption(question)) &&
        citesWorkbookAnchoring(question),
    );
    expect(fromTheCockpit.length).toBeGreaterThanOrEqual(1);
    const tideRange = anchoring.filter(
      (question) =>
        /\blong stay\b/.test(question.question) &&
        /\btide range\b/.test(correctOption(question)) &&
        citesWorkbookAnchoring(question),
    );
    expect(tideRange.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the grade C treated sewage distance, drinking water for the trip, a bucket with a rope, and keeping navigation lights unobscured with spare bulbs', () => {
    // Knowledge base section 3 "Pollution": grade C treated sewage may not be
    // discharged within 0.5 nm (926 m) of a person in the water, aquaculture
    // resources or a reef (Workbook s4.14). Section 4 "Anchors, bailing,
    // oars, water, navigation gear": carry enough drinking water for everyone
    // for the trip plus extra for emergencies, and a solid bucket with about
    // 2 m of rope that doubles as bailer and fire bucket (Workbook s2.6 and
    // s2.8; Safety Equipment Factsheet). Section 8 "When lights are
    // required": lights must not be obscured by the superstructure, the
    // masthead or all-round white light sits on the centreline, and spare
    // bulbs are carried at night (Workbook s4.5). Statewide content the CAT
    // may test, so only questions outside Local waters count, matched on the
    // correct option and the cited source, as the bank already names 0.5 nm
    // and the bucket's rope only in wrong options and explanations.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const cites = (question: Question, pattern: RegExp): boolean =>
      question.citations.some((citation) => pattern.test(citation.reference));
    const gradeC = statewide.filter(
      (question) =>
        question.topicId === 'environment' &&
        /\bgrade C treated sewage\b/.test(question.question) &&
        /\b0\.5 nautical miles \(926 m\)/.test(correctOption(question)) &&
        cites(question, /\bsection 4\.14: pollution\b/),
    );
    expect(gradeC.length).toBeGreaterThanOrEqual(1);
    const citesSafetyEquipment = (question: Question): boolean =>
      cites(question, /\bBoatSafe workbook sections 2\.6 and 2\.8\b/) &&
      cites(question, /^Maritime Safety Queensland: safety equipment for recreational ships$/);
    const drinkingWater = statewide.filter(
      (question) =>
        question.topicId === 'equipment-scales' &&
        /\bdrinking water\b/.test(question.question) &&
        /\bEnough for everyone aboard for the trip, plus extra for emergencies\b/.test(correctOption(question)) &&
        citesSafetyEquipment(question),
    );
    expect(drinkingWater.length).toBeGreaterThanOrEqual(1);
    const bucketWithRope = statewide.filter(
      (question) =>
        question.topicId === 'equipment-scales' &&
        /\bbucket\b/.test(question.question) &&
        /\babout 2 m of rope\b/.test(correctOption(question)) &&
        /\bdoubles as a bailer and a fire bucket\b/.test(correctOption(question)) &&
        citesSafetyEquipment(question),
    );
    expect(bucketWithRope.length).toBeGreaterThanOrEqual(1);
    const lightsUnobscured = statewide.filter(
      (question) =>
        question.topicId === 'nav-lights' &&
        /\bsuperstructure cannot hide them\b/.test(correctOption(question)) &&
        /\ball-round white light on the centreline\b/.test(correctOption(question)) &&
        /\bcarry spare bulbs\b/.test(correctOption(question)) &&
        cites(question, /\bsection 4\.5: navigation lights\b/),
    );
    expect(lightsUnobscured.length).toBeGreaterThanOrEqual(1);
  });

  it('tests watching for reflash, cooling an LPG cylinder threatened by fire, checking gas joints with soapy water, and mounting the extinguisher somewhere accessible', () => {
    // Knowledge base section 13 "Fire": once a fire afloat is out, watch for
    // reflash, and cool an LPG cylinder threatened by fire with water,
    // evacuating if flames threaten to engulf it (Workbook s5.3 to s5.8).
    // Section 11 "Boat and equipment checks": check LPG joints with soapy
    // water, never a match (Workbook s2.1 to s2.5). Section 4 "Fire fighting
    // equipment": mount at least one dry powder extinguisher in an
    // accessible dry position, away from likely fire sources (Workbook
    // s2.8). Statewide content the CAT may test, so only questions outside
    // Local waters count, matched on the correct option, as the bank already
    // names these facts only in explanations and wrong options.
    const fireQuestions = allQuestions.filter(
      (question) =>
        (question.topicId === 'fire-safety' || question.topicId === 'emergencies') &&
        !isLocalWatersQuestion(question),
    );
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const reflash = fireQuestions.filter((question) =>
      /\b(?:reflash|flar(?:e|ing) up again|re-?ignit)/i.test(correctOption(question)),
    );
    expect(reflash.length).toBeGreaterThanOrEqual(1);
    const coolCylinder = fireQuestions.filter(
      (question) =>
        /\b(?:LPG|gas) (?:cylinder|bottle)\b/i.test(question.question) && /\bcool\b/i.test(correctOption(question)),
    );
    expect(coolCylinder.length).toBeGreaterThanOrEqual(1);
    const soapyWater = fireQuestions.filter((question) => /\bsoapy water\b/i.test(correctOption(question)));
    expect(soapyWater.length).toBeGreaterThanOrEqual(1);
    const accessibleExtinguisher = fireQuestions.filter(
      (question) =>
        /\bextinguisher\b/i.test(question.question) && /\baccessible\b/i.test(correctOption(question)),
    );
    expect(accessibleExtinguisher.length).toBeGreaterThanOrEqual(1);
  });

  it('tests chest compression depth, what never to do for hypothermia, blocking a hole in the hull, and keeping a stalled engine dry', () => {
    // Knowledge base section 13 "Cold water, survival and first aid":
    // compress the centre of the chest one third of its depth, and never rub
    // or massage the limbs, give alcohol, or use a hot bath or a fire to
    // treat hypothermia (Workbook s5.3 to s5.8; DRSABCD Factsheet). "General
    // emergency response": block any hull holes with whatever slows the
    // inflow (Workbook s5.0 and s5.2). "Engine failure": work under a
    // waterproof cover, as a wet ignition frustrates restarts (Workbook
    // s5.1). Statewide content the CAT may test, so only questions outside
    // Local waters count, matched on the correct option, as the bank already
    // names these facts only in explanations and wrong options.
    const emergencyQuestions = allQuestions.filter(
      (question) => question.topicId === 'emergencies' && !isLocalWatersQuestion(question),
    );
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const compressionDepth = emergencyQuestions.filter((question) => /\bone third\b/i.test(correctOption(question)));
    expect(compressionDepth.length).toBeGreaterThanOrEqual(1);
    const hypothermiaNever = emergencyQuestions.filter(
      (question) =>
        /\bhypotherm/i.test(question.question) &&
        /\b(?:rub|massage|alcohol|hot bath)\b/i.test(correctOption(question)),
    );
    expect(hypothermiaNever.length).toBeGreaterThanOrEqual(1);
    const blockHole = emergencyQuestions.filter(
      (question) => /\bhole\b/i.test(question.question) && /\b(?:block|plug|stuff)/i.test(correctOption(question)),
    );
    expect(blockHole.length).toBeGreaterThanOrEqual(1);
    const dryIgnition = emergencyQuestions.filter(
      (question) =>
        /\bengine\b/i.test(question.question) && /\b(?:waterproof|dry)\b/i.test(correctOption(question)),
    );
    expect(dryIgnition.length).toBeGreaterThanOrEqual(1);
  });

  it('tests how many boating deaths involve falling overboard, fuel planning for the worst conditions, never using a car battery in a boat, and which way to start a three point turn', () => {
    // Knowledge base section 13 "Person overboard": most boating fatalities
    // involve people falling overboard, even in calm water near shore
    // (Workbook s5.3 to s5.8). Section 11 "Fuel planning" and section 17
    // "Fuel management and engine sense": calculate fuel use for the worst
    // conditions expected, as rough water and headwinds raise consumption
    // (Workbook s2.1 to s2.5 and s1.2 to s1.6). Section 11 "Boat and
    // equipment checks": never use car batteries in boats (Workbook s2.1 to
    // s2.5; Pre-Departure Factsheet). Section 12 "Wind, tide and steering
    // effects": with a right-handed propeller, begin a three point turn with
    // the first leg to starboard (Workbook s3.1). Statewide content the CAT
    // may test, so only questions outside Local waters count, matched on the
    // correct option, as the bank already names these facts only in
    // explanations and wrong options.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const overboardDeaths = statewide.filter(
      (question) =>
        question.topicId === 'emergencies' &&
        /\b(?:deaths?|fatalit)/i.test(question.question) &&
        /\boverboard\b/i.test(correctOption(question)),
    );
    expect(overboardDeaths.length).toBeGreaterThanOrEqual(1);
    const worstConditionsFuel = statewide.filter(
      (question) =>
        question.topicId === 'planning' &&
        /\bfuel\b/i.test(question.question) &&
        /\b(?:worst|rough)\b/i.test(correctOption(question)),
    );
    expect(worstConditionsFuel.length).toBeGreaterThanOrEqual(1);
    const noCarBattery = statewide.filter(
      (question) =>
        /\bbatter(?:y|ies)\b/i.test(question.question) && /\bcar batter(?:y|ies)\b/i.test(correctOption(question)),
    );
    expect(noCarBattery.length).toBeGreaterThanOrEqual(1);
    const threePointTurn = statewide.filter(
      (question) =>
        question.topicId === 'boat-handling' &&
        /\bthree.point turn\b/i.test(question.question) &&
        /\bstarboard\b/i.test(correctOption(question)),
    );
    expect(threePointTurn.length).toBeGreaterThanOrEqual(1);
  });

  it('tests VHF channel 67 and HF 8176 kHz for weather, the Cairns and Gladstone coast stations\' reach, and moving a securite message to a working frequency', () => {
    // Knowledge base section 14 "Radio equipment": VHF channel 67 carries
    // weather in many areas, HF weather broadcasts are on 8176 kHz (also
    // section 10 "Weather sources and products", Workbook s2.9), and the
    // Queensland coast radio stations at Cairns and Gladstone cover coastal
    // waters to at least 200 nm seaward. Section 14 "Emergency calls
    // (spoken procedures)": a securite call may go out on a distress
    // frequency, but the message itself moves to a working frequency
    // (Workbook s6.2 and s6.3). Statewide content the CAT may test, so only
    // questions outside Local waters count, matched on the correct option,
    // as the bank already names these facts only in explanations and wrong
    // options.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const vhfWeather = statewide.filter(
      (question) => /\bweather\b/i.test(question.question) && /\b67\b/.test(correctOption(question)),
    );
    expect(vhfWeather.length).toBeGreaterThanOrEqual(1);
    const hfWeather = statewide.filter(
      (question) => /\bweather\b/i.test(question.question) && /\b8176\b/.test(correctOption(question)),
    );
    expect(hfWeather.length).toBeGreaterThanOrEqual(1);
    const coastStations = statewide.filter(
      (question) =>
        /\b200\b/.test(correctOption(question)) && /\b(?:Cairns|Gladstone)\b/.test(correctOption(question)),
    );
    expect(coastStations.length).toBeGreaterThanOrEqual(1);
    const securiteMessage = statewide.filter(
      (question) =>
        /\bs[eé]curit[eé]\b/i.test(question.question) &&
        /\bworking (?:frequency|channel)\b/i.test(correctOption(question)),
    );
    expect(securiteMessage.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the 2 nm EPIRB belt around islands too small for the maps, the diver\'s inflatable diving jacket, showing proof of EPIRB registration, and a 4 kW boat needing registration but no licence', () => {
    // Knowledge base section 5 "Definitions": the 2 nm EPIRB belt runs
    // around any land above the highest water mark, including islands too
    // small to show on the maps. Section 4 "Lifejackets": a diver wearing an
    // inflatable diving jacket on a boat engaged in diving is the exception
    // to carrying a lifejacket for each person (rule-corrections.md "Levels
    // required by water" accepts one in smooth waters). Section 4 "EPIRBs":
    // proof of AMSA registration must be shown to marine inspectors. Section
    // 1 "RMDL": a boat with a 4 kW motor must be registered but can be
    // driven unlicensed. Statewide content the CAT may test, so only
    // questions outside Local waters count, as the bank already names these
    // facts only in a Local waters question, explanations and wrong options.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const islandBelt = statewide.filter(
      (question) =>
        question.topicId === 'water-limits' &&
        /\bisland|islet\b/i.test(question.question) &&
        /\bmap\b/i.test(question.question) &&
        /\bany land\b|\btoo small\b/i.test(correctOption(question)),
    );
    expect(islandBelt.length).toBeGreaterThanOrEqual(1);
    const divingJacket = statewide.filter(
      (question) =>
        /diving jacket/i.test(question.question) &&
        /\bno\b/i.test(correctOption(question)) &&
        /div/i.test(correctOption(question)),
    );
    expect(divingJacket.length).toBeGreaterThanOrEqual(1);
    const epirbProof = statewide.filter(
      (question) =>
        question.topicId === 'signalling-equipment' &&
        /\bEPIRB\b/.test(question.question) &&
        /officer|inspector/i.test(question.question) &&
        /regist/i.test(correctOption(question)),
    );
    expect(epirbProof.length).toBeGreaterThanOrEqual(1);
    const fourKilowatt = statewide.filter(
      (question) =>
        question.topicId === 'licences' &&
        /\b4 kW\b/.test(question.question) &&
        /regist/i.test(correctOption(question)) &&
        /no (marine )?licence/i.test(correctOption(question)),
    );
    expect(fourKilowatt.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the pan pan call format, a seriously ill crew member as a pan pan, anchorages exposed to the west or south west before a cold front, and staying upwind of home shelter', () => {
    // Knowledge base section 14 "Emergency calls (spoken procedures)": pan
    // pan is the urgency call when distress is not justified, such as a
    // seriously ill crew member, made as "pan pan" three times, "hello all
    // stations" three times, then the boat name and call sign three times
    // (Workbook s6.2 and s6.3). Section 10 "Reading a weather map": a cold
    // front brings a short burst of violent weather then stronger west or
    // south west winds, so beware overnight anchorages exposed to the west
    // or south west; "Wind and waves": plan to be upwind of home shelter if
    // the wind will rise (Workbook s2.9). Statewide content the CAT may
    // test, so only questions outside Local waters count, matched on the
    // correct option, as the bank already names "hello all stations" only
    // in a wrong option and an explanation.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const panPanFormat = statewide.filter(
      (question) =>
        question.topicId === 'distress' &&
        /\bpan pan\b/i.test(correctOption(question)) &&
        /\bhello all stations\b/i.test(correctOption(question)),
    );
    expect(panPanFormat.length).toBeGreaterThanOrEqual(1);
    const illCrew = statewide.filter(
      (question) =>
        question.topicId === 'distress' &&
        /\bill\b/i.test(question.question) &&
        /\bpan pan\b/i.test(correctOption(question)),
    );
    expect(illCrew.length).toBeGreaterThanOrEqual(1);
    const coldFrontAnchorage = statewide.filter(
      (question) =>
        question.topicId === 'weather' &&
        (/\bcold front\b/i.test(question.question) || /\bcold front\b/i.test(correctOption(question))) &&
        /\bwest\b/i.test(correctOption(question)),
    );
    expect(coldFrontAnchorage.length).toBeGreaterThanOrEqual(1);
    const upwindOfShelter = statewide.filter(
      (question) => question.topicId === 'weather' && /\bupwind\b/i.test(correctOption(question)),
    );
    expect(upwindOfShelter.length).toBeGreaterThanOrEqual(1);
  });

  it('tests fishing line round the propeller shaft, the outboard spares to carry, fresh fuel and retrieving at a ramp', () => {
    // Knowledge base section 11 "Boat and equipment checks": change the
    // gearbox oil and check the shaft for fishing line, a common cause of
    // leaking seals, and carry spare shear pins, a propeller and a spanner.
    // Section 11 "Fuel planning": use fresh fuel, as old two stroke premix
    // breaks down and sludges, and keep tanks topped up and closed to limit
    // condensation (Workbook s2.1 to s2.5). Section 11 "Launching and
    // retrieving": retrieval reverses launching, ending with pulling the bung
    // to drain the bilge (Workbook s3.2). Statewide content the CAT may test,
    // so only questions outside Local waters count, matched on the stem and
    // the correct option, as the bank already names fishing line only in
    // garbage questions.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const stemOrCorrect = (question: Question, pattern: RegExp): boolean =>
      pattern.test(question.question) || pattern.test(correctOption(question));
    const shaftFishingLine = statewide.filter(
      (question) =>
        question.topicId === 'planning' &&
        stemOrCorrect(question, /\bfishing line\b/i) &&
        stemOrCorrect(question, /\bseals?\b/i),
    );
    expect(shaftFishingLine.length).toBeGreaterThanOrEqual(1);
    const outboardSpares = statewide.filter(
      (question) => question.topicId === 'planning' && /\bshear pins?\b/i.test(correctOption(question)),
    );
    expect(outboardSpares.length).toBeGreaterThanOrEqual(1);
    const freshFuel = statewide.filter(
      (question) =>
        question.topicId === 'planning' && /\b(?:premix|condensation|fresh fuel)\b/i.test(correctOption(question)),
    );
    expect(freshFuel.length).toBeGreaterThanOrEqual(1);
    const launchingTopic = allQuestions.find((question) => question.id === 'hull-fire-ramp-launching')?.topicId;
    expect(launchingTopic).toBeDefined();
    const retrieving = statewide.filter(
      (question) =>
        question.topicId === launchingTopic &&
        /\bretriev/i.test(question.question) &&
        /\bbung\b/i.test(correctOption(question)),
    );
    expect(retrieving.length).toBeGreaterThanOrEqual(1);
  });

  it('tests what causes a capsize, preventing seasickness, a PWC\'s checks before launching and riding a PWC in through surf', () => {
    // Knowledge base section 13 "Capsize": overloading (reduced freeboard),
    // poor weight distribution and unexpected waves cause capsizes; aim the
    // bow into waves. Section 13 "Cold water, survival and first aid":
    // prevent seasickness by avoiding alcohol and rich food, watching the
    // horizon, staying in fresh air and taking medication before the trip
    // (Workbook s5.3 to s5.8). Section 16 "PWC pre-departure and assessment
    // points": before launching, confirm the intake grate is clear and lock
    // down compartments and seats (PWCL Standard Units 1 to 3, Workbook
    // s7.3). Section 16 "Freestyling and surf": coming in, ride behind a wave,
    // not on its face (Workbook s7.0). Statewide content the CAT may test, so
    // only questions outside Local waters count, matched on the stem and the
    // correct option, as the bank already names capsize causes only as a
    // wrong option and seasickness only in a drug rules question.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const capsizeCauses = statewide.filter(
      (question) =>
        question.topicId === 'emergencies' &&
        ((/\boverload/i.test(correctOption(question)) && /\bweight\b/i.test(correctOption(question))) ||
          (/\bwaves?\b/i.test(question.question) && /\bbow\b/i.test(correctOption(question)))),
    );
    expect(capsizeCauses.length).toBeGreaterThanOrEqual(1);
    const seasickness = statewide.filter(
      (question) =>
        question.topicId === 'emergencies' &&
        /\bseasick/i.test(question.question) &&
        /\b(?:horizon|fresh air)\b/i.test(correctOption(question)),
    );
    expect(seasickness.length).toBeGreaterThanOrEqual(1);
    const prelaunchChecks = statewide.filter(
      (question) =>
        question.topicId === 'pwc' &&
        /\b(?:compartments?|seats?)\b/i.test(correctOption(question)) &&
        /\bintake\b/i.test(correctOption(question)),
    );
    expect(prelaunchChecks.length).toBeGreaterThanOrEqual(1);
    const ridingInThroughSurf = statewide.filter(
      (question) =>
        question.topicId === 'pwc' &&
        /\bsurf\b|\bwaves?\b/i.test(question.question) &&
        /\bbehind\b/i.test(correctOption(question)),
    );
    expect(ridingInThroughSurf.length).toBeGreaterThanOrEqual(1);
  });

  it('tests required versus recommended equipment, the checks before every trip, what seaworthiness covers and what counts as waterskiing', () => {
    // Knowledge base section 4 "Framework": required equipment must be
    // carried, while recommended equipment is suggested so you meet the
    // general safety obligation (Workbook s2.6; Safety Equipment Factsheet).
    // Section 11 "Boat and equipment checks": before every trip test the
    // radio, ideally by logging on, carry up to date charts showing ports of
    // refuge, have the anchor rigged and ready, a sharp knife handy, engine
    // oil and coolant checked and the self-drainers clear (Workbook s2.1 to
    // s2.5). Section 3 "The general safety obligation": seaworthiness covers
    // a boat and propulsion suited to the activity and area, the hull's
    // condition, loading with adequate freeboard, the required equipment,
    // the limits of skipper and crew and following regulations such as
    // navigation lights at night (Workbook s1.8). Section 15: waterskiing
    // includes towing on bare feet, inflatable toys, boards or a parasail,
    // and the owner or master confirms the waterway is safe (Workbook
    // s4.10). Statewide content the CAT may test, so only questions outside
    // Local waters count, matched on the correct option or the explanation.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const teaches = (question: Question, ...patterns: RegExp[]): boolean =>
      patterns.every((pattern) => pattern.test(correctOption(question)) || pattern.test(question.explanation));
    const inTopic = (topicId: string, ...patterns: RegExp[]): Question[] =>
      statewide.filter((question) => question.topicId === topicId && teaches(question, ...patterns));
    const requiredVersusRecommended = inTopic(
      'equipment-scales',
      /\brequired\b/i,
      /\brecommended\b/i,
      /\bgeneral safety obligation\b/i,
    );
    expect(requiredVersusRecommended.length).toBeGreaterThanOrEqual(1);
    const radioAndCharts = inTopic('planning', /\bradio\b/i, /\blogging on\b/i, /\bports? of refuge\b/i);
    expect(radioAndCharts.length).toBeGreaterThanOrEqual(1);
    const boatChecks = inTopic(
      'planning',
      /\banchor rigged\b/i,
      /\bsharp knife\b/i,
      /\bcoolant\b/i,
      /\bself-drainers\b/i,
    );
    expect(boatChecks.length).toBeGreaterThanOrEqual(1);
    const seaworthiness = inTopic('incidents', /\bseaworth/i, /\bhull\b/i, /\bfreeboard\b/i, /\brequired equipment\b/i);
    expect(seaworthiness.length).toBeGreaterThanOrEqual(1);
    const seaworthinessLimitsAndLights = inTopic(
      'incidents',
      /\bseaworth/i,
      /\blimits of the skipper and crew\b/i,
      /\bnavigation lights at night\b/i,
    );
    expect(seaworthinessLimitsAndLights.length).toBeGreaterThanOrEqual(1);
    const whatCountsAsWaterskiing = inTopic(
      'towing',
      /\bwaterskiing\b/i,
      /\bbare feet\b/i,
      /\binflatable toys?\b/i,
      /\bparasail\b/i,
    );
    expect(whatCountsAsWaterskiing.length).toBeGreaterThanOrEqual(1);
    const safeWaterway = inTopic('towing', /\bowner or master\b/i, /\b(?:depth|deep)\b/i, /\bturn\b/i, /\bhazards\b/i);
    expect(safeWaterway.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the other hull forms, the lag before a boat answers its helm and throttle, and the coastal forecast synopsis looking 36 hours ahead', () => {
    // Knowledge base section 12 "Hulls and propulsion": a semi-displacement
    // hull has a deep V forward, needs big engines to plane and rides softly
    // offshore; a catamaran is stable and turns flat; a cathedral or tri hull
    // is stable and turns well; inflatables and RIBs are stable with a soft,
    // wet ride but prone to punctures and UV damage. Section 12 "Wind, tide
    // and steering effects": a boat responds to helm and throttle after a
    // lag, so anticipate it in close quarters (Workbook s3.1). Section 10
    // "Weather sources and products": coastal forecasts include a synopsis
    // of the highs, lows and fronts expected over the next 36 hours
    // (Workbook s2.9). Statewide content the CAT may test, so only questions
    // outside Local waters count, matched on the correct option or the
    // explanation.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const teaches = (question: Question, ...patterns: RegExp[]): boolean =>
      patterns.every((pattern) => pattern.test(correctOption(question)) || pattern.test(question.explanation));
    const inTopic = (topicId: string, ...patterns: RegExp[]): Question[] =>
      statewide.filter((question) => question.topicId === topicId && teaches(question, ...patterns));
    const semiDisplacement = inTopic(
      'boat-handling',
      /\bsemi-displacement\b/i,
      /\bdeep V forward\b/i,
      /\bbig engines to plane\b/i,
      /\b(?:soft ride|rides softly) offshore\b/i,
    );
    expect(semiDisplacement.length).toBeGreaterThanOrEqual(1);
    const catamaranTurnsFlat = inTopic('boat-handling', /\bcatamaran\b/i, /\bstable\b/i, /\bturns flat\b/i);
    expect(catamaranTurnsFlat.length).toBeGreaterThanOrEqual(1);
    const cathedralTurnsWell = inTopic('boat-handling', /\bcathedral or tri hull\b/i, /\bstable\b/i, /\bturns well\b/i);
    expect(cathedralTurnsWell.length).toBeGreaterThanOrEqual(1);
    const inflatablesAndRibs = inTopic(
      'boat-handling',
      /\binflatables?\b/i,
      /\bRIBs?\b/,
      /\bwet ride\b/i,
      /\bpunctures\b/i,
      /\bUV\b/,
    );
    expect(inflatablesAndRibs.length).toBeGreaterThanOrEqual(1);
    const helmLag = inTopic('boat-handling', /\bhelm\b/i, /\bthrottle\b/i, /\blag\b/i, /\bclose quarters\b/i);
    expect(helmLag.length).toBeGreaterThanOrEqual(1);
    const forecastSynopsis = inTopic('weather', /\bsynopsis\b/i, /\bhighs, lows and fronts\b/i, /\b36 hours\b/i);
    expect(forecastSynopsis.length).toBeGreaterThanOrEqual(1);
  });

  it('tests extra lighting in a busy anchorage, ropes trailing near the propeller, boating clothes you can swim in and satellite phones for long range calls', () => {
    // Knowledge base section 8 "Non-powered and anchored boats": anchor
    // lights are compulsory sunset to sunrise, and you show extra
    // (non-navigation) lighting in busy anchorages (Workbook s4.5). Section
    // 11 "Boat and equipment checks": dress against sun, wind and cold,
    // avoid clothing that kills buoyancy and test that you can swim in your
    // boating clothes; when taking off, check for trailing ropes near the
    // propeller (Workbook s2.1 to s2.5). Section 14 "Radio equipment":
    // satellite phones and terminals are expensive but the preferred long
    // range option, especially with HF coast monitoring's uncertain future
    // (Workbook s6.2 and s6.3). Statewide content the CAT may test, so only
    // questions outside Local waters count, matched on the correct option or
    // the explanation.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const teaches = (question: Question, ...patterns: RegExp[]): boolean =>
      patterns.every((pattern) => pattern.test(correctOption(question)) || pattern.test(question.explanation));
    const inTopic = (topicId: string, ...patterns: RegExp[]): Question[] =>
      statewide.filter((question) => question.topicId === topicId && teaches(question, ...patterns));
    const busyAnchorage = inTopic('nav-lights', /\bbusy anchorage\b/i);
    expect(busyAnchorage.length).toBeGreaterThanOrEqual(1);
    const trailingRopes = inTopic('planning', /\btrailing\b/, /\bpropeller\b/);
    expect(trailingRopes.length).toBeGreaterThanOrEqual(1);
    const swimInClothes = inTopic('planning', /\bswim\b/, /\bcloth/);
    expect(swimInClothes.length).toBeGreaterThanOrEqual(1);
    const satellitePhones = inTopic('distress', /\bsatellite phone/i);
    expect(satellitePhones.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the fishing cones, the not under command lights, the motor-sailing cone and the lights of a tow over 200 m', () => {
    // Knowledge base section 8 "Lights and shapes that mean keep clear": by
    // day a vessel fishing or trawling shows two cones with their points
    // together, one above the other (COLREGS rule 26); a vessel not under
    // command shows two all-round red lights in a vertical line, and two
    // balls by day (rule 27); a power-driven vessel towing shows three
    // masthead lights in a vertical line when the tow is longer than 200 m,
    // and a towing light above its stern light (rule 24). Section 8
    // "Sailing boats under way": by day a vessel under sail that is also
    // driven by its engine shows a cone, point down (rule 25). Statewide
    // content the CAT may test, so only questions outside Local waters
    // count, matched on the correct option, as the bank otherwise names
    // these signals only in wrong options or explanations.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const citesColregs = (question: Question): boolean =>
      question.citations.some((citation) => /COLREGS/.test(citation.reference));
    const answers = (topicId: string, pattern: RegExp): Question[] =>
      statewide.filter(
        (question) => question.topicId === topicId && pattern.test(correctOption(question)) && citesColregs(question),
      );
    const fishingCones = answers('shapes-sounds', /points together/i);
    expect(fishingCones.length).toBeGreaterThanOrEqual(1);
    const notUnderCommand = [
      ...answers('nav-lights', /two (all-round )?red lights/i),
      ...answers('shapes-sounds', /two (black )?balls/i),
    ];
    expect(notUnderCommand.length).toBeGreaterThanOrEqual(1);
    const motorSailingCone = answers('shapes-sounds', /point down/i);
    expect(motorSailingCone.length).toBeGreaterThanOrEqual(1);
    const longTow = answers('nav-lights', /towing light|three masthead/i);
    expect(longTow.length).toBeGreaterThanOrEqual(1);
  });

  it('tests riding a hired PWC without a PWCL, where the 200 m freestyling rule applies, testing the kill switch lanyard and riding in pairs', () => {
    // Knowledge base section 1 "PWCL": a person may operate a PWC without a
    // licence in limited cases on a PWC hired from a licensed hirer, under
    // the hirer's stated restrictions (Workbook Introduction and s7.1; PWCL
    // Standard). Section 16 "Freestyling and surf": the 200 m freestyling and
    // wave jumping rule applies in coastal waters where dwellings within
    // 100 m of the shoreline are visible and nearby, and coastal waters
    // exclude dams and non-tidal inland waters (Workbook s7.0; PWCL
    // Standard). Section 16 "Safety systems": test the kill switch lanyard
    // before every trip, and ride in pairs where possible, especially
    // offshore or wave jumping. Statewide content the CAT may test, so only
    // questions outside Local waters count, matched on the correct option,
    // as the bank otherwise names these facts only in explanations.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const answers = (topicId: string, ...patterns: RegExp[]): Question[] =>
      statewide.filter(
        (question) =>
          question.topicId === topicId && patterns.every((pattern) => pattern.test(correctOption(question))),
      );
    const hiredPwc = answers('licences', /\bwithout (?:a )?(?:PWCL|licence)\b/i).filter((question) =>
      /\bhire/i.test(question.question),
    );
    expect(hiredPwc.length).toBeGreaterThanOrEqual(1);
    const freestylingWaters = answers('pwc', /\b(dams?|inland|non-tidal|coastal)\b/i);
    expect(freestylingWaters.length).toBeGreaterThanOrEqual(1);
    const lanyardEveryTrip = answers('pwc', /\blanyard\b/i, /\bevery (trip|ride)\b/i);
    expect(lanyardEveryTrip.length).toBeGreaterThanOrEqual(1);
    const ridingInPairs = answers('pwc', /\bpairs?\b/i);
    expect(ridingInPairs.length).toBeGreaterThanOrEqual(1);
  });

  it('tests assuming you are overtaking when in doubt, and a sailing boat keeping clear of a vessel not under command or restricted in its ability to manoeuvre', () => {
    // Knowledge base section 6 "Power boat encounters": if in doubt, assume
    // you are overtaking, and a later change of bearing never turns an
    // overtaking boat into a crossing one (COLREGS rule 13). Section 6
    // "Sailing boat rules": a sailing boat under way keeps out of the way of
    // a vessel not under command or restricted in its ability to manoeuvre
    // (COLREGS rule 18). These back the give-way-power and give-way-sail
    // lesson key points, so a question must recall each one. Statewide
    // content the CAT may test, so only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const assumeOvertaking = statewide.filter(
      (question) =>
        question.topicId === 'give-way-power' &&
        /\bin doubt\b/i.test(`${question.question} ${correctOption(question)}`) &&
        /\bovertaking\b/i.test(correctOption(question)),
    );
    expect(assumeOvertaking.length).toBeGreaterThanOrEqual(1);
    const sailKeepsClear = statewide.filter(
      (question) =>
        question.topicId === 'give-way-sail' &&
        /\b(not under command|restricted in (its|their) ability to manoeuvre)\b/i.test(question.question) &&
        /\bkeep(s)? clear\b/i.test(correctOption(question)),
    );
    expect(sailKeepsClear.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the not under command day shape, the anchored boat under 7 m exemption and the light arcs', () => {
    // Knowledge base section 8 "Lights and shapes that mean keep clear": by
    // day a vessel not under command shows two balls in a vertical line
    // (COLREGS rule 27). "Non-powered and anchored boats": a boat under 7 m
    // at anchor need not show the ball or anchor lights unless it is in or
    // near a narrow channel, fairway or anchorage, or where other vessels
    // normally navigate (rule 30). "Reading a vessel's lights": each
    // sidelight shows from right ahead to 22.5 degrees abaft the beam, and
    // the stern light 67.5 degrees either side of right aft (rule 21). The
    // bank named two balls only in wrong options and explanations, and
    // tested neither the exemption nor the arcs. Statewide content the CAT
    // may test, so only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const notUnderCommandShape = statewide.filter(
      (question) =>
        question.topicId === 'shapes-sounds' &&
        /\btwo black balls\b/i.test(question.question) &&
        /\bnot under command\b/i.test(correctOption(question)),
    );
    expect(notUnderCommandShape.length).toBeGreaterThanOrEqual(1);
    const smallBoatAnchored = statewide.filter((question) => {
      const answer = correctOption(question);
      const stemAndAnswer = `${question.question} ${answer}`;
      return (
        question.topicId === 'nav-lights' &&
        /\b(under 7 (m|metres)|5 (m|metre))\b/i.test(stemAndAnswer) &&
        /\banchor/i.test(stemAndAnswer) &&
        /\bneed not show\b/i.test(answer) &&
        /\bball\b/i.test(answer) &&
        /\banchor light\b/i.test(answer)
      );
    });
    expect(smallBoatAnchored.length).toBeGreaterThanOrEqual(1);
    const lightArcs = statewide.filter(
      (question) => question.topicId === 'nav-lights' && /\b(67\.5|22\.5) degrees\b/.test(correctOption(question)),
    );
    expect(lightArcs.length).toBeGreaterThanOrEqual(1);
  });

  it('tests lifejackets on as conditions worsen, heading out over a bar, the fuel nozzle and warm drinks for hypothermia', () => {
    // Knowledge base section 10 "Wind and waves": put lifejackets on if
    // conditions deteriorate, and section 13 "General emergency response":
    // get lifejackets on in an emergency. Section 10 "Coastal bars": going
    // out, take waves close to head on, aim for the saddles between peaks
    // and accelerate without getting airborne. Section 11 "Fuel planning":
    // keep nozzle contact against static sparks. Section 13 "Cold water,
    // survival and first aid": give warm sweet drinks only if conscious.
    // The bank stated these only in explanations or wrong options. Statewide
    // content the CAT may test, so only questions outside Local waters count.
    const statewide = allQuestions.filter((question) => !isLocalWatersQuestion(question));
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const lifejacketsOn = statewide.filter(
      (question) =>
        (question.topicId === 'weather' || question.topicId === 'emergencies') &&
        /\blifejackets? on\b/i.test(correctOption(question)),
    );
    expect(lifejacketsOn.length).toBeGreaterThanOrEqual(1);
    const barGoingOut = statewide.filter(
      (question) =>
        question.topicId === 'tides-bars' &&
        (/\bsaddles?\b/i.test(correctOption(question)) || /\bairborne\b/i.test(correctOption(question))),
    );
    expect(barGoingOut.length).toBeGreaterThanOrEqual(1);
    const fuelNozzle = statewide.filter(
      (question) => question.topicId === 'fire-safety' && /\bnozzle\b/i.test(correctOption(question)),
    );
    expect(fuelNozzle.length).toBeGreaterThanOrEqual(1);
    const warmDrinkIfConscious = statewide.filter(
      (question) => question.topicId === 'emergencies' && /\bconscious\b/i.test(correctOption(question)),
    );
    expect(warmDrinkIfConscious.length).toBeGreaterThanOrEqual(1);
  });

  it('tests the 2 m of chain a boat over 5 m needs and the 27 m of cable for a 5 to 8 m boat in smooth waters', () => {
    // Knowledge base section 4 "Anchors, bailing, oars, water, navigation
    // gear": boats over 5 m need at least 2 m of chain between anchor and
    // rope, and in smooth waters a boat from 5 m to under 8 m needs one
    // anchor with at least 27 m of cable. The chain fact is tested by a
    // stem naming chain and a boat over 5 m with 2 m as the correct option;
    // the cable row had been stated only in explanations and wrong options.
    // Statewide content the CAT may test, so only questions outside Local
    // waters count.
    const scaleQuestions = allQuestions.filter(
      (question) => !isLocalWatersQuestion(question) && question.topicId === 'equipment-scales',
    );
    const correctOption = (question: Question): string => question.options[question.correctIndex];
    const chainOver5m = scaleQuestions.filter(
      (question) =>
        /\bchain\b/i.test(`${question.question} ${correctOption(question)}`) &&
        /\bover 5 (m|metres)\b/i.test(`${question.question} ${correctOption(question)}`) &&
        /\b2 (m|metres)\b/i.test(correctOption(question)),
    );
    expect(chainOver5m.length).toBeGreaterThanOrEqual(1);
    const boatLengths = (text: string): number[] =>
      [...text.matchAll(/\b(\d+(?:\.\d+)?) ?(?:m|metres?)\b/g)].map((match) => Number(match[1]));
    const cable5To8mSmooth = scaleQuestions.filter(
      (question) =>
        /(?<!partially )\bsmooth waters\b|\brivers?\b/i.test(question.question) &&
        boatLengths(question.question).some((length) => length >= 5 && length < 8) &&
        /\b27 (m|metres)\b/i.test(correctOption(question)),
    );
    expect(cable5To8mSmooth.length).toBeGreaterThanOrEqual(1);
  });

  it('renders every scene, including all its vessels', () => {
    for (const question of allQuestions) {
      const svg = renderScene(question.scene);
      expect(svg.startsWith('<svg '), question.id).toBe(true);
      for (const vessel of question.scene.vessels) {
        expect(svg, `${question.id} vessel ${vessel.id}`).toContain(`data-vessel-id="${vessel.id}"`);
      }
      for (const _ of question.scene.swimmers ?? []) {
        expect(svg, `${question.id} swimmers`).toContain('data-element="swimmer"');
      }
    }
  });
});
