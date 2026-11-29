/**
 * Hand-authored Local waters questions: region-specific content for the
 * owner's home waters (Moreton Bay and Brisbane, the Gold Coast, the
 * Sunshine Coast). Practice deals them like any other area; no mock test
 * form ever does, because the CAT tests statewide rules only (see Local
 * waters in CONTEXT.md). Every fact comes from docs/knowledge-base.md
 * (sections 5 and 16) or docs/rule-corrections.md, and the authoring
 * pattern follows exemplars.ts: correct answer first, card scenes with no
 * giveaways.
 */

import type { Citation, Question } from '../model.ts';
import { msqPwc, msqWaterLimits, TOMSR_URL, tomsrCitation } from '../citations.ts';
import { cardScene } from './scenes.ts';

const partiallySmoothSchedule: Citation = {
  reference: 'Transport Operations (Marine Safety) Regulation 2016, schedule 7 (partially smooth waters)',
  url: TOMSR_URL,
};

const lakeWivenhoeZone: Citation = {
  reference: 'Transport Operations (Marine Safety) Regulation 2016 (Lake Wivenhoe marine zone)',
  url: TOMSR_URL,
};

const noosaRiverZone: Citation = {
  reference: 'Transport Operations (Marine Safety) Regulation 2016 (Noosa River Marine Zone)',
  url: TOMSR_URL,
};

const freestylingRestrictions = tomsrCitation('86', 'freestyling restrictions');

export const localWatersQuestions: Question[] = [
  {
    id: 'local-moreton-island-half-mile',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You stop for lunch 0.3 nautical miles off a beach on the bay side of Moreton Island, inside the partially smooth limits of Moreton Bay. How do the water limits treat the water where you are?',
    options: [
      'As smooth waters, because you are within 0.5 nautical miles of land.',
      'As partially smooth waters, like the rest of the bay.',
      'As open waters, because Moreton Island faces the ocean.',
      'As smooth waters only if you are within 2 nautical miles of the mainland.',
    ],
    correctIndex: 0,
    explanation: 'Inside partially smooth limits, the waters within 0.5 nautical miles of land count as smooth, and an island shore is land just as the mainland is. Head further out into the bay and you are back in partially smooth waters, with the extra equipment they require.',
    citations: [partiallySmoothSchedule, msqWaterLimits],
    scene: cardScene('local-moreton-island-half-mile', 'Stopped off a Moreton Island beach', 'chart', 'Off the bay side of Moreton Island'),
  },
  {
    id: 'local-moreton-bay-epirb-rock',
    topicId: 'local-moreton-bay-brisbane',
    question: 'Beyond the partially smooth limits of Moreton Bay, you pass a small rock that is never covered by the sea but is too small to show on the water limits map. Does it count as land for the 2 nautical mile EPIRB distance?',
    options: [
      'Yes: the 2 nautical mile belt runs around any land above the highest water mark.',
      'No: only land drawn on the water limits map counts.',
      'No: the distance is measured from the mainland only.',
      'Only if the rock carries a lighthouse or beacon.',
    ],
    correctIndex: 0,
    explanation: 'Beyond smooth and partially smooth waters, an EPIRB must be carried once you are more than 2 nautical miles from land. The 2 nautical mile belt applies around any land above the highest water mark, including islands too small to show on the maps. On the map, the red EPIRB line runs 2 nautical miles seaward of land beyond the partially smooth limits.',
    citations: [tomsrCitation('9', 'EPIRBs'), msqWaterLimits],
    scene: cardScene('local-moreton-bay-epirb-rock', 'A small rock beyond the Moreton Bay limits', 'epirb', 'Beyond the Moreton Bay limits'),
  },
  {
    id: 'local-wivenhoe-pwc',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You want to ride your PWC on Lake Wivenhoe. What does the Lake Wivenhoe marine zone allow?',
    options: [
      'No PWC operation at all.',
      'PWC operation at up to 6 knots.',
      'PWC operation in daylight only.',
      'PWC operation anywhere except near the dam wall.',
    ],
    correctIndex: 0,
    explanation: 'The Lake Wivenhoe marine zone, in force since December 2024, allows no PWC operation. The 6 knot speed limit, no operation between sunset and sunrise, and the prohibited area near the dam wall are separate rules for the boats that may use the lake.',
    citations: [lakeWivenhoeZone],
    scene: cardScene('local-wivenhoe-pwc', 'A PWC at Lake Wivenhoe', 'pwc', 'Lake Wivenhoe'),
  },
  {
    id: 'local-wivenhoe-allowed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You take your boat, with a 4-stroke outboard, to Lake Wivenhoe. Which of these does the marine zone allow?',
    options: [
      'Motoring to a fishing spot at up to 6 knots in daylight.',
      'Towing a child on a tube at 6 knots.',
      'Staying out after sunset to fish at night.',
      'Anchoring close to the dam wall.',
    ],
    correctIndex: 0,
    explanation: 'The Lake Wivenhoe marine zone sets a 6 knot speed limit, allows no operation between sunset and sunrise and no towing, and has a prohibited area near the dam wall. Engines must be electric, 4-stroke or direct-injection 2-stroke, so a 4-stroke outboard may be used.',
    citations: [lakeWivenhoeZone],
    scene: cardScene('local-wivenhoe-allowed', 'Boating on Lake Wivenhoe', 'checklist', 'Lake Wivenhoe marine zone'),
  },
  {
    id: 'local-tallebudgera-pwc',
    topicId: 'local-gold-coast',
    question: 'You plan to launch your PWC for a ride up Tallebudgera Creek on the Gold Coast. What applies?',
    options: [
      'PWC are prohibited on Tallebudgera Creek.',
      'PWC may use the creek at up to 6 knots.',
      'PWC may use the creek if they keep 60 metres from the banks.',
      'PWC may use the creek provided they do not freestyle.',
    ],
    correctIndex: 0,
    explanation: 'PWC have been prohibited on Tallebudgera Creek since 1997. Local rules like this apply on top of the statewide PWC distance and freestyling rules, so check them before riding unfamiliar waters.',
    citations: [msqPwc],
    scene: cardScene('local-tallebudgera-pwc', 'A PWC at Tallebudgera Creek', 'pwc', 'Tallebudgera Creek'),
  },
  {
    id: 'local-gold-coast-freestyle-plans',
    topicId: 'local-gold-coast',
    question: 'You want to freestyle your PWC on Gold Coast waters, well over 200 metres from any houses. Where do you check whether freestyling is banned there?',
    options: [
      'The Gold Coast waterways management plans.',
      'The MSQ water limits maps.',
      'Nowhere: beyond 200 metres from houses it is allowed on all Gold Coast waters.',
    ],
    correctIndex: 0,
    explanation: 'The statewide rule keeps freestyling more than 200 metres from residential shorelines, but it is not the only limit: the Gold Coast waterways management plans show where freestyling is banned. The water limits maps show the water categories that set your safety equipment, not activity bans.',
    citations: [freestylingRestrictions, msqPwc],
    scene: cardScene('local-gold-coast-freestyle-plans', 'Freestyling on Gold Coast waters', 'pwc', 'Freestyling on the Gold Coast'),
  },
  {
    id: 'local-noosa-river-zone',
    topicId: 'local-sunshine-coast',
    question: 'Which activities does the Noosa River Marine Zone restrict?',
    options: [
      'PWC, waterskiing, freestyling, hovercraft and airboats.',
      'Paddling, swimming and fishing from the bank.',
      'Only commercial ships, not recreational boats.',
      'None: it only marks the river as smooth waters.',
    ],
    correctIndex: 0,
    explanation: 'The Noosa River Marine Zone restricts PWC, waterskiing, freestyling, hovercraft and airboats. Marine zones under the 2016 Regulation can exclude craft or specific activities from an area, so check the zone rules before riding or towing on the river.',
    citations: [noosaRiverZone, msqPwc],
    scene: cardScene('local-noosa-river-zone', 'The Noosa River Marine Zone', 'chart', 'Noosa River'),
  },
  {
    id: 'local-sunshine-coast-freestyle-plans',
    topicId: 'local-sunshine-coast',
    question: 'A friend says the statewide 200 metre rule near houses is the only limit on PWC freestyling on Sunshine Coast waters. Is that right?',
    options: [
      'No: the Sunshine Coast waterways management plans show where freestyling is banned.',
      'Yes: the 200 metre rule is the only freestyling limit in Queensland.',
      'No: freestyling is banned on all Sunshine Coast waters.',
      'No: the MSQ water limits maps mark the freestyling zones.',
    ],
    correctIndex: 0,
    explanation: 'Beyond the statewide rule, the Sunshine Coast waterways management plans show where freestyling is banned, and the Noosa River Marine Zone restricts freestyling and PWC on that river. Check the local rules before freestyling in unfamiliar waters.',
    citations: [freestylingRestrictions, msqPwc],
    scene: cardScene('local-sunshine-coast-freestyle-plans', 'Freestyling on Sunshine Coast waters', 'pwc', 'Freestyling on the Sunshine Coast'),
  },
];
