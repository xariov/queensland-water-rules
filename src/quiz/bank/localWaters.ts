/**
 * Hand-authored Local waters questions: region-specific content for the
 * owner's home waters (Moreton Bay and Brisbane, the Gold Coast, the
 * Sunshine Coast). Practice deals them like any other area; no mock test
 * form ever does, because the CAT tests statewide rules only (see Local
 * waters in CONTEXT.md). Every fact comes from docs/knowledge-base.md
 * (sections 4, 5, 16, 19, 20 and 21) or docs/rule-corrections.md, and the authoring
 * pattern follows exemplars.ts: correct answer first, card scenes with no
 * giveaways.
 */

import type { Citation, Question } from '../model.ts';
import {
  msqCitation, msqLifejackets, msqPwc, msqSafetyEquipment, msqWaterLimits, provisionUrl, TOMSR_URL, tomsrCitation,
} from '../citations.ts';
import { cardScene } from './scenes.ts';

const partiallySmoothSchedule: Citation = {
  reference: 'Transport Operations (Marine Safety) Regulation 2016, schedule 7 (partially smooth waters)',
  url: provisionUrl(TOMSR_URL, 'schedule', '7'),
};

const smoothWatersSchedule: Citation = {
  reference: 'Transport Operations (Marine Safety) Regulation 2016, schedule 8 (smooth waters)',
  url: provisionUrl(TOMSR_URL, 'schedule', '8'),
};

const msqBrisbaneNorthMap = msqCitation(
  'Brisbane (North) smooth and partially smooth waters and EPIRB limits map',
  'https://www.msq.qld.gov.au/-/media/MSQInternet/MSQFiles/Home/Safety/Smooth-and-partially-smooth-water-limits/Swl-brisbane/Pdf_s8sw_2_2_brisnt.pdf',
);

const msqBrisbaneSouthMap = msqCitation(
  'Brisbane (South) smooth and partially smooth waters and EPIRB limits map',
  'https://www.msq.qld.gov.au/-/media/MSQInternet/MSQFiles/Home/Safety/Smooth-and-partially-smooth-water-limits/Swl-brisbane/Pdf_s8sw1brissth.pdf',
);

const epirbCarriage = tomsrCitation('9', 'EPIRBs');

const lifejacketCarriage = tomsrCitation('22', 'lifejackets to be carried');

const moretonBayZoningPlan: Citation = {
  reference: 'Marine Parks (Moreton Bay) Zoning Plan 2019 (go slow areas)',
  url: 'https://www.legislation.qld.gov.au/view/whole/html/inforce/current/sl-2019-0175',
};

const lakeWivenhoeZone: Citation = {
  reference: 'Transport Operations (Marine Safety) Regulation 2016, schedule 5 (Lake Wivenhoe marine zone)',
  url: provisionUrl(TOMSR_URL, 'schedule', '5'),
};

const noosaRiverZone: Citation = {
  reference: 'Transport Operations (Marine Safety) Regulation 2016, schedule 5 (Noosa River marine zone)',
  url: provisionUrl(TOMSR_URL, 'schedule', '5'),
};

const freestylingRestrictions = tomsrCitation('86', 'freestyling restrictions');

const speedNearPeopleAndStructures = tomsrCitation('81', 'speed near people and structures');

const tallebudgeraZone: Citation = {
  reference: 'Transport Operations (Marine Safety) Regulation 2016, schedule 5 (Tallebudgera Creek marine zone)',
  url: provisionUrl(TOMSR_URL, 'schedule', '5'),
};

const marineZoneRescueWork = tomsrCitation('178', 'marine zone requirements and rescue work');

const WATERWAYS_MANAGEMENT_URL =
  'https://www.legislation.qld.gov.au/view/whole/html/inforce/current/sl-2012-0231';

const goldCoastWaterskiing: Citation = {
  reference: 'Transport Infrastructure (Waterways Management) Regulation 2012, section 18 (waterskiing in Gold Coast waters)',
  url: provisionUrl(WATERWAYS_MANAGEMENT_URL, 'section', '18'),
};

const goldCoastFreestyling: Citation = {
  reference: 'Transport Infrastructure (Waterways Management) Regulation 2012, section 19 (freestyling, surfing and wave jumping in Gold Coast waters)',
  url: provisionUrl(WATERWAYS_MANAGEMENT_URL, 'section', '19'),
};

const sunshineCoastFreestyling: Citation = {
  reference: 'Transport Infrastructure (Waterways Management) Regulation 2012, section 19 (freestyling, surfing and wave jumping in Sunshine Coast waters)',
  url: provisionUrl(WATERWAYS_MANAGEMENT_URL, 'section', '19'),
};

const marineStadiumNotice: Citation = {
  reference: 'Gold Coast Waterways Authority: Marine Stadium waterways notice (31 March 2026 to 31 March 2027)',
  url: 'https://gcwa.qld.gov.au/wp-content/uploads/2026/03/Waterways-Notice-Marine-Stadium-31-Mar-2026-31-Mar-2027-WEBSITE.pdf',
};

const msqSpeedLimitSchedule = msqCitation(
  'schedule of speed limits',
  'https://www.msq.qld.gov.au/-/media/TMROnline/msqinternet/MSQFiles/Home/Waterways/Speed-limits/schedule-speed-limits-queensland.pdf',
);

const msqRestrictedWaterSkiAreas = msqCitation(
  'restricted water ski areas',
  'https://www.msq.qld.gov.au/-/media/TMROnline/msqinternet/MSQFiles/Home/Waterways/Restricted-areas/Pdf_restricted_waterski_areas.pdf',
);

const coastalBarsSchedule: Citation = {
  reference: 'Transport Operations (Marine Safety) Regulation 2016, schedule 1 (coastal bars)',
  url: provisionUrl(TOMSR_URL, 'schedule', '1'),
};

const lifejacketWear = tomsrCitation('24', 'wearing lifejackets');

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
    citations: [epirbCarriage, msqWaterLimits],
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
    id: 'local-moreton-bay-cleveland-amity-line',
    topicId: 'local-moreton-bay-brisbane',
    question: 'Your registered runabout carries only the safety gear smooth waters require. You leave Russell Island in southern Moreton Bay and head north past Peel Island, crossing the line from Cleveland Point to Amity Point more than 0.5 nautical miles from land. What changes at that line?',
    options: [
      'You pass from smooth into partially smooth waters, which need more gear, such as flares and a V sheet.',
      'Nothing: southern and central Moreton Bay are both partially smooth waters.',
      'Nothing: the islands make all of Moreton Bay smooth waters.',
      'You pass beyond partially smooth waters, so you need an EPIRB.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 8 of the 2016 Regulation makes all of southern Moreton Bay, south of a line from Cleveland Point to Amity Point, smooth waters, while north of that line the bay is partially smooth beyond 0.5 nautical miles from land. There a registered boat must carry a V sheet, two red hand flares and two orange smoke signals, and level 50S lifejackets no longer count; partially smooth waters never need an EPIRB. Equip for the whole trip before you leave.',
    citations: [smoothWatersSchedule, partiallySmoothSchedule, msqBrisbaneSouthMap, msqSafetyEquipment],
    // Set by hand: derived tags would read 'registered' as a registration question.
    tags: ['moreton bay and brisbane', 'safety equipment', 'flares'],
    scene: cardScene('local-moreton-bay-cleveland-amity-line', 'Heading north from southern Moreton Bay', 'chart', 'North past Peel Island'),
  },
  {
    id: 'local-moreton-bay-pumicestone-smooth',
    topicId: 'local-moreton-bay-brisbane',
    question: 'Your registered runabout carries only the safety gear smooth waters require. Where can you take it without carrying more?',
    options: [
      'Anywhere in Pumicestone Passage, between Bribie Island and the mainland.',
      'Across the open middle of Moreton Bay to Tangalooma on Moreton Island.',
      'Out through South Passage, between Moreton and North Stradbroke islands.',
      'Anywhere in Moreton Bay, because the islands shelter it from the ocean.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 8 of the 2016 Regulation makes Pumicestone Passage smooth waters outright, from the line between South Point on Bribie Island and the mainland north to the island\'s northern tip, just as it does southern Moreton Bay below the line from Cleveland Point to Amity Point. The open middle of the bay is partially smooth beyond 0.5 nautical miles from land, and South Passage is beyond partially smooth waters, so both need more gear.',
    citations: [smoothWatersSchedule, partiallySmoothSchedule, msqBrisbaneNorthMap],
    // Set by hand: derived tags would read 'registered' as a registration question.
    tags: ['moreton bay and brisbane', 'safety equipment'],
    scene: cardScene('local-moreton-bay-pumicestone-smooth', 'Where smooth waters gear is enough', 'chart', 'Smooth waters gear only'),
  },
  {
    id: 'local-moreton-bay-northern-entrance-epirb',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You leave Moreton Bay northwards through the middle of its wide entrance between Skirmish Point on Bribie Island and Comboyuro Point on Moreton Island, heading offshore to fish. Where does the need for an EPIRB begin?',
    options: [
      'At the line between the two points itself.',
      'Only once you are 2 nautical miles beyond the line between the two points.',
      'Once you are more than 0.5 nautical miles from Bribie Island, inside the bay.',
      'Only once you are 2 nautical miles from the mainland.',
    ],
    correctIndex: 0,
    explanation: 'Beyond partially smooth waters an EPIRB is needed more than 2 nautical miles from land. The bay\'s partially smooth limit runs straight across the entrance from Skirmish Point to Comboyuro Point, and MSQ\'s Brisbane north map draws the 2 nautical mile EPIRB line along that limit across the middle of the entrance, so you pass straight from partially smooth waters, which never need an EPIRB, into waters that do. Have it aboard before you set out, since you equip for the whole trip.',
    citations: [partiallySmoothSchedule, epirbCarriage, msqBrisbaneNorthMap],
    // Set by hand: derived tags would miss 'safety equipment', which no wording they read names.
    tags: ['moreton bay and brisbane', 'epirb', 'safety equipment'],
    scene: cardScene('local-moreton-bay-northern-entrance-epirb', 'Leaving Moreton Bay to the north', 'epirb', 'Northern entrance, Moreton Bay'),
  },
  {
    id: 'local-moreton-bay-south-passage-lifejackets',
    topicId: 'local-moreton-bay-brisbane',
    question: 'Your registered runabout carries level 50 lifejackets, which meet the rules in Moreton Bay\'s partially smooth waters. You plan to fish in South Passage, between Moreton Island and North Stradbroke Island. Are they enough there?',
    options: [
      'No: South Passage is beyond partially smooth waters, where a boat needs level 100 or higher.',
      'Yes: South Passage is part of the bay\'s partially smooth waters.',
      'Yes: within 2 nautical miles of land, the partially smooth rules still apply.',
      'Yes: level 50 lifejackets meet the rules in all waters.',
    ],
    correctIndex: 0,
    explanation: 'The bay\'s partially smooth limit crosses the bay end of South Passage, from Short Point on Moreton Island to Amity Point, so the passage itself is beyond partially smooth waters, where a boat needs level 100, 150 or 275 lifejackets. The 2 nautical mile belt decides only the EPIRB: MSQ\'s Brisbane north map draws that line outside the passage, so an EPIRB is needed only beyond it, more than 2 nautical miles out to sea.',
    citations: [partiallySmoothSchedule, lifejacketCarriage, msqBrisbaneNorthMap],
    // Set by hand: derived tags would read 'registered' as a registration question.
    tags: ['moreton bay and brisbane', 'lifejackets', 'safety equipment'],
    scene: cardScene('local-moreton-bay-south-passage-lifejackets', 'Fishing in South Passage', 'lifejacket', 'South Passage'),
  },
  {
    id: 'local-moreton-bay-jumpinpin-bar',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You take your 7 metre cabin cruiser out of southern Moreton Bay across the Jumpinpin Bar, between North and South Stradbroke islands, with adult friends sitting in the open cockpit. Must they wear lifejackets for the crossing?',
    options: [
      'Yes: Jumpinpin is a designated coastal bar, so everyone aged 1 or more in an open area must.',
      'No: the bar-crossing rule covers only open boats under 4.8 metres.',
      'No: on a boat with a cabin, only children under 12 in an open area must.',
      'No: Jumpinpin is part of the smooth waters of southern Moreton Bay.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 1 of the 2016 Regulation names the Jumpinpin Bar and the South Passage Bar as designated coastal bars. Crossing one, everyone aged 1 year or more on an open boat of any length must wear a lifejacket, and on other boats, such as a cabin cruiser, everyone aged 1 year or more in an open area must. The old rule covering only open boats under 4.8 metres no longer applies, and the water seaward of the line across the Jumpinpin entrance is beyond partially smooth waters.',
    citations: [coastalBarsSchedule, lifejacketWear, msqLifejackets],
    scene: cardScene('local-moreton-bay-jumpinpin-bar', 'A bar crossing at Jumpinpin', 'bar', 'Jumpinpin Bar'),
  },
  {
    id: 'local-brisbane-river-city-speed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You drive your 9 metre cruiser up the Brisbane River through the city, between the Story Bridge and the William Jolly Bridge. What speed limit applies to you there?',
    options: [
      '15 knots, the limit for vessels 8 metres and over in that reach.',
      '6 knots, as in the creeks running into the river.',
      '8 knots, the limit for every vessel upstream of Luggage Point.',
      '40 knots, the smooth waters limit.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits sets 15 knots for vessels 8 metres and over between the Story Bridge and the William Jolly Bridge. The 8 knot limit upstream of Luggage Point binds only ships drawing 3.0 metres or more, and the 6 knot limit covers the creeks running into the river, the Bremer River excepted. The statewide rules still apply too, such as 6 knots within 30 metres of people in the water and of jetties and pontoons.',
    citations: [msqSpeedLimitSchedule, speedNearPeopleAndStructures],
    scene: cardScene('local-brisbane-river-city-speed', 'A cruiser in the city reach', 'chart', 'Brisbane River, city reach'),
  },
  {
    id: 'local-brisbane-river-luggage-point-speed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You take your 6 metre runabout up the Brisbane River past Luggage Point, well clear of people in the water, moored boats and jetties. Does the river\'s 8 knot speed limit upstream of Luggage Point bind you?',
    options: [
      'No, because that limit, like the 13 knot limit below Luggage Point, binds only ships drawing 3.0 metres or more.',
      'Yes, because the 8 knot limit binds every vessel upstream of Luggage Point.',
      'No, because that limit binds only vessels 8 metres and over, as on the Pine and Caboolture rivers.',
      'No, because every vessel on the river is held to 13 knots instead.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits sets 13 knots on the Brisbane River from the entrance beacons to Luggage Point and 8 knots upstream of Luggage Point, but both limits bind only ships drawing 3.0 metres or more, so neither binds your runabout. The river is smooth waters, like every river, so where no other limit applies you are held to the 40 knot smooth waters limit, and everywhere to the statewide rules such as 6 knots within 30 metres of people in the water, moored boats, jetties and pontoons. Limits binding only vessels 8 metres and over belong elsewhere, such as the 15 knot limit between the Story Bridge and the William Jolly Bridge and the 6 knot limits on the Pine and Caboolture rivers.',
    citations: [msqSpeedLimitSchedule, speedNearPeopleAndStructures],
    scene: cardScene('local-brisbane-river-luggage-point-speed', 'A runabout past Luggage Point', 'chart', 'Brisbane River, past Luggage Point'),
  },
  {
    id: 'local-moreton-bay-tangalooma-wrecks-speed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You are motoring your runabout through the Tangalooma Wrecks anchorage, between the wrecks and Moreton Island\'s western shore, more than 30 metres from every anchored boat and swimmer. How fast may you go?',
    options: [
      'No more than 6 knots, anywhere in the anchorage.',
      'Up to 40 knots, the smooth waters limit.',
      'At any safe speed, because the 6 knot rule binds only within 30 metres of anchored boats and people in the water.',
      'At any safe speed, because the anchorage\'s 6 knot limit binds only vessels 8 metres and over.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the Tangalooma Wrecks anchorage, between the wrecks and Moreton Island\'s western shore, 6 knots for every vessel, wherever you are in it, so the 40 knot smooth waters limit does not apply there. The statewide 6 knot limit within 30 metres of anchored boats and people in the water applies on top, not instead. Off Moreton Island\'s western side, the Moreton Bay Marine Park\'s Tangalooma go slow area for turtles and dugongs also bans driving on the plane.',
    citations: [msqSpeedLimitSchedule, speedNearPeopleAndStructures, moretonBayZoningPlan],
    // Set by hand: derived tags would read 'anchorage' as an anchoring question.
    tags: ['moreton bay and brisbane', 'speed limits', 'distance rules'],
    scene: cardScene('local-moreton-bay-tangalooma-wrecks-speed', 'Motoring past the Tangalooma Wrecks', 'chart', 'Tangalooma Wrecks, Moreton Island'),
  },
  {
    id: 'local-moreton-bay-manly-harbour-speed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You motor your runabout out of Manly Harbour through the breakwater entrance and along the marked channel into Moreton Bay, well clear of people in the water, moored boats and jetties. Where may you first go faster than 6 knots?',
    options: [
      'Once past the line between the No. 7 starboard and No. 8 port lateral beacons outside the breakwaters.',
      'As soon as you clear the ends of the breakwaters.',
      'Only once you are more than 0.5 nautical miles from land, where the smooth waters strip ends.',
      'Once you are more than 30 metres past the last moored boat in the harbour.',
    ],
    correctIndex: 0,
    explanation: 'Manly Harbour is 6 knots like every boat harbour, and the MSQ schedule of speed limits carries its 6 knot area out past the breakwaters to the line running from the northern breakwater to the No. 7 starboard lateral beacon, across the channel to the No. 8 port lateral beacon and back to the southern breakwater. Beyond that line the statewide 6 knot limit within 30 metres of people in the water, moored boats, jetties and pontoons still applies. The 0.5 nautical mile smooth waters strip is a water limit that sets the gear you carry, not where the 6 knot area ends.',
    citations: [msqSpeedLimitSchedule, speedNearPeopleAndStructures],
    // Set by hand: the stem never says 'speed', so derived tags would miss 'speed limits'.
    tags: ['moreton bay and brisbane', 'speed limits', 'channels'],
    scene: cardScene('local-moreton-bay-manly-harbour-speed', 'Leaving Manly Harbour', 'chart', 'Manly Harbour entrance'),
  },
  {
    id: 'local-moreton-bay-pine-river-speed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You take your 5 metre runabout up the North Pine River, well clear of people in the water, moored boats and jetties. What speed limit applies to you there?',
    options: [
      'Up to 40 knots, the smooth waters limit, because the river\'s 6 knot limit binds only vessels 8 metres and over.',
      '6 knots, because the river\'s 6 knot limit binds every vessel, whatever its length.',
      '15 knots, the same limit as in the Brisbane River\'s city reach.',
      '6 knots, because every river is smooth waters and smooth waters are 6 knots.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes Bald Hills Creek, the Caboolture River and the North and South Pine rivers 6 knots for vessels 8 metres and over only. A smaller boat there is held to the 40 knot smooth waters limit, since every river is smooth waters, and to the statewide rules such as 6 knots within 30 metres of people in the water, moored boats, jetties and pontoons. The 15 knot limit belongs to the Brisbane River between the Story Bridge and the William Jolly Bridge.',
    citations: [msqSpeedLimitSchedule, speedNearPeopleAndStructures],
    scene: cardScene('local-moreton-bay-pine-river-speed', 'A runabout on the North Pine River', 'chart', 'North Pine River, in a runabout'),
  },
  {
    id: 'local-bald-hills-creek-8m',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You take your 9 metre cruiser up Bald Hills Creek, north of Brisbane, well clear of people in the water, moored boats and jetties. What speed limit applies to you there?',
    options: [
      '6 knots, because the creek\'s 6 knot limit binds vessels 8 metres and over.',
      'Up to 40 knots, the smooth waters limit, because the creek has no limit of its own.',
      '15 knots, the same limit as on the Brisbane River between the Story Bridge and the William Jolly Bridge.',
      '6 knots only within 30 metres of people in the water, moored boats and jetties, as the statewide rule sets.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes Bald Hills Creek 6 knots for vessels 8 metres and over, as on the Caboolture River and the North and South Pine rivers, so your cruiser must keep to 6 knots on the creek even well clear of people and boats. A smaller boat there is held only to the 40 knot smooth waters limit and the statewide rules such as 6 knots within 30 metres of people in the water, moored boats, jetties and pontoons. The 15 knot limit belongs to the Brisbane River between the Story Bridge and the William Jolly Bridge.',
    citations: [msqSpeedLimitSchedule, speedNearPeopleAndStructures],
    scene: cardScene('local-bald-hills-creek-8m', 'A cruiser on Bald Hills Creek', 'chart', 'Bald Hills Creek'),
  },
  {
    id: 'local-brisbane-river-creeks-speed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You are motoring your 5 metre runabout up the Brisbane River and turn off into one of the creeks running into it. What speed limit applies to you in the creek?',
    options: [
      '6 knots, the limit for every vessel in the creeks and waterways running into the river.',
      'Up to 40 knots, the smooth waters limit.',
      '15 knots, the same limit as in the river\'s city reach.',
      'Up to 40 knots, because the creeks\' 6 knot limit binds only vessels 8 metres and over.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes every creek and waterway running into the Brisbane River 6 knots for every vessel, whatever its length, except the Bremer River. The river itself is 6 knots too from the public boat ramp at Kookaburra Park up to Mount Crosby Weir, while the 15 knot limit between the Story Bridge and the William Jolly Bridge binds only vessels 8 metres and over. The 40 knot smooth waters limit applies only where an area sets no limit of its own.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-brisbane-river-creeks-speed', 'Turning into a Brisbane River creek', 'chart', 'A creek off the Brisbane River'),
  },
  {
    id: 'local-logan-river-speed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You take your 5 metre runabout up the Logan River, past the overhead road bridge at Waterford. What speed limit applies to you there?',
    options: [
      '6 knots, because the river\'s 6 knot limit there binds every vessel, whatever its length.',
      'Up to 40 knots, the smooth waters limit, because the river\'s 6 knot limit binds only vessels 8 metres and over.',
      '15 knots, the same limit as in the Brisbane River\'s city reach.',
      'Up to 40 knots, because the river\'s 6 knot limit covers only its tributaries, not the river itself.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the Logan River 6 knots for every vessel, whatever its length, upstream of the overhead road bridge at Waterford, in all its tributaries except the Albert River, and in a reach around the M1 bridges marked by advisory signs. The Albert River is 6 knots too, above the downstream overhead road bridge at Yatala and in all its tributaries. The 6 knot limits binding only vessels 8 metres and over belong to Bald Hills Creek, the Caboolture River and the North and South Pine rivers, and the 15 knot limit to the Brisbane River between the Story Bridge and the William Jolly Bridge.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-logan-river-speed', 'A runabout on the Logan River', 'chart', 'Logan River, above Waterford'),
  },
  {
    id: 'local-logan-river-m1-bridges-speed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You take your 5 metre runabout along the Logan River and under the M1 bridges, in the reach marked by advisory signs, well clear of people in the water, moored boats and jetties. What speed limit applies to you there?',
    options: [
      '6 knots, the limit for every vessel in the reach around the M1 bridges.',
      'Up to 40 knots, the smooth waters limit, because the river\'s 6 knot limits apply only upstream of the overhead road bridge at Waterford and in its tributaries.',
      'Up to 40 knots, because the reach\'s 6 knot limit binds only vessels 8 metres and over, as on the Pine and Caboolture rivers.',
      '15 knots, the same limit as on the Brisbane River between the Story Bridge and the William Jolly Bridge.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the Logan River 6 knots for every vessel, whatever its length, in a reach around the M1 bridges marked by advisory signs, from about 180 metres upstream of the northbound bridge to about 500 metres downstream of the southbound bridge. That reach has its own 6 knot limit, apart from the river\'s 6 knot limits upstream of the overhead road bridge at Waterford and in all its tributaries except the Albert River, so the 40 knot smooth waters limit does not apply in it. The 6 knot limits binding only vessels 8 metres and over belong to Bald Hills Creek, the Caboolture River and the North and South Pine rivers, and the 15 knot limit to the Brisbane River between the Story Bridge and the William Jolly Bridge.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-logan-river-m1-bridges-speed', 'A runabout at the M1 bridges', 'chart', 'Logan River, M1 bridges'),
  },
  {
    id: 'local-moreton-bay-tingalpa-creek-speed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You take your 5 metre runabout up Tingalpa Creek, past Molle Road at Ransome. What speed limit applies to you there?',
    options: [
      '6 knots, the limit for every vessel in the creek upstream of Molle Road.',
      'Up to 40 knots, because the creek\'s 6 knot limit binds only vessels 8 metres and over, as in Bald Hills Creek.',
      'Up to 40 knots, the smooth waters limit.',
      '15 knots, the same limit as in the Brisbane River\'s city reach.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes Tingalpa Creek 6 knots for every vessel, whatever its length, from Molle Road, Ransome, upstream to the Tingalpa Reservoir entrance at Capalaba. Cabbage Tree Creek, north of the city, is likewise 6 knots for every vessel upstream of a line running roughly south-south-east from Baxter\'s Jetty. Bald Hills Creek, also north of the city, is different: its 6 knot limit binds only vessels 8 metres and over. The 40 knot smooth waters limit applies only where an area sets no limit of its own.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-moreton-bay-tingalpa-creek-speed', 'A runabout on Tingalpa Creek', 'chart', 'Tingalpa Creek, above Molle Road'),
  },
  {
    id: 'local-lake-somerset-speed',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You take your 5 metre runabout out on Lake Somerset, well clear of people in the water, moored boats and jetties. What speed limits apply to you on the lake?',
    options: [
      'No speed limit, except 6 knots for every vessel in an area across the lake\'s northern part.',
      'Up to 40 knots anywhere on the lake, the smooth waters limit.',
      'No speed limit, except 6 knots in an area across the lake\'s northern part for vessels 8 metres and over.',
      'No speed limit anywhere on the lake, because its only 6 knot rule is the statewide one within 30 metres of people and boats.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits gives Lake Somerset no speed limit, not even the 40 knot smooth waters limit, except a 6 knot area across the lake\'s northern part that binds every vessel, whatever its length, and that the schedule fixes by coordinates rather than by a named landmark. The statewide rules still apply everywhere on the lake, such as 6 knots within 30 metres of people in the water, moored boats, jetties and pontoons. The 6 knot limits binding only vessels 8 metres and over belong to Bald Hills Creek, the Caboolture River and the North and South Pine rivers.',
    citations: [msqSpeedLimitSchedule, speedNearPeopleAndStructures],
    scene: cardScene('local-lake-somerset-speed', 'A runabout on Lake Somerset', 'chart', 'Lake Somerset'),
  },
  {
    id: 'local-moreton-bay-go-slow-pwc',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You ride your PWC into the Moreton Bay Marine Park go slow area for turtles and dugongs at Peel Island. How may you use it there?',
    options: [
      'Only to travel by the most direct reasonable route between two places, off the plane.',
      'At up to 10 knots, the go slow limit for every vessel.',
      'Towing a rider on a tube, as long as you stay off the plane.',
      'On the plane, as long as you keep 60 metres from other craft.',
    ],
    correctIndex: 0,
    explanation: 'The Marine Parks (Moreton Bay) Zoning Plan 2019 bans planing and motorised water sports in every go slow area, and a motorised water sport includes towing a person and using a PWC other than to travel by the most direct reasonable route between two places. In go slow areas for turtles and dugongs you also may not drive in a way or at a speed that could be expected to strike one. The 10 knot cap is extra, for vessels over 8 metres in four southern bay areas such as Krummel Passage.',
    citations: [moretonBayZoningPlan],
    scene: cardScene('local-moreton-bay-go-slow-pwc', 'A PWC at Peel Island', 'pwc', 'Peel Island go slow area'),
  },
  {
    id: 'local-moreton-bay-go-slow-10-knots',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You are motoring your 9 metre cruiser through Krummel Passage, a Moreton Bay Marine Park go slow area in the southern bay. How fast may you go?',
    options: [
      'No more than 10 knots, and never on the plane.',
      'Up to 40 knots, because southern Moreton Bay is smooth waters.',
      'At any speed off the plane, because the 10 knot cap binds only PWC.',
      'No more than 6 knots, the limit in every go slow area.',
    ],
    correctIndex: 0,
    explanation: 'Weinam Creek, Garden Island (between Garden Island and Macleay Island), Karragarra Channel and Krummel Passage are go slow areas for turtles and dugongs, where the rules of every go slow area bind every vessel: no planing, no motorised water sports, and no driving in a way or at a speed that could be expected to strike a turtle or dugong. These four southern bay areas also cap vessels more than 8 metres long overall at 10 knots, so your cruiser must keep to 10 knots or less as well as staying off the plane. The 40 knot smooth waters limit gives way to these rules, and the cap binds every vessel over 8 metres, not just PWC.',
    citations: [moretonBayZoningPlan],
    // Set by hand: the stem never says 'speed', so derived tags would miss 'speed limits'.
    tags: ['moreton bay and brisbane', 'speed limits'],
    scene: cardScene('local-moreton-bay-go-slow-10-knots', 'A cruiser in Krummel Passage', 'chart', 'Krummel Passage, southern Moreton Bay'),
  },
  {
    id: 'local-moreton-bay-go-slow-natural-values',
    topicId: 'local-moreton-bay-brisbane',
    question: 'You drive your 5 metre runabout through the Moreton Bay Marine Park go slow area at Tripcony Bight-Long Island in Pumicestone Passage, outside the marked navigation channel. What applies?',
    options: [
      'You must stay off the plane, because the go slow rules bind the whole area except the marked navigation channel.',
      'Nothing limits you here, because the go slow rules bind boats only in the areas set for turtles and dugongs.',
      'You may plane, because a go slow area limits only vessels over 8 metres, and only to 10 knots.',
      'You may plane anywhere in the area, up to the 40 knot limit for smooth waters such as Pumicestone Passage.',
    ],
    correctIndex: 0,
    explanation: 'The Marine Parks (Moreton Bay) Zoning Plan 2019 sets two kinds of go slow area: go slow areas for turtles and dugongs, and go slow areas for natural values, which protect the natural values of relatively undisturbed places. Tripcony Bight-Long Island is a go slow area for natural values, like Westaways Creek, Hays Inlet, Willes Island and Swan Bay-Never Never Creek. In every go slow area no one may drive a vessel of any length in planing or non-displacement mode or use it for a motorised water sport, so your runabout must stay off the plane; at Tripcony Bight-Long Island these rules do not apply in the marked navigation channel. The 40 knot smooth waters limit gives way to them, and the 10 knot cap for vessels more than 8 metres long belongs to four southern bay areas for turtles and dugongs, such as Krummel Passage.',
    citations: [moretonBayZoningPlan],
    scene: cardScene('local-moreton-bay-go-slow-natural-values', 'A runabout at Tripcony Bight-Long Island', 'chart', 'Tripcony Bight-Long Island go slow area'),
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
    id: 'local-gold-coast-seaway-water-limits',
    topicId: 'local-gold-coast',
    question: 'Your registered runabout carries level 50 lifejackets and the other gear smooth waters require. You leave the Broadwater through the Gold Coast Seaway and stop to fish 0.3 nautical miles off the beach at Main Beach. How do the water limits treat the water where you are?',
    options: [
      'As beyond partially smooth waters, where you need level 100 or higher lifejackets, flares and a V sheet.',
      'As smooth waters, because you are within 0.5 nautical miles of land.',
      'As partially smooth waters, where you need flares and a V sheet but level 50 lifejackets still count.',
      'As smooth waters until you are 2 nautical miles out, where the EPIRB line begins.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 8 of the 2016 Regulation makes southern Moreton Bay, the Broadwater included, smooth waters up to a line between the outer ends of the Seaway\'s breakwaters. No partially smooth area lies off the Gold Coast, and water within 0.5 nautical miles of land counts as smooth only inside partially smooth limits, so seaward of that line you are beyond partially smooth waters however close to the beach. A registered boat there needs level 100, 150 or 275 lifejackets, two red hand flares, two orange smoke signals and a V sheet, plus an EPIRB once more than 2 nautical miles from land. Equip for the whole trip before you leave.',
    citations: [smoothWatersSchedule, partiallySmoothSchedule, msqBrisbaneSouthMap, lifejacketCarriage, msqSafetyEquipment],
    // Set by hand: derived tags would read 'registered' as a registration question.
    tags: ['gold coast', 'lifejackets', 'safety equipment', 'flares'],
    scene: cardScene('local-gold-coast-seaway-water-limits', 'Fishing off Main Beach', 'chart', 'Off Main Beach, outside the Seaway'),
  },
  {
    id: 'local-gold-coast-seaway-bar',
    topicId: 'local-gold-coast',
    question: 'You take your 5.5 metre open runabout from the Broadwater out to sea through the Gold Coast Seaway, between its two breakwaters, with adult friends aboard. Must they wear lifejackets for the crossing?',
    options: [
      'Yes: the Gold Coast Seaway is a designated coastal bar, so everyone aged 1 or more on board must.',
      'No: the Seaway runs between breakwaters, so it is not a coastal bar.',
      'No: on the Gold Coast only the Currumbin and Tallebudgera bars are designated coastal bars.',
      'No: the bar-crossing rule covers only open boats under 4.8 metres.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 1 of the 2016 Regulation names three Gold Coast bars as designated coastal bars: the Gold Coast Seaway Bar, the passage between Nerang Head and Porpoise Point on South Stradbroke Island, and the Currumbin and Tallebudgera bars. The schedule lists bars by name, so the Seaway\'s breakwaters do not take it off the list. Crossing any of them, everyone aged 1 year or more on an open boat of any length must wear a lifejacket, and on other boats everyone aged 1 year or more in an open area must. The old rule covering only open boats under 4.8 metres no longer applies.',
    citations: [coastalBarsSchedule, lifejacketWear, msqLifejackets],
    // Set by hand: derived tags would miss the bar crossing, which no wording they read names.
    tags: ['gold coast', 'lifejackets', 'bar crossings'],
    scene: cardScene('local-gold-coast-seaway-bar', 'Out through the Gold Coast Seaway', 'lifejacket', 'Gold Coast Seaway'),
  },
  {
    id: 'local-gold-coast-currumbin-bar',
    topicId: 'local-gold-coast',
    question: 'In daylight you take your 4.5 metre open runabout, with one adult friend aboard, from Currumbin Creek out through the creek mouth to fish offshore. Must you both wear lifejackets while crossing the mouth?',
    options: [
      'Yes: the Currumbin Bar is a designated coastal bar, so everyone aged 1 or more on an open boat must wear one while crossing.',
      'No: on the Gold Coast only the Seaway is a designated coastal bar.',
      'No: with two adults aboard in daylight, no wear rule applies to an open boat under 4.8 metres.',
      'Only the skipper must, as the person in control of the boat.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 1 of the 2016 Regulation names the Currumbin Bar, where Currumbin Creek meets the sea, and the Tallebudgera Bar, near Burleigh Heads, as designated coastal bars, as well as the Gold Coast Seaway. Crossing any of them, everyone aged 1 year or more on an open boat of any length must wear a lifejacket. Away from the bar, in daylight with two adults aboard, the open boat wear rules would not require it, so the bar is the only rule here that makes either of you wear one.',
    citations: [coastalBarsSchedule, lifejacketWear, msqLifejackets],
    // Set by hand: derived tags would miss the bar crossing, which the stem calls only the creek mouth.
    tags: ['gold coast', 'lifejackets', 'bar crossings'],
    scene: cardScene('local-gold-coast-currumbin-bar', 'Out through the Currumbin Creek mouth', 'bar', 'Currumbin Creek mouth'),
  },
  {
    id: 'local-gold-coast-tallebudgera-bar',
    topicId: 'local-gold-coast',
    question: 'You head out to sea from Tallebudgera Creek, through the creek mouth near Burleigh Heads, in your cabin cruiser, with two adult friends standing on its open rear deck. Who on board must wear a lifejacket while crossing the mouth?',
    options: [
      'Everyone aged 1 or more in an open area of the boat, your friends included, because the Tallebudgera Bar is a designated coastal bar.',
      'No one: the bar-crossing rule covers only open boats, and yours has a cabin.',
      'Only children under 12, so no one aboard.',
      'No one: on the Gold Coast only the Seaway is a designated coastal bar.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 1 of the 2016 Regulation names the Tallebudgera Bar, near Burleigh Heads where Tallebudgera Creek meets the sea, as a designated coastal bar, as well as the Currumbin Bar and the Gold Coast Seaway Bar. Crossing any of them, everyone aged 1 year or more on an open boat of any length must wear a lifejacket, and on other boats, such as a cabin cruiser, everyone aged 1 year or more in an open area must, so your friends on the rear deck must wear one. Away from a bar, a boat with a cabin needs only children under 12 in an open area to wear one.',
    citations: [coastalBarsSchedule, lifejacketWear, msqLifejackets],
    // Set by hand: derived tags would miss the bar crossing, which the stem calls only the creek mouth.
    tags: ['gold coast', 'lifejackets', 'bar crossings'],
    scene: cardScene('local-gold-coast-tallebudgera-bar', 'Out through the Tallebudgera Creek mouth', 'bar', 'Tallebudgera Creek mouth'),
  },
  {
    id: 'local-gold-coast-crab-island-speed',
    topicId: 'local-gold-coast',
    question: 'At 10 am you take your 9 metre cruiser through the Broadwater between Crab Island\'s western shore and the Runaway Bay foreshore, well clear of people in the water, moored boats and jetties. What speed limit applies to you there?',
    options: [
      '6 knots, because from 8 am to midday the limit there binds vessels 8 metres and over.',
      'Up to 40 knots, the smooth waters limit, because the 6 knot limit there applies only in the afternoon.',
      'Up to 40 knots, the smooth waters limit, because the 6 knot limit there binds only vessels under 8 metres.',
      '30 knots, as for vessels under 6.5 metres near Coomera Island.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the waters between Crab Island\'s western shore and the Hollywell and Runaway Bay foreshore 6 knots for vessels 8 metres and over, from 8 am to midday only, so at 10 am it binds your 9 metre cruiser. Outside those hours, or in a vessel under 8 metres, that limit does not apply. The 30 knot limit belongs to vessels under 6.5 metres in the waters near Coomera Island, and the 40 knot smooth waters limit applies only where an area sets no limit of its own.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-gold-coast-crab-island-speed', 'A cruiser off Crab Island', 'chart', 'Crab Island, the Broadwater'),
  },
  {
    id: 'local-gold-coast-coomera-island-speed',
    topicId: 'local-gold-coast',
    question: 'You take your 7 metre cruiser through the Broadwater waters near Coomera Island bounded by the Sovereign Islands, Rat Island, Coomera Island and Paradise Point, well clear of people in the water, moored boats and jetties. What speed limit applies to you there?',
    options: [
      '6 knots, because the limit there binds vessels 6.5 metres and over.',
      '30 knots, because that limit there applies to every vessel.',
      'Up to 40 knots, the smooth waters limit, because the 6 knot limit there binds only vessels 8 metres and over.',
      '6 knots, but only from 8 am to midday, as at Crab Island.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the waters near Coomera Island and the Coomera River south branch, bounded by the Sovereign Islands, Rat Island, Coomera Island and Paradise Point, 6 knots for vessels 6.5 metres and over and 30 knots for vessels under 6.5 metres, so your 7 metre cruiser is held to 6 knots. The schedule gives this limit no time window, unlike the 8 am to midday limit at Crab Island, and the other Gold Coast limits it sets by size, Crab Island included, bind vessels 8 metres and over, so do not carry that threshold here. The 40 knot smooth waters limit applies only where an area sets no limit of its own.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-gold-coast-coomera-island-speed', 'A cruiser near Coomera Island', 'chart', 'Coomera Island, the Broadwater'),
  },
  {
    id: 'local-gold-coast-nerang-ski-hours',
    topicId: 'local-gold-coast',
    question: 'At 5 pm on a Sunday you want to tow a waterskier behind your 5 metre runabout on the Nerang River, between the Capri Bridge and the Bundall Road Bridge at Sorrento. May you?',
    options: [
      'No: towing a skier on that stretch is allowed only from 8 am to 4 pm.',
      'Yes: towing there is allowed from 7 am to 7 pm, as on Tallebudgera Creek.',
      'Yes: the Nerang River has no waterskiing ban.',
      'No: towing is banned at all times on the whole river upstream of the Gold Coast Bridge.',
    ],
    correctIndex: 0,
    explanation: 'The Waterways Management Regulation bans waterskiing, towing on a tube included, on the Nerang River and adjoining waters upstream of the Gold Coast Bridge, except on three stretches. Between the Capri Bridge and the Bundall Road Bridge at Sorrento it is allowed only from 8 am to 4 pm, so at 5 pm you may not tow there. The 7 am to 7 pm window belongs to the stretch from Ross Street, Carrara to Hoy Street, Broadbeach Waters, as it does to Tallebudgera Creek.',
    citations: [goldCoastWaterskiing],
    scene: cardScene('local-gold-coast-nerang-ski-hours', 'Towing a skier on the Nerang River', 'skiFlag', 'Capri Bridge to Bundall Road Bridge'),
  },
  {
    id: 'local-gold-coast-nerang-river-8m-speed',
    topicId: 'local-gold-coast',
    question: 'You take your 9 metre cruiser up the Nerang River upstream of the Gold Coast Highway Bridge, well clear of people in the water, moored boats and jetties. What speed limit applies to you there?',
    options: [
      '6 knots, because the limit on the river there binds vessels 8 metres and over.',
      'Up to 40 knots, the smooth waters limit, because the river\'s 6 knot limit binds only vessels under 8 metres.',
      'Up to 40 knots on the river itself, because the 6 knot limit there covers only the canals and watercourses running into it.',
      '15 knots, as for large vessels on the Brisbane River through the city.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the Nerang River upstream of the Gold Coast Highway Bridge 6 knots for vessels 8 metres and over, so it binds your 9 metre cruiser, and the canals and watercourses flowing into the river are 6 knots for all vessels. Several stretches of the river itself, such as around Macintosh and Cronin Islands, are 6 knots for all vessels too. The 15 knot limit for vessels 8 metres and over belongs to the Brisbane River between the Story Bridge and the William Jolly Bridge, and the 40 knot smooth waters limit applies only where an area sets no limit of its own.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-gold-coast-nerang-river-8m-speed', 'A cruiser on the Nerang River', 'chart', 'Upstream of the Gold Coast Highway Bridge'),
  },
  {
    id: 'local-gold-coast-wave-break-australia-day',
    topicId: 'local-gold-coast',
    question: 'A 6 knot speed limit covers the Broadwater between the mainland foreshore, from Biggera Waters to Labrador, and the western and southern shores of Wave Break Island, but only at certain times. When does it apply?',
    options: [
      'On 26 January and over the Australia Day long weekend: Friday to Sunday when 26 January is a Friday, Saturday to Monday when it falls on a Saturday or Sunday.',
      'Only on 26 January itself.',
      'Every day from 1 December to 31 January, like the Noosa River holiday limit.',
      'Every weekend in January.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits sets this wider 6 knot zone, between the mainland foreshore from Biggera Waters to Labrador, near the Grand Hotel jetty, and the western and southern shores of Wave Break Island, for 26 January and the Australia Day long weekend only. The long weekend runs Friday to Sunday when 26 January is a Friday, and Saturday to Monday when it falls on a Saturday or Sunday, so the zone can apply on days other than 26 January itself. The 1 December to 31 January holiday limit belongs to the Noosa River, not the Broadwater.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-gold-coast-wave-break-australia-day', 'A 6 knot zone off Wave Break Island', 'chart', 'Wave Break Island, the Broadwater'),
  },
  {
    id: 'local-gold-coast-jacobs-well-speed',
    topicId: 'local-gold-coast',
    question: 'You take your 5 metre runabout across the water between Jacobs Well and Kangaroo Island, well clear of people in the water, moored or anchored boats and jetties. What speed limit applies to you there?',
    options: [
      'Up to 40 knots, the smooth waters limit, with the statewide 6 knot distance-off rules, because the 6 knot limit there binds only vessels 8 metres and over.',
      '6 knots, because the limit there binds every vessel, whatever its length.',
      '6 knots, but only from 8 am to midday, as at Crab Island.',
      '30 knots, because the 6 knot limit there binds vessels 6.5 metres and over, as near Coomera Island.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the water between Jacobs Well and Kangaroo Island 6 knots for vessels 8 metres and over only, at any hour, so your 5 metre runabout may do up to 40 knots, the smooth waters limit, slowing to 6 knots within 30 metres of people in the water, anchored or moored boats and jetties as the statewide distance-off rules require. The canals and creeks flowing in, Behm Creek excepted, are 6 knots for every vessel. The 8 am to midday window belongs to Crab Island, and the 6.5 metre threshold, with 30 knots below it, to the waters near Coomera Island.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-gold-coast-jacobs-well-speed', 'A runabout off Jacobs Well', 'chart', 'Jacobs Well to Kangaroo Island'),
  },
  {
    id: 'local-gold-coast-millionaires-row-speed',
    topicId: 'local-gold-coast',
    question: 'You motor your 5 metre runabout through the Jumpinpin anchorage known as Millionaires Row on a weekday, keeping more than 30 metres from every anchored boat. What speed limit applies to you there?',
    options: [
      '6 knots, because the limit there binds every vessel, whatever its length.',
      'Up to 40 knots, the smooth waters limit, because the 6 knot limit there binds only vessels 8 metres and over.',
      'Up to 40 knots, the smooth waters limit, slowing to 6 knots only within 30 metres of anchored boats.',
      '6 knots, but only on weekends.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the Jumpinpin anchorage known as Millionaires Row 6 knots for every vessel, whatever its length and whatever the day, as it does Tipplers Passage, McKenzies Channel, Steiglitz Reach near Cabbage Tree Point, Tiger Mullet Channel and Browns Inlet. Keeping 30 metres from anchored boats does not lift a gazetted limit: the 40 knot smooth waters limit, with its distance-off rules, applies only where an area sets no limit of its own. The 6 knot limit for vessels 8 metres and over only belongs to waters such as those between Jacobs Well and Kangaroo Island.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-gold-coast-millionaires-row-speed', 'A runabout at Millionaires Row', 'chart', 'Millionaires Row, Jumpinpin'),
  },
  {
    id: 'local-gold-coast-coombabah-lake-towing',
    topicId: 'local-gold-coast',
    question: 'On a Saturday afternoon you want to tow your children on a tube behind your runabout on Coombabah Lake. May you?',
    options: [
      'No: Coombabah Lake is a Moreton Bay Marine Park go slow area, where towing a person is a banned motorised water sport.',
      'Yes: the Gold Coast waterskiing bans name only the Coomera River south arm, the Nerang River and Tallebudgera Creek.',
      'Yes, but only from 7 am to 7 pm, as on Tallebudgera Creek.',
      'Yes, as long as you keep to the lake\'s 6 knot limit.',
    ],
    correctIndex: 0,
    explanation: 'The Marine Parks (Moreton Bay) Zoning Plan 2019 makes Coombabah Lake, like McCoys Creek, a go slow area for natural values, and in every go slow area no one may plane or use a vessel for a motorised water sport, which includes towing a person such as a water skier. The Waterways Management Regulation\'s Gold Coast waterskiing bans list only the Coomera River south arm, parts of the Nerang River and Tallebudgera Creek, so a skipper who checks only them misses this marine park ban. The lake\'s 6 knot limit in the MSQ schedule of speed limits applies as well, but keeping to it does not make towing lawful.',
    citations: [moretonBayZoningPlan, goldCoastWaterskiing, msqSpeedLimitSchedule],
    scene: cardScene('local-gold-coast-coombabah-lake-towing', 'Towing a tube on Coombabah Lake', 'skiFlag', 'Coombabah Lake'),
  },
  {
    id: 'local-gold-coast-currumbin-creek-speed',
    topicId: 'local-gold-coast',
    question: 'You drive your 5 metre runabout up Currumbin Creek, well clear of people in the water, moored boats, jetties and boat ramps. What speed limit applies to you there?',
    options: [
      '6 knots, because the limit on Currumbin Creek binds every vessel, whatever its length.',
      'Up to 40 knots, the smooth waters limit, slowing to 6 knots within 30 metres of others.',
      'Up to 40 knots, the smooth waters limit, because the 6 knot limit there binds only vessels 8 metres and over, as on the Nerang River upstream of the Gold Coast Highway Bridge.',
      '6 knots, but only from 8 am to midday, as off Crab Island.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes Currumbin Creek 6 knots, and a limit binds all vessels unless the schedule gives a size, so your 5 metre runabout is held to 6 knots at any hour, however far you keep from others. The 40 knot smooth waters limit, with its 6 knot distance-off rules, applies only where an area sets no limit of its own. The 6 knot limit for vessels 8 metres and over only belongs to waters such as the Nerang River upstream of the Gold Coast Highway Bridge, and the 8 am to midday window to Crab Island.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-gold-coast-currumbin-creek-speed', 'A runabout on Currumbin Creek', 'chart', 'Currumbin Creek'),
  },
  {
    id: 'local-gold-coast-north-wave-break-anchorage',
    topicId: 'local-gold-coast',
    question: 'On an ordinary weekday, not Australia Day or its long weekend, you motor your 5 metre runabout into the anchorage off the north of Wave Break Island in the Broadwater, passing a lit yellow buoy at one of its outer corners. What speed limit applies to you there?',
    options: [
      '6 knots, because the yellow special marks are the corners of the North Wave Break Island anchorage, a 6 knot area.',
      'Up to 40 knots, because the 6 knot limit near Wave Break Island applies only on Australia Day and its long weekend.',
      'Up to 40 knots, the smooth waters limit, slowing to 6 knots within 30 metres of anchored boats.',
      'None, because you may not enter: yellow buoys mark a swimming area boats must keep out of.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the North Wave Break Island anchorage, off the north of Wave Break Island, 6 knots for every vessel with no time window, and lit yellow special mark buoys stand at its outer corners. The wider zone between the mainland foreshore and Wave Break Island\'s western and southern shores is a separate limit that applies only on 26 January and over the Australia Day long weekend. Keeping 30 metres from anchored boats does not lift a gazetted limit, as the 40 knot smooth waters limit applies only where an area sets no limit of its own.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-gold-coast-north-wave-break-anchorage', 'A yellow buoy off Wave Break Island', 'anchor', 'Wave Break Island, the Broadwater'),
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
    explanation: 'The Noosa River marine zone, Lake Cootharaba, Lake Cooroibah, Lake Weyba and Doonella Lake included, bans PWC (apart from narrow exceptions), hovercraft and airboats, and bans every vessel from freestyling, surfing or wave jumping, at all hours. In two set areas at Tewantin it allows waterskiing only from 8 am to 5 pm, so check the zone rules before riding or towing on the river.',
    citations: [noosaRiverZone, msqPwc],
    scene: cardScene('local-noosa-river-zone', 'The Noosa River Marine Zone', 'chart', 'Noosa River'),
  },
  {
    id: 'local-sunshine-coast-freestyle-plans',
    topicId: 'local-sunshine-coast',
    question: 'A friend says the statewide 200 metre rule near houses is the only limit on PWC freestyling on Sunshine Coast waters. Is that right?',
    options: [
      'No: the Transport Infrastructure (Waterways Management) Regulation 2012 lists Sunshine Coast waters where freestyling is banned.',
      'Yes: the 200 metre rule is the only freestyling limit in Queensland.',
      'No: the Sunshine Coast waterways management plan maps the waters where freestyling is banned.',
      'No: the MSQ water limits maps mark the freestyling zones.',
    ],
    correctIndex: 0,
    explanation: 'Beyond the statewide rule, the Waterways Management Regulation lists Sunshine Coast waters where no watercraft may freestyle, surf or wave jump, such as the Mooloolah River and Tooway Creek, and the Noosa River marine zone bans it on that river. The regulation repealed the Sunshine Coast waterways management plan the BoatSafe workbook still mentions, and the water limits maps show water categories, not activity bans.',
    citations: [sunshineCoastFreestyling, noosaRiverZone, freestylingRestrictions],
    scene: cardScene('local-sunshine-coast-freestyle-plans', 'Freestyling on Sunshine Coast waters', 'pwc', 'Freestyling on the Sunshine Coast'),
  },
  {
    id: 'local-sunshine-coast-mooloolah-freestyle',
    topicId: 'local-sunshine-coast',
    question: 'You are on the Mooloolah River in your runabout, well away from houses and other boats. May you carve tight, unpredictable turns and jump your own wake for fun?',
    options: [
      'No: no watercraft may freestyle, surf or wave jump anywhere on the Mooloolah River.',
      'Yes: the Sunshine Coast freestyling bans apply to PWC only.',
      'Yes: away from houses and other craft, freestyling is allowed on any Sunshine Coast water.',
      'Yes, but only from 8 am to 5 pm.',
    ],
    correctIndex: 0,
    explanation: 'The Waterways Management Regulation bans anyone using any watercraft, not only a PWC, from freestyling, surfing or wave jumping on the Mooloolah River and its adjoining waters, however far you are from houses and other craft. Other Sunshine Coast waters it lists include Tooway Creek and parts of the Maroochy River and Pumicestone Passage.',
    citations: [sunshineCoastFreestyling],
    scene: cardScene('local-sunshine-coast-mooloolah-freestyle', 'A runabout on the Mooloolah River', 'chart', 'Mooloolah River, in a runabout'),
  },
  {
    id: 'local-sunshine-coast-bribie-freestyle',
    topicId: 'local-sunshine-coast',
    question: 'You ride your PWC in Pumicestone Passage about 50 metres off Bribie Island\'s shore, south of Wrights Creek. No houses are in sight, and you are well over 30 metres from any other craft and 60 metres from anyone in the water. May you jump the swell?',
    options: [
      'No: the Waterways Management Regulation bans freestyling, surfing and wave jumping within 100 metres of Bribie Island\'s shore south of Wrights Creek.',
      'Yes: the statewide 200 metre freestyling rule applies only near visible houses.',
      'Yes: you are more than 30 metres from other craft and 60 metres from people in the water.',
      'Yes: the regulation\'s Sunshine Coast freestyling bans cover only the Mooloolah River.',
    ],
    correctIndex: 0,
    explanation: 'Section 19 of the Waterways Management Regulation bans any watercraft from freestyling, surfing or wave jumping within 100 metres of Bribie Island\'s shore south of Wrights Creek, one of three parts of Pumicestone Passage it lists beside the Mooloolah River, Tooway Creek and parts of the Maroochy River. Inside that strip the ban holds however far you are from houses, other craft and people in the water. Keeping 30 metres from other craft and 60 metres from people in the water, and the statewide 200 metre rule near visible houses, add to the listed bans; they never lift them.',
    citations: [sunshineCoastFreestyling],
    scene: cardScene('local-sunshine-coast-bribie-freestyle', 'A PWC off Bribie Island', 'pwc', 'Pumicestone Passage, off Bribie Island'),
  },
  {
    id: 'local-sunshine-coast-cootharaba-pwc',
    topicId: 'local-sunshine-coast',
    question: 'You want to ride your PWC on Lake Cootharaba. What applies?',
    options: [
      'PWC may not be operated there, because the lake is part of the Noosa River marine zone.',
      'PWC may ride there from 8 am to 5 pm.',
      'PWC may ride there at up to 6 knots.',
      'PWC may ride there if they keep to the marked navigation channels.',
    ],
    correctIndex: 0,
    explanation: 'The Noosa River marine zone takes in the river and its adjoining waters, including Lake Cootharaba, Lake Cooroibah, Lake Weyba and Doonella Lake, and no PWC may be operated in it at any hour. Its narrow PWC exceptions cover the commercial PWC area and passing through the lower river to or from the sea, not the lakes.',
    citations: [noosaRiverZone],
    scene: cardScene('local-sunshine-coast-cootharaba-pwc', 'A PWC at Lake Cootharaba', 'pwc', 'Lake Cootharaba'),
  },
  {
    id: 'local-sunshine-coast-noosa-pwc-transit',
    topicId: 'local-sunshine-coast',
    question: 'You launch your private PWC at the Thomas Street boat ramp, Noosaville, inside the Noosa River marine zone, and want to ride out to sea at Laguna Bay. What does the zone allow?',
    options: [
      'Passing through to the sea by the most direct route, keeping to a marked channel or near the middle of the river.',
      'Nothing: no private PWC may be operated anywhere in the zone.',
      'Riding anywhere on the lower river, as long as you keep to 6 knots.',
      'Passing through, but only from 8 am to 5 pm.',
    ],
    correctIndex: 0,
    explanation: 'The zone bans PWC, but any PWC, private ones included, may pass through the lower Noosa River, lower Weyba Creek and the canals joining them when travelling between those waters and the sea, by a straight or the most direct suitable route, keeping along or near the middle of the waterway or in a marked channel. The zone rules give this very trip as an example, and the collision regulations still apply.',
    citations: [noosaRiverZone],
    scene: cardScene('local-sunshine-coast-noosa-pwc-transit', 'A PWC leaving Noosaville', 'pwc', 'Thomas Street ramp, Noosaville'),
  },
  {
    id: 'local-sunshine-coast-tewantin-ski-hours',
    topicId: 'local-sunshine-coast',
    question: 'In two set areas of the Noosa River at Tewantin, the Noosa River marine zone limits when waterskiing may happen. When may you tow a skier there?',
    options: [
      'From 8 am to 5 pm.',
      'From 7 am to 7 pm.',
      'From sunrise to sunset.',
      'At any time: the zone sets no waterskiing hours.',
    ],
    correctIndex: 0,
    explanation: 'In two areas of the river at Tewantin that the zone rules fix by coordinates, waterskiing is allowed only from 8 am to 5 pm. Other parts of the river, such as Noosa Sound, are MSQ restricted water ski areas, where no one may be towed at all.',
    citations: [noosaRiverZone, msqRestrictedWaterSkiAreas],
    scene: cardScene('local-sunshine-coast-tewantin-ski-hours', 'Waterskiing at Tewantin', 'skiFlag', 'Noosa River at Tewantin'),
  },
  {
    id: 'local-sunshine-coast-noosa-holiday-speed',
    topicId: 'local-sunshine-coast',
    question: 'On 28 December you are on the Noosa River between the river mouth and the "T" Boat Jetty at Noosaville, in a stretch whose permanent limit is 20 knots. How fast may you go?',
    options: [
      'No more than 6 knots, because a holiday limit covers the lower river over summer.',
      '20 knots, the permanent limit for that stretch.',
      '6 knots only on public holidays such as Christmas Day.',
      '40 knots, the smooth waters limit.',
    ],
    correctIndex: 0,
    explanation: 'On top of the permanent limits, a 6 knot limit covers the Noosa River, Noosa Inlet and their creeks from the river mouth up to near the "T" Boat Jetty on Gympie Terrace, Noosaville, Lake Weyba excepted. It applies over the summer holiday (1 December to 31 January) and at Easter (Good Friday to Easter Monday, plus the Easter school holidays).',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-sunshine-coast-noosa-holiday-speed', 'Summer on the Noosa River', 'chart', 'Lower Noosa River, 28 December'),
  },
  {
    id: 'local-sunshine-coast-noosa-lower-river-speed',
    topicId: 'local-sunshine-coast',
    question: 'On a weekday in early November, outside both the summer holiday and Easter periods, you drive your runabout down the lower Noosa River, downstream of the line from the eastern side of Sheep Island to Noosa North Shore. You keep mid-river, more than 60 metres from the shore, outside Noosa Inlet, the waters between Noosa North Shore and Goat Island and the commercial PWC area, well clear of people in the water, moored boats and jetties. What is the speed limit?',
    options: [
      '20 knots, the permanent limit for the lower river there.',
      '6 knots, because the holiday limit applies all year.',
      'Up to 40 knots, the smooth waters limit.',
      '6 knots at all times, because the river is a marine zone.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the lower Noosa River downstream of a line from the eastern side of Sheep Island to Noosa North Shore 20 knots, outside its 6 knot areas and the commercial PWC area, so the 40 knot smooth waters limit does not apply there. The holiday 6 knot limit sits on top of it only over the summer holiday (1 December to 31 January) and at Easter. The Noosa River marine zone bans PWC and freestyling but sets no speed limit of its own.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-sunshine-coast-noosa-lower-river-speed', 'A runabout on the lower Noosa River', 'chart', 'Lower Noosa River, early November'),
  },
  {
    id: 'local-sunshine-coast-mooloolah-towing',
    topicId: 'local-sunshine-coast',
    question: 'Your runabout is 5.2 metres long. You want to tow a skier on the Mooloolah River, in the reach from 700 metres to 3.7 kilometres upstream of the Mountain Creek junction. May you?',
    options: [
      'No: there, only a recreational boat 4.3 metres long or shorter may tow, and only one person.',
      'Yes: that reach is open to towing by any boat.',
      'Yes: a boat up to 6.4 metres long may tow there on a single line.',
      'Yes, but only from 8 am to 5 pm.',
    ],
    correctIndex: 0,
    explanation: 'MSQ\'s restricted water ski areas take in the Mooloolah River and every watercourse and canal running into it, except that reach, where towing is allowed only from a recreational boat 4.3 metres long or shorter towing one person. So a 5.2 metre runabout may not tow anyone, skier or tube, anywhere on the river.',
    citations: [msqRestrictedWaterSkiAreas],
    scene: cardScene('local-sunshine-coast-mooloolah-towing', 'Towing on the Mooloolah River', 'skiFlag', 'Mooloolah River'),
  },
  {
    id: 'local-sunshine-coast-currimundi-lake',
    topicId: 'local-sunshine-coast',
    question: 'You launch your runabout on Currimundi Lake to tow your children on a tube. What applies?',
    options: [
      'A 6 knot limit, and no towing anyone behind the boat.',
      'The 40 knot smooth waters limit, with towing allowed.',
      'A 6 knot limit, but towing a tube is allowed.',
      'Towing allowed from 8 am to 5 pm, at up to 20 knots.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes Currimundi Lake and every creek and waterway running into it 6 knots, and MSQ\'s restricted water ski areas include the lake and every watercourse and canal running into it. Those areas cover towing anyone on a line, a person on a tube or toboggan as well as a water skier.',
    citations: [msqSpeedLimitSchedule, msqRestrictedWaterSkiAreas],
    scene: cardScene('local-sunshine-coast-currimundi-lake', 'A runabout on Currimundi Lake', 'skiFlag', 'Currimundi Lake'),
  },
  {
    id: 'local-sunshine-coast-eudlo-creek-towing',
    topicId: 'local-sunshine-coast',
    question: 'Your ski boat is 7 metres long. You want to tow a skier on Eudlo Creek, in the reach from 50 metres to 1,500 metres upstream of the public boat ramp in Fishermans Road. May you?',
    options: [
      'No: there, only a boat no longer than 6.4 metres may tow, and only on a single line.',
      'Yes: that reach is open to towing by any boat.',
      'Yes, but only from 8 am to 5 pm, as in the Tewantin areas of the Noosa River.',
      'Yes, if an observer is aboard and you tow only one person.',
    ],
    correctIndex: 0,
    explanation: 'MSQ\'s restricted water ski areas take in Eudlo Creek, except the reach from 50 metres to 1,500 metres upstream of the Fishermans Road public boat ramp, where a boat no longer than 6.4 metres may tow on a single line. So a 7 metre boat may not tow anyone, skier or tube, anywhere on the creek, observer or not. The 8 am to 5 pm hours belong to two areas of the Noosa River at Tewantin, not to Eudlo Creek.',
    citations: [msqRestrictedWaterSkiAreas],
    scene: cardScene('local-sunshine-coast-eudlo-creek-towing', 'Towing on Eudlo Creek', 'skiFlag', 'Eudlo Creek'),
  },
  {
    id: 'local-sunshine-coast-bribie-bridge-towing',
    topicId: 'local-sunshine-coast',
    question: 'You are towing your children on a tube in Pumicestone Passage and want to pass under the Bribie Island Bridge at Bellara. May you keep towing them under the bridge?',
    options: [
      'No: within 50 metres north or south of the bridge is an MSQ restricted water ski area, where no one may be towed.',
      'Yes: only waterskiing is restricted there, not towing a tube.',
      'Yes, if you keep to 6 knots under the bridge.',
      'Yes, but only from 8 am to 5 pm.',
    ],
    correctIndex: 0,
    explanation: 'MSQ\'s restricted water ski areas include the waters within 50 metres north or south of the Bribie Island Bridge at Bellara, among other parts of Pumicestone Passage. There no one may be towed behind a vessel on a line, a person on a tube or toboggan as well as a water skier, at any speed or time of day. So stop towing before you come within 50 metres of the bridge.',
    citations: [msqRestrictedWaterSkiAreas],
    scene: cardScene('local-sunshine-coast-bribie-bridge-towing', 'Towing a tube in Pumicestone Passage', 'skiFlag', 'Bribie Island Bridge, Bellara'),
  },
  {
    id: 'local-sunshine-coast-pumicestone-caloundra',
    topicId: 'local-sunshine-coast',
    question: 'You are running your boat down Pumicestone Passage at Caloundra, within 100 metres of the mainland shore, north of Military Jetty. What is the speed limit?',
    options: [
      '6 knots.',
      '20 knots.',
      '40 knots, the smooth waters limit.',
      'Any safe speed, slowing to 6 knots within 30 metres of others.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes a strip 100 metres wide along the mainland shore of Pumicestone Passage at Caloundra, from the passage\'s northern bank south to Military Jetty, 6 knots. The rest of the passage between that strip and Bribie Island over the same stretch is 20 knots.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-sunshine-coast-pumicestone-caloundra', 'A boat in Pumicestone Passage', 'chart', 'Pumicestone Passage, Caloundra'),
  },
  {
    id: 'local-sunshine-coast-mooloolah-river-speed',
    topicId: 'local-sunshine-coast',
    question: 'You take your 5 metre runabout down the Mooloolah River, downstream of McKenzies Bridge, toward the Mooloolaba Boat Harbour, well clear of people in the water, moored boats and jetties. What speed limit applies to you there?',
    options: [
      '6 knots, the limit for every vessel on the river downstream of McKenzies Bridge, the boat harbour included.',
      'Up to 40 knots, the smooth waters limit, slowing to 6 knots only within 30 metres of people in the water, moored boats and jetties.',
      'Up to 40 knots, because the river\'s 6 knot limit binds only vessels 8 metres and over.',
      '20 knots, the same limit as in Pumicestone Passage outside the 6 knot strip at Caloundra.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits makes the Mooloolah River 6 knots for every vessel, whatever its length, downstream of McKenzies Bridge, the Mooloolaba Boat Harbour included. The canals between the canal entrance near Mooloolah Drive and the entrance near Chelsea Crescent, and every creek and waterway running into the river, are 6 knots too. So the 40 knot smooth waters limit does not apply there, and the statewide 6 knot limit within 30 metres of people in the water, moored boats and jetties applies on top, not instead. The 20 knot limit belongs to Pumicestone Passage at Caloundra, between the 6 knot strip along the mainland shore and Bribie Island.',
    citations: [msqSpeedLimitSchedule, speedNearPeopleAndStructures],
    scene: cardScene('local-sunshine-coast-mooloolah-river-speed', 'Heading down the Mooloolah River', 'chart', 'Mooloolah River, below McKenzies Bridge'),
  },
  {
    id: 'local-sunshine-coast-maroochy-river-speed',
    topicId: 'local-sunshine-coast',
    question: 'You are driving your 5 metre runabout on the Maroochy River, in the reach from 1,500 metres below the Coolum Creek junction to 1,050 metres above the David Low Bridge. What speed limit applies to you there?',
    options: [
      '20 knots, the limit for every vessel in that reach.',
      '6 knots, because the whole of the Maroochy River is a 6 knot area.',
      'Up to 40 knots, the smooth waters limit.',
      'Up to 40 knots, because the reach\'s 20 knot limit binds only vessels 8 metres and over.',
    ],
    correctIndex: 0,
    explanation: 'The MSQ schedule of speed limits sets 20 knots for every vessel, whatever its length, on the Maroochy River from 1,500 metres below the Coolum Creek junction to 1,050 metres above the David Low Bridge. Other parts of the river are 6 knots, such as upstream from 50 metres below Brown\'s Rocks and within 50 metres either side of the cane train bridge, as are most of the creeks and waterways running into it. The 40 knot smooth waters limit applies only where an area sets no limit of its own.',
    citations: [msqSpeedLimitSchedule],
    scene: cardScene('local-sunshine-coast-maroochy-river-speed', 'A runabout on the Maroochy River', 'chart', 'Maroochy River, above the David Low Bridge'),
  },
  {
    id: 'local-sunshine-coast-mooloolah-bar',
    topicId: 'local-sunshine-coast',
    question: 'You take your 6 metre open runabout out through the Mooloolah River mouth at Point Cartwright, where the river meets the sea. Does the bar-crossing lifejacket rule apply?',
    options: [
      'Yes: the Mooloolah Bar is a designated coastal bar, so everyone aged 1 year or more on board must wear one.',
      'No: on the Sunshine Coast only the Noosa Bar is a designated coastal bar.',
      'No: the rule applies only to open boats under 4.8 metres.',
      'Only to children under 12, as on any open boat underway.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 1 of the 2016 Regulation names four Sunshine Coast bars as designated coastal bars: the Noosa, Maroochy, Mooloolah and Caloundra bars. Crossing any of them, everyone aged 1 year or more on an open boat of any length must wear a lifejacket, and on other boats everyone aged 1 year or more in an open area must.',
    citations: [coastalBarsSchedule, lifejacketWear, msqLifejackets],
    scene: cardScene('local-sunshine-coast-mooloolah-bar', 'Heading out the Mooloolah River mouth', 'bar', 'Mooloolah River mouth'),
  },
  {
    id: 'local-sunshine-coast-noosa-bar',
    topicId: 'local-sunshine-coast',
    question: 'In daylight you take your 5 metre open runabout, with one adult friend aboard, from the Noosa River out through the river mouth near Noosa Heads to fish offshore. Must you both wear lifejackets while crossing the mouth?',
    options: [
      'Yes: the Noosa Bar is a designated coastal bar, so everyone aged 1 or more on an open boat must wear one while crossing.',
      'No: on the Sunshine Coast only the Mooloolah Bar is a designated coastal bar.',
      'No: with two adults aboard in daylight, no wear rule applies to either of you.',
      'No: only children under 12 must wear one on an open boat, and there are none aboard.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 1 of the 2016 Regulation names the Noosa Bar, near Noosa Heads where the Noosa River meets the sea, as a designated coastal bar, as well as the Maroochy, Mooloolah and Caloundra bars. Crossing any of them, everyone aged 1 year or more on an open boat of any length must wear a lifejacket. Away from a bar, in daylight with two adults aboard, the open boat wear rules would bind only children under 12, so the bar is the only rule here that makes either of you wear one.',
    citations: [coastalBarsSchedule, lifejacketWear, msqLifejackets],
    // Set by hand: derived tags would miss the bar crossing, which the stem calls only the river mouth.
    tags: ['sunshine coast', 'lifejackets', 'bar crossings'],
    scene: cardScene('local-sunshine-coast-noosa-bar', 'Out through the Noosa River mouth', 'bar', 'Noosa River mouth'),
  },
  {
    id: 'local-sunshine-coast-maroochy-bar',
    topicId: 'local-sunshine-coast',
    question: 'One morning you take your 6 metre open runabout out through the Maroochy River mouth near Maroochydore, with your partner and your 9 year old daughter aboard. Who must wear a lifejacket while crossing the mouth?',
    options: [
      'All three of you, because the Maroochy Bar is a designated coastal bar, so everyone aged 1 or more on an open boat must.',
      'Only your daughter, because on the Sunshine Coast only the Mooloolah Bar is a designated coastal bar.',
      'Only your daughter, because the wear rules for an open boat bind only children under 12, bar or not.',
      'No one, because in daylight no wear rule applies on a boat with two adults aboard.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 1 of the 2016 Regulation names the Maroochy Bar, near Maroochydore at the Maroochy River mouth, as a designated coastal bar, as well as the Noosa, Mooloolah and Caloundra bars. Crossing any of them, everyone aged 1 year or more on an open boat of any length must wear a lifejacket, adults included. Away from a bar, in daylight with two adults aboard, only your daughter would have to wear one, as every child aged 1 to under 12 on an open boat underway must.',
    citations: [coastalBarsSchedule, lifejacketWear, msqLifejackets],
    // Set by hand: derived tags would miss the bar crossing, which the stem calls only the river mouth.
    tags: ['sunshine coast', 'lifejackets', 'bar crossings', 'children'],
    scene: cardScene('local-sunshine-coast-maroochy-bar', 'Out through the Maroochy River mouth', 'bar', 'Maroochy River mouth'),
  },
  {
    id: 'local-sunshine-coast-caloundra-bar',
    topicId: 'local-sunshine-coast',
    question: 'In daylight you head out to sea from the northern end of Pumicestone Passage at Caloundra in your cabin cruiser, with three adult friends sitting in its open cockpit. Who on board must wear a lifejacket while crossing the entrance?',
    options: [
      'Everyone aged 1 or more in an open area of the boat, your friends included, because the Caloundra Bar is a designated coastal bar.',
      'No one: on the Sunshine Coast only the Mooloolah Bar is a designated coastal bar.',
      'Only children under 12 in an open area, so no one aboard.',
      'No one: in daylight no wear rule applies to adults.',
    ],
    correctIndex: 0,
    explanation: 'Schedule 1 of the 2016 Regulation names the Caloundra Bar, near Caloundra where the northern end of Pumicestone Passage meets the sea, as a designated coastal bar, as well as the Noosa, Maroochy and Mooloolah bars. Crossing any of them, everyone aged 1 year or more on an open boat of any length must wear a lifejacket, and on other boats, such as a cabin cruiser, everyone aged 1 year or more in an open area must, so your friends in the cockpit must wear one. Away from a bar, a boat with a cabin needs only children under 12 in an open area to wear one.',
    citations: [coastalBarsSchedule, lifejacketWear, msqLifejackets],
    // Set by hand: derived tags would miss the bar crossing, which the stem calls only the entrance.
    tags: ['sunshine coast', 'lifejackets', 'bar crossings'],
    scene: cardScene('local-sunshine-coast-caloundra-bar', 'Out through the Caloundra entrance', 'bar', 'Pumicestone Passage, Caloundra'),
  },
];
