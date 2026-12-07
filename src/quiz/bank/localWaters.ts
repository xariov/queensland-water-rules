/**
 * Hand-authored Local waters questions: region-specific content for the
 * owner's home waters (Moreton Bay and Brisbane, the Gold Coast, the
 * Sunshine Coast). Practice deals them like any other area; no mock test
 * form ever does, because the CAT tests statewide rules only (see Local
 * waters in CONTEXT.md). Every fact comes from docs/knowledge-base.md
 * (sections 5, 16 and 19) or docs/rule-corrections.md, and the authoring
 * pattern follows exemplars.ts: correct answer first, card scenes with no
 * giveaways.
 */

import type { Citation, Question } from '../model.ts';
import { msqCitation, msqPwc, msqWaterLimits, TOMSR_URL, tomsrCitation } from '../citations.ts';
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

const speedNearPeopleAndStructures = tomsrCitation('81', 'speed near people and structures');

const tallebudgeraZone: Citation = {
  reference: 'Transport Operations (Marine Safety) Regulation 2016, schedule 5 (Tallebudgera Creek marine zone)',
  url: TOMSR_URL,
};

const marineZoneRescueWork = tomsrCitation('178', 'marine zone requirements and rescue work');

const WATERWAYS_MANAGEMENT_URL =
  'https://www.legislation.qld.gov.au/view/whole/html/inforce/current/sl-2012-0231';

const goldCoastWaterskiing: Citation = {
  reference: 'Transport Infrastructure (Waterways Management) Regulation 2012, section 18 (waterskiing in Gold Coast waters)',
  url: WATERWAYS_MANAGEMENT_URL,
};

const goldCoastFreestyling: Citation = {
  reference: 'Transport Infrastructure (Waterways Management) Regulation 2012, section 19 (freestyling, surfing and wave jumping in Gold Coast waters)',
  url: WATERWAYS_MANAGEMENT_URL,
};

const marineStadiumNotice: Citation = {
  reference: 'Gold Coast Waterways Authority: Marine Stadium waterways notice (31 March 2026 to 31 March 2027)',
  url: 'https://gcwa.qld.gov.au/wp-content/uploads/2026/03/Waterways-Notice-Marine-Stadium-31-Mar-2026-31-Mar-2027-WEBSITE.pdf',
};

const msqSpeedLimitSchedule = msqCitation(
  'schedule of speed limits',
  'https://www.msq.qld.gov.au/-/media/TMROnline/msqinternet/MSQFiles/Home/Waterways/Speed-limits/schedule-speed-limits-queensland.pdf',
);

const gcwaSpeedLimits: Citation = {
  reference: 'Gold Coast Waterways Authority: speed limits',
  url: 'https://gcwa.qld.gov.au/portfolio-item/speed-limits/',
};

const paradisePointTrial: Citation = {
  reference: 'Gold Coast Waterways Authority: Paradise Point Channel speed limit trial',
  url: 'https://gcwa.qld.gov.au/2026/09/10/paradise-point-channel-speed-limit-trial/',
};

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
      'The Transport Infrastructure (Waterways Management) Regulation 2012, which lists the banned waters.',
      'The MSQ water limits maps.',
      'Nowhere: beyond 200 metres from houses it is allowed on all Gold Coast waters.',
    ],
    correctIndex: 0,
    explanation: 'The statewide rule keeps freestyling more than 200 metres from residential shorelines, but it is not the only limit: the Waterways Management Regulation lists the Gold Coast waters where freestyling is banned, such as all canals. It replaced the Gold Coast waterways management plan the BoatSafe workbook still mentions, and the water limits maps show water categories, not activity bans.',
    citations: [goldCoastFreestyling, freestylingRestrictions],
    scene: cardScene('local-gold-coast-freestyle-plans', 'Freestyling on Gold Coast waters', 'pwc', 'Freestyling on the Gold Coast'),
  },
  {
    id: 'local-gold-coast-freestyle-any-craft',
    topicId: 'local-gold-coast',
    question: 'You are driving a runabout, not a PWC, on the Nerang River upstream of the Gold Coast Bridge. May you jump the wakes of passing boats to get airborne?',
    options: [
      'No: no watercraft may wave jump there, whatever its type.',
      'Yes: the Gold Coast freestyling bans apply to PWC only.',
      'Yes, as long as you stay more than 200 metres from houses.',
      'Yes, as long as no other boat is within 30 metres.',
    ],
    correctIndex: 0,
    explanation: 'The Waterways Management Regulation bans anyone using any watercraft, not only a PWC, from freestyling, surfing or wave jumping in the Gold Coast waters it lists, and the Nerang River upstream of the Gold Coast Bridge is one of them. Wave jumping means driving over a wave, wake or swell to get airborne, other than in the normal course of navigation.',
    citations: [goldCoastFreestyling],
    scene: cardScene('local-gold-coast-freestyle-any-craft', 'A runabout on the Nerang River', 'chart', 'Nerang River, in a runabout'),
  },
  {
    id: 'local-gold-coast-freestyle-distances',
    topicId: 'local-gold-coast',
    question: 'You are freestyling your runabout, turning tight and unpredictable circles, on Gold Coast waters where freestyling is not banned outright. How close may you come to others while you freestyle?',
    options: [
      'No closer than 30 metres to another watercraft or 60 metres to a person in the water.',
      'No closer than 60 metres to another watercraft or 30 metres to a person in the water.',
      'No closer than 30 metres to anyone, afloat or in the water.',
      'Any distance, as long as you keep a proper lookout.',
    ],
    correctIndex: 0,
    explanation: 'Anywhere in Gold Coast waters, listed or not, no one may freestyle, surf or wave jump in any watercraft within 30 metres of another watercraft or within 60 metres of a person in the water. These sit on top of the statewide rules, such as 6 knots within 30 metres of people in the water and of anchored or moored boats, and a PWC must also keep its statewide 60 metre distances.',
    citations: [goldCoastFreestyling, speedNearPeopleAndStructures, msqPwc],
    scene: cardScene('local-gold-coast-freestyle-distances', 'Freestyling near other people', 'chart', 'Freestyling a runabout'),
  },
  {
    id: 'local-gold-coast-coomera-tube',
    topicId: 'local-gold-coast',
    question: 'On a Saturday afternoon you want to tow your children on a tube in the Coomera River south arm. What applies?',
    options: [
      'Towing anyone there, on a tube or on skis, is banned at all times.',
      'It is allowed from 7 am to 7 pm.',
      'It is allowed: the ban covers waterskis, not tubes.',
      'It is allowed if you keep 30 metres from other boats and the banks.',
    ],
    correctIndex: 0,
    explanation: 'The Waterways Management Regulation bans waterskiing in the Coomera River south arm at all times, and for these rules waterskiing means towing a person on a line, including on a toboggan or tube. The Nerang River and Tallebudgera Creek have waterskiing bans too, with set stretches and hours where towing is allowed.',
    citations: [goldCoastWaterskiing],
    scene: cardScene('local-gold-coast-coomera-tube', 'Towing a tube on the Coomera River', 'skiFlag', 'Coomera River south arm'),
  },
  {
    id: 'local-gold-coast-tallebudgera-ski-hours',
    topicId: 'local-gold-coast',
    question: 'You want to tow a waterskier behind your boat on Tallebudgera Creek. When and where is that allowed?',
    options: [
      'Only from 7 am to 7 pm, between the Awonga Avenue boat ramp at Burleigh Heads and Mallawa Drive, Palm Beach.',
      'Anywhere on the creek from 7 am to 7 pm, keeping 30 metres from the banks.',
      'Only from 7 am to 7 pm, upstream of Mallawa Drive, Palm Beach.',
      'Never: waterskiing is banned on the whole of Tallebudgera Creek.',
    ],
    correctIndex: 0,
    explanation: 'The Waterways Management Regulation bans waterskiing on Tallebudgera Creek except from 7 am to 7 pm between the Awonga Avenue boat ramp at Burleigh Heads and Mallawa Drive, Palm Beach. The window is for boats only: the marine zone bans PWC from the creek at all times, so a PWC cannot tow there even in those hours.',
    citations: [goldCoastWaterskiing, tallebudgeraZone],
    scene: cardScene('local-gold-coast-tallebudgera-ski-hours', 'Waterskiing on Tallebudgera Creek', 'skiFlag', 'Tallebudgera Creek'),
  },
  {
    id: 'local-gold-coast-marine-zone-rescue',
    topicId: 'local-gold-coast',
    question: 'On Tallebudgera Creek you see a surf life saving club PWC heading out to a swimmer in trouble. Is its rider breaking the marine zone rules?',
    options: [
      'No: accredited surf life saving clubs may break a marine zone requirement while doing rescue or life saving work.',
      'Yes: no PWC may be operated on the creek, whoever is riding it.',
      'No: the PWC ban applies only between sunset and sunrise.',
      'No: the PWC ban covers hire and drive PWC only.',
    ],
    correctIndex: 0,
    explanation: 'Tallebudgera Creek is a marine zone whose one requirement is that no PWC may be operated in it, at any hour. Police, fire and emergency services, accredited volunteer marine rescue groups and accredited surf life saving clubs may break a marine zone requirement while doing emergency, rescue or life saving work.',
    citations: [tallebudgeraZone, marineZoneRescueWork],
    scene: cardScene('local-gold-coast-marine-zone-rescue', 'A surf life saving PWC on the creek', 'lifebuoy', 'Tallebudgera Creek'),
  },
  {
    id: 'local-gold-coast-marine-stadium-engine-off',
    topicId: 'local-gold-coast',
    question: 'You row your tinny into the Marine Stadium at The Spit to anchor and swim, its outboard tilted up and switched off. Does the Marine Stadium ban on powered watercraft apply to you?',
    options: [
      'Yes: a boat fitted with an engine counts as powered, whether the engine is running or not.',
      'No: the ban applies only while an engine is running.',
      'No: the ban applies only to PWC.',
      'No: the ban applies only to commercial vessels.',
    ],
    correctIndex: 0,
    explanation: 'A Gold Coast Waterways Authority notice bans powered watercraft from anchoring, mooring, being left, navigating or otherwise operating in the Marine Stadium recreation area, keeping it for swimming, paddling, fishing and sailing. Powered means fitted with an engine or motor, inboard or outboard, whether it is running or not. The notice runs for a set period, so check the current one before you go.',
    citations: [marineStadiumNotice],
    scene: cardScene('local-gold-coast-marine-stadium-engine-off', 'A tinny at the Marine Stadium', 'anchor', 'Marine Stadium, The Spit'),
  },
  {
    id: 'local-gold-coast-marine-stadium-jetty',
    topicId: 'local-gold-coast',
    question: 'You want to drop friends off at the Marine Stadium jetty and pontoon at The Spit in your powered boat. What does the waterways notice allow?',
    options: [
      'Tying up at the jetty and pontoon for no more than 20 minutes.',
      'Anchoring in the approach channel to the jetty while you wait for them.',
      'Mooring anywhere in the Marine Stadium, as long as your engine is off.',
      'Nothing: powered boats may not use the jetty and pontoon at all.',
    ],
    correctIndex: 0,
    explanation: 'The Marine Stadium notice exempts a watercraft tied up at the jetty and pontoon for no more than 20 minutes. No watercraft, powered or not, may anchor, moor or be left in the approach channel or the area used to manoeuvre, queue and turn at the jetty, which keeps safe access for larger commercial vessels.',
    citations: [marineStadiumNotice],
    scene: cardScene('local-gold-coast-marine-stadium-jetty', 'The Marine Stadium jetty', 'checklist', 'Marine Stadium, The Spit'),
  },
  {
    id: 'local-gold-coast-residential-lakes',
    topicId: 'local-gold-coast',
    question: 'You launch your runabout on one of the Burleigh Waters residential lakes. The water ahead is empty and no speed sign is in sight. How fast may you go?',
    options: [
      'No more than 6 knots.',
      'Up to 40 knots, the smooth waters limit.',
      'Any safe speed, slowing to 6 knots within 30 metres of others.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the Burleigh Waters lakes 6 knot waters, along with other Gold Coast residential lakes it names, such as the Elanora lakes and Lake Orr, and all canals, boat harbours and marinas are 6 knots too. The statewide 40 knot smooth waters limit applies only where an area sets no limit of its own, so check the Gold Coast Waterways Authority speed limit maps before heading out.',
    citations: [msqSpeedLimitSchedule, gcwaSpeedLimits],
    scene: cardScene('local-gold-coast-residential-lakes', 'A runabout on a residential lake', 'chart', 'Burleigh Waters lakes'),
  },
  {
    id: 'local-gold-coast-paradise-point-trial',
    topicId: 'local-gold-coast',
    question: 'You ride your PWC through Paradise Point Channel, north of the Sovereign Islands bridge, during the speed limit trial the Gold Coast Waterways Authority began in September 2026. What limit applies?',
    options: [
      '6 knots for every vessel, PWC included.',
      '40 knots, with the usual distance-off limits.',
      '6 knots for vessels 8 metres and over only.',
      '10 knots for PWC and 6 knots for boats.',
    ],
    correctIndex: 0,
    explanation: 'For 12 months from 14 September 2026, the Gold Coast Waterways Authority is trialling one 6 knot limit for all vessels and PWC in Paradise Point Channel north of the Sovereign Islands bridge, shown by new speed signs. It replaced a 40 knot limit with distance-off rules that many small boats and PWC were not following near anchored boats and private pontoons. What follows the trial is not yet decided, so check before relying on it.',
    citations: [paradisePointTrial],
    scene: cardScene('local-gold-coast-paradise-point-trial', 'A PWC in Paradise Point Channel', 'pwc', 'Paradise Point Channel'),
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
