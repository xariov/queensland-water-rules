/**
 * Concept tags for cross-topic browsing. A question's tags are derived
 * from its topic and wording unless the author sets them explicitly.
 */

import type { Question } from './model.ts';

export const TAG_VOCABULARY = [
  'give way',
  'buoys and marks',
  'navigation lights',
  'sound signals',
  'lifejackets',
  'safety equipment',
  'speed limits',
  'distance rules',
  'pwc',
  'sailing vessels',
  'night',
  'anchoring',
  'emergencies',
  'marine radio',
  'flares',
  'epirb',
  'weather',
  'tides',
  'bar crossings',
  'fuel',
  'alcohol',
  'licensing',
  'registration',
  'children',
  'towing and skiing',
  'channels',
  'ships',
  'general knowledge',
  'moreton bay and brisbane',
  'gold coast',
  'sunshine coast',
] as const;

export type Tag = (typeof TAG_VOCABULARY)[number];

/** Base tags applied to every question in a topic. */
const TOPIC_TAGS: Record<string, Tag[]> = {
  licences: ['licensing'],
  registration: ['registration'],
  'speed-distance': ['speed limits', 'distance rules'],
  alcohol: ['alcohol'],
  incidents: ['general knowledge'],
  environment: ['general knowledge'],
  'lifejacket-types': ['lifejackets', 'safety equipment'],
  'lifejacket-wearing': ['lifejackets'],
  'signalling-equipment': ['safety equipment'],
  'fire-safety': ['safety equipment', 'fuel'],
  'equipment-scales': ['safety equipment'],
  'water-limits': ['general knowledge'],
  'give-way-power': ['give way'],
  'give-way-sail': ['give way', 'sailing vessels'],
  'channels-traffic': ['give way', 'channels'],
  'lateral-marks': ['buoys and marks', 'channels'],
  'cardinal-marks': ['buoys and marks'],
  'nav-lights': ['navigation lights', 'night'],
  'shapes-sounds': ['sound signals'],
  anchoring: ['anchoring'],
  'boat-handling': ['general knowledge'],
  navigation: ['general knowledge'],
  weather: ['weather'],
  'tides-bars': ['tides', 'bar crossings'],
  planning: ['fuel', 'general knowledge'],
  emergencies: ['emergencies'],
  distress: ['emergencies', 'marine radio'],
  pwc: ['pwc'],
  towing: ['towing and skiing'],
  'local-moreton-bay-brisbane': ['moreton bay and brisbane'],
  'local-gold-coast': ['gold coast'],
  'local-sunshine-coast': ['sunshine coast'],
};

/**
 * Extra tags derived from the question and scene wording. An entry's optional
 * third pattern lists phrases removed from the text before its pattern is
 * tested. Patterns avoid lookbehind, which Safari before 16.4 cannot parse.
 */
const KEYWORD_TAGS: [pattern: RegExp, tag: Tag, ignore?: RegExp][] = [
  [/\bgive way|stand.on|keep clear\b/i, 'give way'],
  // Whole words only, so 'landmark' is not read as a mark. A beacon does not
  // count when the text is about an EPIRB or personal locator beacon.
  [/\b(?:buoys?|marks?)\b|^(?![\s\S]*\b(?:epirb|plb|locator beacon))[\s\S]*\bbeacons?\b/i, 'buoys and marks'],
  [/\blight|sidelight|masthead|all.round\b/i, 'navigation lights'],
  [/\bblast|horn|whistle|fog signal\b/i, 'sound signals'],
  [/\blifejacket|life jacket|pfd\b/i, 'lifejackets'],
  [/\bknots?\b.*\bwithin\b|\bwithin\b.*\bmetres\b/i, 'distance rules'],
  // "Speed" that only says how fast a boat is going does not count: "at
  // speed", "full speed", "low speed", "top speed", "speed boat" and "course
  // and speed". A speed limit, maximum speed or safe speed still does.
  [/\bspeed\b/i, 'speed limits', /\b(?:at|full|low|top|course and) speed\b|\bspeed boats?\b/gi],
  [/\bpwc|personal watercraft|jet ?ski\b/i, 'pwc'],
  [/\bsail/i, 'sailing vessels'],
  [/\bnight|sunset|sunrise|dark\b/i, 'night'],
  [/\banchor/i, 'anchoring'],
  [/\bcapsize|overboard|hypothermia|first aid|drsabcd|emergency\b/i, 'emergencies'],
  [/\bvhf|radio|channel 16|mayday|pan pan\b/i, 'marine radio'],
  [/\bflare|smoke signal|v sheet\b/i, 'flares'],
  [/\bepirb|beacon.*406|plb\b/i, 'epirb'],
  // A sailing boat's wind side ("the wind on your port side", "has the wind
  // on") and "windward" do not count ("leeward" never matches). Forecasts,
  // warnings and wind strength still do, as do "windy" and "crosswind".
  [
    /\bweather|forecast|wind|warning\b/i,
    'weather',
    /\bwindward\b|\bhas the wind on\b|\bwind on (?:your|its|the) (?:port|starboard|same) side\b/gi,
  ],
  [/\btide|high water|low water|chart datum\b/i, 'tides'],
  [/\bbar crossing|coastal bar\b/i, 'bar crossings'],
  [/\bfuel|refuel|petrol\b/i, 'fuel'],
  [/\balcohol|0\.05|drink|drug\b/i, 'alcohol'],
  [/\blicence|licensed|rmdl|pwcl\b/i, 'licensing'],
  [/\bregist/i, 'registration'],
  [/\bchild|children|under 12\b/i, 'children'],
  // Whole words only, so 'skipper' and 'Skirmish Point' are not read as skiing.
  [/\b(?:(?:water[ -]?)?ski(?:s|er|ers|ing)?|towing|tow ropes?|tubes?)\b/i, 'towing and skiing'],
  // A radio channel does not count: "channel" right after "VHF" (or one word
  // later, as in "VHF distress channel") or followed by a number. Marked,
  // dredged, narrow and shipping channels still do.
  [/\bchannel|fairway\b/i, 'channels', /\bvhf (?:\w+ )?channels?\b|\bchannels? \d+/gi],
  [/\bship\b/i, 'ships'],
];

export function deriveTags(question: Question): Tag[] {
  const tags = new Set<Tag>(TOPIC_TAGS[question.topicId] ?? []);
  const haystack = `${question.question} ${question.scene.title}`;
  for (const [pattern, tag, ignore] of KEYWORD_TAGS) {
    const text = ignore ? haystack.replace(ignore, ' ') : haystack;
    if (pattern.test(text)) tags.add(tag);
  }
  if (tags.size === 0) tags.add('general knowledge');
  return [...tags];
}
