/**
 * The study path: one short lesson per topic, worked through before
 * practice. A lesson is a handful of key points shown one at a time, then
 * practice of just that topic's questions, so the content is learnt in
 * small steps instead of read as one long document. The order puts
 * foundations first: licences and water limits before the equipment those
 * limits decide, rules of the road before marks and lights, and Local
 * waters last.
 *
 * Every key point paraphrases a fact recorded in docs/knowledge-base.md or
 * docs/rule-corrections.md (decision D6: no source prose), follows the rule
 * corrections wherever the two differ, and carries the source reference
 * those files give for it. Add nothing from memory.
 */

export interface KeyPoint {
  text: string;
  /** The source reference as the knowledge base or rule corrections give it. */
  source: string;
}

export interface Lesson {
  topicId: string;
  points: readonly KeyPoint[];
}

const ASSESSMENT_FACTS = 'Assessment facts (as run in 2026)';
const LICENSING = 'Workbook Introduction';
const PWC_LICENSING = 'Workbook Introduction and s7.1';
const REGISTRATION = 'Workbook s1.9';
const PWC_REGISTRATION = 'Workbook s7.2';
const BUOYANCY = 'Workbook s1.7';
const CAPACITY = 'Workbook s1.10';
const WATER_LIMITS = 'Workbook s2.7';
const WATER_LIMITS_MAPS = 'Water Limits Maps';
const EQUIPMENT_TABLE = 'Workbook s2.6';
const EQUIPMENT_FACTSHEET = 'Safety Equipment Factsheet';
const SAFETY_EQUIPMENT = 'Workbook s2.8';
const NAVIGATION_EQUIPMENT = 'Workbook s2.6 and s2.8';
const NO_FLOTATION_EXEMPTION = 'Level flotation exemption removed (1 June 2024)';
const LIFEJACKET_STANDARDS = 'Lifejacket standards (from 1 September 2025)';
const LIFEJACKET_LEVELS = 'TOMSR s22';
const LIFEJACKET_WEAR = 'TOMSR s24';
const FIRE_SHEET = 'QFES Fire Sheet';
const PRE_DEPARTURE = 'Workbook s2.1 to s2.5';
const LOCAL_RULES = 'Workbook s4.7';
const FERRIES = 'Workbook s4.5';
const ALCOHOL = 'Workbook s4.11';
const RULES_OF_THE_ROAD = 'Workbook s4.3';
const SHIPPING_CHANNELS = 'Workbook s4.9';
const BUOYAGE = 'Workbook s4.2';
const BUOYAGE_FACT_SHEET = 'MSQ buoys, marks and beacons fact sheet';
const LIGHTS = 'Workbook s4.5';
const ANCHORED_VESSELS = 'COLREGS rule 30';
const FISHING_LIGHTS = 'COLREGS rule 26';
const VESSEL_RESPONSIBILITIES = 'COLREGS rule 18';
const LIGHT_ARCS = 'COLREGS rule 21';
const OVERTAKING = 'COLREGS rule 13';
const TOWING_LIGHTS = 'COLREGS rule 24';
const SOUND_SIGNALS = 'Workbook s4.4';
const CODE_FLAGS = 'Workbook s4.1';
const MANOEUVRING = 'Workbook s3.1';
const LAUNCHING_AND_RETRIEVING = 'Workbook s3.2';
const BERTHING = 'Workbook s3.3 and s3.4';
const ANCHORING = 'Workbook s3.5';
const NAVIGATING = 'Workbook s4.6';
const WEATHER = 'Workbook s2.9';
const TIDES = 'Workbook s2.10';
const BAR_CROSSINGS = 'Workbook s4.8';
const STAYING_WITH_THE_BOAT = 'Workbook s5.0 and s5.2';
const EMERGENCIES = 'Workbook s5.3 to s5.8';
const FIRST_AID = 'DRSABCD Factsheet';
const DISTRESS_SIGNALS = 'Workbook s6.1';
const RADIO = 'Workbook s6.2 and s6.3';
const GENERAL_SAFETY = 'Workbook s1.11';
const SEAWORTHINESS = 'Workbook s1.8';
const INCIDENTS = 'Workbook s4.13';
const POLLUTION = 'Workbook s4.14';
const WILDLIFE_AND_WRECKS = 'Workbook s4.14 and s4.15';
const PWC_WORKBOOK = 'Workbook s7.0';
const PWC_PRE_DEPARTURE = 'PWCL Standard Units 1 to 3; Workbook s7.3';
const TOWING = 'Workbook s4.10';
const PWC_TOWING = 'Workbook s7.5';
const LAKE_WIVENHOE = 'Lake Wivenhoe marine zone';
const GOLD_COAST_FREESTYLING = 'Waterways Management Regulation s19';
const GOLD_COAST_WATERSKIING = 'Waterways Management Regulation s18';
const MARINE_STADIUM = 'GCWA Marine Stadium notice';
const SPEED_LIMIT_SCHEDULE = 'MSQ schedule of speed limits';
const PARADISE_POINT_TRIAL = 'GCWA Paradise Point Channel trial';
const NOOSA_RIVER_ZONE = 'TOMSR Schedule 5';
const SUNSHINE_COAST_FREESTYLING = 'Waterways Management Regulation s19';
const RESTRICTED_WATER_SKI_AREAS = 'MSQ restricted water ski areas';
const COASTAL_BARS = 'TOMSR Schedule 1';
const SMOOTH_WATERS_SCHEDULE = 'TOMSR Schedule 8';
const BRISBANE_NORTH_MAP = 'MSQ Brisbane north water limits map';
const MORETON_BAY_ZONING_PLAN = 'Moreton Bay Zoning Plan';

export const STUDY_PATH: readonly Lesson[] = [
  {
    topicId: 'licences',
    points: [
      { text: 'You need an RMDL to drive a recreational boat with an engine over 4.5 kW.', source: LICENSING },
      {
        text: 'Registration starts lower, at 3 kW: a boat with a 4 kW motor must be registered but can be driven without a licence.',
        source: LICENSING,
      },
      { text: 'The minimum age is 16 for both the RMDL and the PWCL.', source: ASSESSMENT_FACTS },
      {
        text: 'Passing the course earns a statement of competency, not the licence. Present it at Transport and Main Roads within 6 months or be reassessed.',
        source: LICENSING,
      },
      {
        text: 'A PWCL needs an RMDL (or a recognised equivalent) first, or a pass in the RMDL units. There is no minimum time you must have held it.',
        source: PWC_LICENSING,
      },
      { text: 'Whoever drives a boat towing a waterskier must hold a marine licence.', source: TOWING },
      { text: 'Queensland marine licences never expire.', source: ASSESSMENT_FACTS },
      { text: 'Queensland marine licences are virtual: you need not carry proof of your licence on the water.', source: LICENSING },
    ],
  },
  {
    topicId: 'registration',
    points: [
      { text: 'Any recreational boat with a motor of 3 kW or more must be registered.', source: REGISTRATION },
      { text: 'When you buy a registered boat, lodge the transfer within 14 days.', source: REGISTRATION },
      {
        text: 'A boat 15 m or longer needs MSQ endorsement before it can be registered or transferred, or have its details changed.',
        source: REGISTRATION,
      },
      {
        text: 'Registration symbols contrast with the hull: at least 150 mm high on both sides of a boat that can plane, and at least 75 mm on other boats.',
        source: REGISTRATION,
      },
      {
        text: 'On a PWC the symbols go on both sides, at least 100 mm high and readable from 30 m.',
        source: PWC_REGISTRATION,
      },
      {
        text: 'The registration label goes outside, on the stern or port side near the symbols; on a PWC, on the port side near the symbols.',
        source: REGISTRATION,
      },
      {
        text: 'A tender used within 2 nm of its registered boat needs no registration of its own, but is marked "tender" with the parent boat\'s symbols.',
        source: REGISTRATION,
      },
      {
        text: 'Boats built since 2006 carry a builders plate near the helm and have flotation: basic keeps a swamped boat afloat to cling to; level floats it level so you can stay aboard and bail.',
        source: BUOYANCY,
      },
    ],
  },
  {
    topicId: 'water-limits',
    points: [
      {
        text: 'Queensland waters are smooth, partially smooth or open, and the category decides the safety equipment you must carry.',
        source: EQUIPMENT_TABLE,
      },
      {
        text: 'Smooth waters: rivers, creeks, streams and lakes, waters inside breakwaters, and waters within 0.5 nm of land inside partially smooth limits.',
        source: WATER_LIMITS,
      },
      {
        text: 'Partially smooth waters are areas set by Maritime Safety Queensland, such as enclosed bays like Moreton Bay and Hervey Bay.',
        source: WATER_LIMITS_MAPS,
      },
      { text: 'Open waters are everything beyond the smooth and partially smooth limits.', source: WATER_LIMITS },
      {
        text: 'One trip can cross all three: smooth in a river, partially smooth across a bay such as Moreton Bay, then open waters offshore past the islands.',
        source: WATER_LIMITS_MAPS,
      },
      {
        text: 'Maritime Safety Queensland\'s water limits maps, one for each port area from Thursday Island to the Gold Coast, show exactly where each category begins.',
        source: WATER_LIMITS_MAPS,
      },
      {
        text: 'Beyond partially smooth limits, the red EPIRB line runs 2 nm out from any land above high water, even islands too small to show on the maps.',
        source: WATER_LIMITS_MAPS,
      },
    ],
  },
  {
    topicId: 'equipment-scales',
    points: [
      {
        text: 'What you must carry depends on the boat and the water. Equip for the whole trip, including waters you only pass through.',
        source: EQUIPMENT_TABLE,
      },
      {
        text: 'Required items must be carried. Recommended items are not legally required, but they are suggested so you can meet the general safety obligation.',
        source: EQUIPMENT_TABLE,
      },
      {
        text: 'Every boat, in all waters, carries a lifejacket for each person aged 1 and over.',
        source: NO_FLOTATION_EXEMPTION,
      },
      {
        text: 'Between sunset and sunrise every boat carries a signalling light such as a torch. It does not replace navigation lights.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'From partially smooth waters out, registered boats and PWC add a V sheet, two red hand flares and two orange smoke signals. Not a PWC in an approved aquatic event or beyond them within 0.5 nm of land.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'Beyond partially smooth waters and more than 2 nm from land, add a registered 406 MHz EPIRB.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'Recommended: oars or paddles under 6 m, a bailer under 5 m, and a bilge pump from 5 m.',
        source: EQUIPMENT_FACTSHEET,
      },
      {
        text: 'Recommended in partially smooth and open waters: a chart and liquid damped compass for the area, or other positioning gear. A PWC without them should carry an electronic navigation device.',
        source: NAVIGATION_EQUIPMENT,
      },
    ],
  },
  {
    topicId: 'lifejacket-types',
    points: [
      {
        text: 'Since 1 September 2025 only AS 4758 lifejackets count: levels 50S, 50, 100, 150 and 275. Old PFD Type 1, 2 and 3 jackets no longer do.',
        source: LIFEJACKET_STANDARDS,
      },
      {
        text: 'Levels 100, 150 and 275 have a collar that holds the head up. Level 50 has none and will not keep an unconscious person face up.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'Level 50S (special purpose) has level 50 buoyancy in less visible colours, so the wearer is harder to spot in a search.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'On a boat, 50S only counts in smooth waters. Partially smooth waters need level 50 or higher, and beyond them only level 100 or higher.',
        source: LIFEJACKET_LEVELS,
      },
      {
        text: 'On a PWC wear level 50, or 50S in smooth waters only. A collared level 100 must not be used on a PWC.',
        source: LIFEJACKET_LEVELS,
      },
      {
        text: 'Inflatable jackets need their gas cylinder serviced on schedule, and only count while in date.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'In smooth waters, a diver wearing a compliant inflatable diving jacket on a boat engaged in diving needs no other lifejacket.',
        source: LIFEJACKET_LEVELS,
      },
    ],
  },
  {
    topicId: 'lifejacket-wearing',
    points: [
      {
        text: 'The wear rules apply while underway: not anchored, moored or tied to the shore. Drifting and GPS spot-lock still count as underway.',
        source: LIFEJACKET_WEAR,
      },
      {
        text: 'An open boat is one with no permanent rigid cabin, deckhouse or enclosed space.',
        source: LIFEJACKET_WEAR,
      },
      {
        text: 'Open boat under 4.8 m: at night everyone aged 1 or older wears one; by day, if only one person aged 12 or older is aboard, that person does.',
        source: LIFEJACKET_WEAR,
      },
      {
        text: 'Children aged 1 to under 12 wear one on an open boat of any length, and in the open areas of any other boat. Babies under 1 are outside the wear laws, and MSQ advises against taking them boating.',
        source: LIFEJACKET_WEAR,
      },
      {
        text: 'Crossing a designated coastal bar: all aged 1 or older on an open boat, or in an open area of other boats. A gazette notice adds sea and surf kayaks, rowboats, rafts, pedal boats and small sailboats.',
        source: LIFEJACKET_WEAR,
      },
      { text: 'PWC riders and passengers wear a lifejacket at all times.', source: SAFETY_EQUIPMENT },
      {
        text: 'A pouch style inflatable only counts once unpacked and worn around the neck, ready to inflate, whenever wearing is compulsory, such as on a bar crossing.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'More than 80 percent of people who drown in boating deaths were not wearing a lifejacket.',
        source: EMERGENCIES,
      },
    ],
  },
  {
    topicId: 'signalling-equipment',
    points: [
      {
        text: 'An EPIRB must be a 406 MHz digital beacon registered with AMSA, and the registration is renewed every 2 years. Show proof of registration to a marine inspector who asks.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'An EPIRB shows a printed expiry date, and by that date it must be serviced or replaced by the manufacturer or its agent.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'Use the EPIRB as a last resort, after radio, flares, V sheet and phone. Hold the antenna upright with a clear sky view. A red flashing light after about 3 minutes shows it is transmitting.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'Set it off by accident? Switch it off and call the Rescue Coordination Centre, because every activation gets a response. Disable an old one before disposal: in landfill it can set itself off.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'A red hand flare works day or night and can be seen up to about 6 nm. Orange smoke is daytime only, up to about 2 nm.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'Only in-date flares count toward the required kit. Hold a lit flare downwind, and cool a spent one in the sea.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'The V sheet is a fluorescent orange-red sheet with a black V, shown to aircraft and boats to signal distress.',
        source: SAFETY_EQUIPMENT,
      },
    ],
  },
  {
    topicId: 'fire-safety',
    points: [
      {
        text: 'Registered boats carry fire fighting equipment in all waters. A dry powder extinguisher, mounted somewhere dry and easy to reach, is the general purpose choice.',
        source: SAFETY_EQUIPMENT,
      },
      {
        text: 'Fire classes: A solids, B flammable liquids such as petrol, C gases such as LPG, D metals, E electrical, F cooking oils.',
        source: FIRE_SHEET,
      },
      {
        text: 'PASS: Pull the pin, Aim at the base of the fire, Squeeze the handle, Sweep side to side. A 1 kg dry powder extinguisher empties in only about 10 to 12 seconds.',
        source: FIRE_SHEET,
      },
      {
        text: 'Bands: water all red (class A only), wet chemical oatmeal (cooking oils), dry chemical powder white, foam blue, carbon dioxide black (classes E and B), vaporising liquid yellow.',
        source: FIRE_SHEET,
      },
      {
        text: 'Fight a fire only if the extinguisher suits it, you can put it out quickly, your escape is clear and everyone else is out. Have extinguishers pressure tested every 5 years.',
        source: FIRE_SHEET,
      },
      {
        text: 'LPG is heavier than air and pools in the bilge. Check gas joints with soapy water, never a flame.',
        source: PRE_DEPARTURE,
      },
      {
        text: 'Smell gas? Stop motors, close the cylinder valve, ventilate and touch no switches. Cool a cylinder a fire threatens with water; if flames may engulf it, leave the boat.',
        source: EMERGENCIES,
      },
      {
        text: 'Refuelling: moor, stop engines and electrics, take portable tanks ashore, use no radio or phone. Sniff the bilge before starting; after a spill, hand pump it and air the boat at least 30 minutes.',
        source: PRE_DEPARTURE,
      },
    ],
  },
  {
    topicId: 'speed-distance',
    points: [
      {
        text: 'Signs or not, the limit is 6 knots within 30 m of people in the water, and of boats that are anchored, moored, tied up or aground.',
        source: LOCAL_RULES,
      },
      {
        text: 'It is also 6 knots within 30 m of a jetty, wharf, pontoon or boat ramp, and in harbours and marinas.',
        source: LOCAL_RULES,
      },
      {
        text: 'Statewide, the MSQ schedule of speed limits sets 6 knots in all canals and 40 knots in smooth waters, and holds hire and drive PWC to 30 knots in all Queensland waters.',
        source: SPEED_LIMIT_SCHEDULE,
      },
      { text: 'Keep at least 30 m from a diver shown by a code flag A.', source: LOCAL_RULES },
      { text: '30 m is about ten lengths of a 3 m boat, or five of a 6 m boat.', source: LOCAL_RULES },
      { text: 'You answer for your wash, even when you are under the posted limit.', source: LOCAL_RULES },
      {
        text: 'Away from set limits, keep a proper lookout and a safe speed for the visibility, traffic, hazards, depth, manoeuvrability and background lighting.',
        source: RULES_OF_THE_ROAD,
      },
      {
        text: 'Within 100 m of a cable ferry, slow to 6 knots, sound one long blast and pass astern of it.',
        source: FERRIES,
      },
    ],
  },
  {
    topicId: 'alcohol',
    points: [
      { text: 'The blood alcohol limit afloat is the same as on the road: under 0.05.', source: ALCOHOL },
      {
        text: 'The master answers for the boat even when someone else drives, so the master stays under 0.05 and makes sure the driver is too.',
        source: ALCOHOL,
      },
      { text: 'Police can breath test you on the water, at boat ramps and in marinas.', source: ALCOHOL },
      {
        text: 'Drink or drug driving afloat can bring penalties from fines up to imprisonment, and your marine licence can be suspended or cancelled.',
        source: ALCOHOL,
      },
      {
        text: 'Drugs include prescription medicines: seasickness and hayfever tablets can cause drowsiness, worse with alcohol.',
        source: ALCOHOL,
      },
      { text: 'Sun, wind, waves and motion make alcohol hit harder on the water.', source: ALCOHOL },
    ],
  },
  {
    topicId: 'give-way-power',
    points: [
      {
        text: 'If an approaching boat\'s compass bearing stays steady, you are on a collision course: act early and clearly.',
        source: RULES_OF_THE_ROAD,
      },
      { text: 'Head on: both boats turn to starboard, never to port, and make the turn obvious.', source: RULES_OF_THE_ROAD },
      {
        text: 'Crossing: a boat on your starboard (right) side stands on. Give way by slowing or turning to pass astern of it.',
        source: RULES_OF_THE_ROAD,
      },
      {
        text: 'The stand-on boat holds its course and speed, but must still act if the give-way boat does not.',
        source: RULES_OF_THE_ROAD,
      },
      {
        text: 'Overtaking: pass on either side, keep well clear and never cut in front. Any overtaking boat gives way, sail included.',
        source: RULES_OF_THE_ROAD,
      },
      {
        text: 'You are overtaking when you come up from more than 22.5 degrees abaft the other boat\'s beam, seeing only its stern light at night. If in doubt, assume you are overtaking.',
        source: OVERTAKING,
      },
      {
        text: 'Never assume the other skipper knows the rules: do whatever it takes to avoid a collision.',
        source: RULES_OF_THE_ROAD,
      },
    ],
  },
  {
    topicId: 'give-way-sail',
    points: [
      {
        text: 'Power gives way to sail, unless the sailing boat is overtaking or the power vessel is a large ship that cannot easily manoeuvre.',
        source: RULES_OF_THE_ROAD,
      },
      {
        text: 'Power also gives way to boats fishing, ships constrained by draught, vessels restricted by their work and vessels not under command: keep clear of any vessel showing extra lights.',
        source: RULES_OF_THE_ROAD,
      },
      {
        text: 'Sail does not outrank everything: a sailing boat keeps clear of vessels fishing, restricted in their ability to manoeuvre or not under command.',
        source: VESSEL_RESPONSIBILITIES,
      },
      {
        text: 'At night a vessel trawling shows green over white all-round lights, and one fishing any other way red over white, with sidelights when making way. Keep clear of both.',
        source: FISHING_LIGHTS,
      },
      {
        text: 'Two sailing boats with the wind on different sides: the one with the wind on its port side gives way.',
        source: RULES_OF_THE_ROAD,
      },
      {
        text: 'Wind on the same side: the windward boat keeps clear of the leeward one. The windward side is the side opposite the mainsail.',
        source: RULES_OF_THE_ROAD,
      },
      {
        text: 'Wind on your port side and unsure which side a boat to windward has the wind on? Keep clear of it.',
        source: RULES_OF_THE_ROAD,
      },
      { text: 'A sailing boat using its motor, even with sails up, is a power boat.', source: LIGHTS },
    ],
  },
  {
    topicId: 'channels-traffic',
    points: [
      {
        text: 'In a narrow channel keep to the starboard side and pass oncoming boats port to port. If you will already pass well clear, hold your course.',
        source: RULES_OF_THE_ROAD,
      },
      { text: 'Big ships cannot leave the channel, so keep clear of them, and never anchor in a channel.', source: RULES_OF_THE_ROAD },
      {
        text: 'If you must travel along a shipping channel, keep to its outer edge and listen on VHF channels 12 and 16.',
        source: SHIPPING_CHANNELS,
      },
      { text: 'Cross a shipping channel at right angles, behind a large ship.', source: SHIPPING_CHANNELS },
      {
        text: 'A ship first seen on the horizon can reach you in about 15 minutes. It can need up to 2 nm to stop, and its bow can hide a blind spot several hundred metres long.',
        source: SHIPPING_CHANNELS,
      },
      { text: 'In poor visibility slow down or stop, and be ready to act at once.', source: RULES_OF_THE_ROAD },
    ],
  },
  {
    topicId: 'lateral-marks',
    points: [
      {
        text: 'Queensland uses the IALA Buoyage System A: each type of mark has its own mix of colour, shape, topmark and light.',
        source: BUOYAGE,
      },
      { text: 'Lateral marks show the sides of a channel: red port marks and green starboard marks.', source: BUOYAGE },
      {
        text: 'Port marks are red and can shaped, starboard marks green and cone shaped, so the shape still tells you the side when you cannot see the colour.',
        source: BUOYAGE_FACT_SHEET,
      },
      {
        text: 'Many lateral marks are fixed beacons on piles, not buoys. A pile beacon has the same colour and topmark shape as the buoy it stands for and is passed the same way.',
        source: BUOYAGE_FACT_SHEET,
      },
      {
        text: 'Heading upstream, away from the sea, keep red marks on your left and green on your right. Heading out to sea, swap them.',
        source: BUOYAGE,
      },
      {
        text: 'At night port marks show a red light and starboard marks a green light. Any flash rhythm may be used: the colour tells you the side.',
        source: BUOYAGE,
      },
      { text: 'Where a red and a green mark sit close together as a pair, pass between them.', source: BUOYAGE },
      {
        text: 'Where the direction is unclear, the chart shows a direction of buoyage arrow. In the Gold Coast Broadwater the Seaway counts as the sea entrance.',
        source: BUOYAGE,
      },
    ],
  },
  {
    topicId: 'cardinal-marks',
    points: [
      {
        text: 'Cardinal marks are yellow and black and show where the safe water is: pass north of a north mark, east of an east mark, and so on.',
        source: BUOYAGE,
      },
      {
        text: 'Read the two black cones: the black sits where they point. North both up, south both down, east pointing apart, west pointing together.',
        source: BUOYAGE,
      },
      {
        text: 'Their white lights follow a clock face: east flashes 3, south 6 then a long flash, west 9, and north flashes continuously.',
        source: BUOYAGE,
      },
      {
        text: 'Isolated danger mark: water all around, but do not pass close; white light flashing in twos. Safe water mark: navigable water all around; one long white flash every 10 seconds.',
        source: BUOYAGE,
      },
      {
        text: 'Isolated danger marks are black with one or more red bands and two spheres on top. Safe water marks have red and white vertical stripes and one red sphere on top.',
        source: BUOYAGE_FACT_SHEET,
      },
      { text: 'Special marks are yellow with a yellow light. Check the chart for which side to pass.', source: BUOYAGE },
      {
        text: 'Leads are pairs of beacons that put you in the middle of the channel when they line up. Fixed blue lights mark the channel centre under bridges.',
        source: BUOYAGE,
      },
      {
        text: 'In a large channel, open the leads slightly to starboard to keep right, especially at night. Sector lights show coloured arcs that warn of hazards and mark the clear channel.',
        source: BUOYAGE,
      },
    ],
  },
  {
    topicId: 'nav-lights',
    points: [
      {
        text: 'Show navigation lights from sunset to sunrise, underway or at anchor, and by day in poor visibility. A drifting boat is still underway.',
        source: LIGHTS,
      },
      {
        text: 'A power boat under 12 m shows sidelights with a masthead and stern light, or with an all-round white light. Under 7 m with a top speed of 7 knots or less, an all-round white light will do.',
        source: LIGHTS,
      },
      {
        text: 'Sidelights: red to port, green to starboard. Red under a masthead light is a power boat crossing from your starboard: give way. Green: you stand on. Both: head on, red on your right.',
        source: LIGHT_ARCS,
      },
      {
        text: 'Under sail, a boat 7 m to 20 m shows sidelights and a stern light, separately or in one lantern at or near the masthead. With separate lights it may add all-round red over green.',
        source: LIGHTS,
      },
      {
        text: 'At anchor, a boat under 50 m shows one all-round white light where it is best seen. In a busy anchorage, add extra lighting such as deck lights: these are not navigation lights.',
        source: LIGHTS,
      },
      {
        text: 'Extra lights mean special status, such as fishing, towing or not under command: keep clear. Red, white, red all-round lights in a line: restricted in its ability to manoeuvre, such as a dive boat.',
        source: LIGHTS,
      },
      {
        text: 'A vessel towing shows two white masthead lights in a vertical line, or three if its tow is over 200 m. Never pass between a tug and its tow.',
        source: TOWING_LIGHTS,
      },
      {
        text: 'A rowing boat keeps a white torch or lantern ready. Rowing crews training or racing on the Brisbane River at night carry an all-round white flashing light.',
        source: LIGHTS,
      },
    ],
  },
  {
    topicId: 'shapes-sounds',
    points: [
      {
        text: 'One short blast: turning to starboard. Two short: turning to port. Three short: engines going astern.',
        source: SOUND_SIGNALS,
      },
      { text: 'Five or more short blasts: I am unsure of your intentions.', source: SOUND_SIGNALS },
      {
        text: 'To attract attention, use a white hand flare, a light beam directed at the danger, or any light or sound signal that cannot be mistaken for an authorised signal.',
        source: SOUND_SIGNALS,
      },
      {
        text: 'In poor visibility sound at least every 2 minutes: one long blast for a power boat making way, two long when stopped.',
        source: SOUND_SIGNALS,
      },
      { text: 'One long and two short blasts in poor visibility: a sailing, fishing or working vessel.', source: SOUND_SIGNALS },
      {
        text: 'Code flags: A means diver down, O man overboard, V I need help, W I need medical help, U you are running into danger, B dangerous goods.',
        source: CODE_FLAGS,
      },
      {
        text: 'A tow over 200 m long shows a diamond shape. Never pass between a tug and its tow.',
        source: LIGHTS,
      },
      { text: 'By day, a boat at anchor shows one black ball forward, where it is best seen.', source: ANCHORED_VESSELS },
    ],
  },
  {
    topicId: 'boat-handling',
    points: [
      {
        text: 'The builders plate capacity assumes smooth waters and good conditions. In open waters or rough weather, carry about a third fewer people.',
        source: CAPACITY,
      },
      {
        text: 'Overloading cuts freeboard, the height from the water to the gunwale, and swamps boats. Stow heavy gear low and central.',
        source: CAPACITY,
      },
      {
        text: 'Keep passengers seated and off the bow and side decks while moving: most injuries come from people falling overboard from a moving boat.',
        source: PRE_DEPARTURE,
      },
      {
        text: 'A catamaran is stable and turns flat, and a cathedral or tri hull is stable and turns well. Inflatables and RIBs are stable with a soft, wet ride, but prone to punctures and UV damage.',
        source: MANOEUVRING,
      },
      {
        text: 'Going ahead, a boat pivots well forward, so the stern swings wide when you turn. In reverse the pivot moves aft and the bow follows, so reversing into a tight spot is often easier.',
        source: MANOEUVRING,
      },
      {
        text: 'Boats answer helm and throttle only after a lag, so act early. A right-handed propeller walks the stern to port in reverse: start a three point turn to starboard and come alongside port side to.',
        source: MANOEUVRING,
      },
      {
        text: 'Alongside, use a bow line and a stern line, adding bow and stern springs on a bigger boat. Leave slack for the tide on a fixed berth, and leave stern first or reverse away.',
        source: BERTHING,
      },
      {
        text: 'Pick up a mooring slowly, into the stronger of wind or tide as a brake, and do not overrun it: its line can foul the propeller. Tie to a fixed point with a bowline, the RMDL practical knot.',
        source: BERTHING,
      },
    ],
  },
  {
    topicId: 'anchoring',
    points: [
      {
        text: 'A Danforth suits most small boats in sand and mud. A reef anchor, whose prongs straighten to pull free, suits coral and rock. In coral areas, anchor on sand, and on coral only in an emergency.',
        source: ANCHORING,
      },
      {
        text: 'Put 2 to 3 m of chain between anchor and rope, and use nylon rope, never floating polypropylene. Mark the rode at intervals so you know how much is out, and secure its bitter end to the boat.',
        source: ANCHORING,
      },
      {
        text: 'Scope is line paid out compared with depth: 5 to 1 normally, up to 8 to 1 in bad weather. In 10 m of water that is about 50 m of line.',
        source: ANCHORING,
      },
      {
        text: 'Motor slowly into the wind or tide, lower the anchor (never throw it) as the boat drifts back, then reverse gently to dig it in.',
        source: ANCHORING,
      },
      {
        text: 'Anchor from the bow, never the stern: a stern anchor pulls the low stern down and waves can flood it. Never drive over a fouled anchor to wrench it free, as the boat can overturn: cut it away.',
        source: ANCHORING,
      },
      {
        text: 'Do not anchor in channels, near beacons, near cable crossing signs or on historic wrecks.',
        source: ANCHORING,
      },
      {
        text: 'Never anchor within 200 m of a submarine cable crossing. If your anchor snags near a cable sign, cut the line rather than haul it up.',
        source: BUOYAGE,
      },
      {
        text: 'In heavy weather, a sea anchor or drogue streamed from the bow holds a disabled boat bow into the waves. Without power it drifts beam on and can capsize.',
        source: ANCHORING,
      },
    ],
  },
  {
    topicId: 'navigation',
    points: [
      {
        text: 'One knot is one nautical mile an hour, and a nautical mile is one minute of latitude, about 1852 m, so speed and time give you distance run.',
        source: NAVIGATING,
      },
      {
        text: 'A magnetic compass points to magnetic north. Apply the variation from the chart\'s compass rose: in Queensland about 5 to 12 degrees east.',
        source: NAVIGATING,
      },
      {
        text: 'GPS can fail, and its datum may not match the chart\'s. Carry a chart and compass too, and check GPS positions against them.',
        source: NAVIGATING,
      },
      { text: 'Rain can cut visibility below 500 m, and without a compass it is easy to get lost.', source: NAVIGATING },
      {
        text: 'At night slow down, use a spotlight sparingly and never into another skipper\'s eyes, and dim screens to keep your night vision.',
        source: NAVIGATING,
      },
      {
        text: 'At night depth perception and distance judgement degrade, unlit buoys are hard to spot and city lights confuse. Keep passengers seated and everyone in a lifejacket.',
        source: NAVIGATING,
      },
    ],
  },
  {
    topicId: 'weather',
    points: [
      {
        text: 'Bureau of Meteorology coastal waters forecasts cover waters within 60 nm of the coast. Warnings go out for strong winds and above and are renewed every 6 hours.',
        source: WEATHER,
      },
      {
        text: 'Gusts can be up to 40 percent stronger than the forecast average, and some waves twice the average height. A forecast\'s synopsis gives the highs, lows and fronts due over the next 36 hours.',
        source: WEATHER,
      },
      {
        text: 'In the southern hemisphere wind flows anticlockwise out of a high and clockwise into a low. Closely spaced isobars mean strong wind, and systems usually move east across Australia.',
        source: WEATHER,
      },
      {
        text: 'A cold front brings a short burst of violent weather, then stronger west or south west winds, so avoid overnight anchorages exposed to the west or south west.',
        source: WEATHER,
      },
      {
        text: 'Morning land breezes usually mean calmer seas. Afternoon sea breezes build and can feed late storms.',
        source: WEATHER,
      },
      {
        text: 'Seas roughly double over 12 hours of steady wind. If you see whitecaps offshore, stay in sheltered water, and if the wind will rise, plan to stay upwind of your home shelter.',
        source: WEATHER,
      },
      {
        text: 'Beaufort force 4, a moderate breeze, is 10 to 16 knots with waves of 1 to 1.5 m. Force 6, a strong breeze, is 22 to 27 knots with rough seas of 3 to 4 m. Force 8, a gale, is 34 to 40 knots.',
        source: WEATHER,
      },
      {
        text: 'Swell is from distant weather, period over 8 seconds, and breaks hard in shallows. Low 0 to 2 m, moderate 2 to 4 m, heavy over 4 m; short under 100 m, long over 200 m. Growing swell warns of a storm.',
        source: WEATHER,
      },
    ],
  },
  {
    topicId: 'tides-bars',
    points: [
      {
        text: 'Most of the Queensland coast gets two high and two low tides a day, each almost an hour later than the day before. The range is about 6 m around Mackay.',
        source: TIDES,
      },
      {
        text: 'Spring tides (the biggest range) come at full and new moon, neap tides (the smallest) at the first and third quarter.',
        source: TIDES,
      },
      {
        text: 'Chart depths are measured from chart datum, usually the lowest astronomical tide. Actual depth is the charted depth plus the tide height.',
        source: TIDES,
      },
      {
        text: 'Low pressure raises the sea above the predicted tide and high pressure lowers it. Strong, lasting wind pushes water the way it blows.',
        source: TIDES,
      },
      {
        text: 'Charted overhead clearances are measured above highest astronomical tide (HAT), and they shrink during king tides and floods.',
        source: TIDES,
      },
      {
        text: 'A bar is safest about an hour before high tide, on the flood. Peak ebb is the worst time to cross.',
        source: BAR_CROSSINGS,
      },
      {
        text: 'Radio a volunteer marine rescue group before crossing, and report in again once clear.',
        source: BAR_CROSSINGS,
      },
      {
        text: 'Coming in, a planing boat rides the back of a wave at its speed, never down the face. A displacement boat comes in very slowly to avoid broaching, or stands off in deep water.',
        source: BAR_CROSSINGS,
      },
    ],
  },
  {
    topicId: 'planning',
    points: [
      {
        text: 'Make a trip plan every time: where you are going, when you will be back, who is aboard, and the boat\'s details. Leave it with someone reliable, who calls 000 for police if you are overdue.',
        source: PRE_DEPARTURE,
      },
      {
        text: 'Before every trip: test the radio by logging on with volunteer marine rescue (and log off when back), carry charts showing ports of refuge, rig the anchor, and check oil, coolant and self-drainers.',
        source: PRE_DEPARTURE,
      },
      {
        text: 'Carry fuel for the trip plus at least a third in reserve, for the worst conditions you expect. Use fresh fuel, as old two stroke premix sludges. Refill portable tanks ashore, never in the boat.',
        source: PRE_DEPARTURE,
      },
      {
        text: 'The main causes of breakdown are fuel problems, mechanical failure and flat batteries. Never use a car battery in a boat.',
        source: PRE_DEPARTURE,
      },
      {
        text: 'Service the engine at least yearly or every 100 hours, flush it with fresh water after salt water use, and replace anodes worn below 60 percent of their size.',
        source: PRE_DEPARTURE,
      },
      {
        text: 'Carry spare shear pins, a spare propeller and a spanner. Check the propeller shaft for fishing line when you change the gearbox oil: it is a common cause of leaking seals.',
        source: PRE_DEPARTURE,
      },
      {
        text: 'Dress for sun, wind and cold in clothes you can swim in. Before moving off, check no rope trails near the propeller. Forgot the bung? Drive fast enough for the water to drain out, then fit it.',
        source: PRE_DEPARTURE,
      },
      {
        text: 'Retrieving reverses launching: winch the boat on, stop the engine before raising it, drive clear of the ramp to clean up, then pull the bung to drain the bilge.',
        source: LAUNCHING_AND_RETRIEVING,
      },
    ],
  },
  {
    topicId: 'emergencies',
    points: [
      {
        text: 'Overloading, poor weight distribution and unexpected waves cause capsizes, so meet waves bow first. Reboard any boat over the stern, where it is lowest and most stable.',
        source: EMERGENCIES,
      },
      {
        text: 'Stay with a capsized or swamped boat: it is far easier to spot than a swimmer, and the shore is further than it looks.',
        source: STAYING_WITH_THE_BOAT,
      },
      {
        text: 'Person overboard: keep watching them, turn the bow toward the side they fell (swinging the propeller away), stop, and throw flotation. Never jump in after them: that doubles the people at risk.',
        source: EMERGENCIES,
      },
      {
        text: 'Cold water drains body heat up to 25 times faster than air: huddle together or hold the HELP position, and avoid swimming. Rewarm gently: never rub limbs, give alcohol, or use a hot bath or a fire.',
        source: EMERGENCIES,
      },
      {
        text: 'Fire afloat: turn so the wind carries flames away, shut off fuel and gas, aim at the base, and watch for reflash. Approach a burning boat from windward, and never abandon one to leeward.',
        source: EMERGENCIES,
      },
      {
        text: 'DRSABCD: Danger, Response, Send for help, Airway, Breathing, CPR, Defibrillation. CPR is 30 compressions then 2 breaths, pressing the centre of the chest down one third of its depth.',
        source: FIRST_AID,
      },
      {
        text: 'Box jellyfish or irukandji sting: flood it with vinegar and get urgent help. Blue-ringed octopus or cone shell: firm pressure bandage over the whole limb, and be ready to give CPR.',
        source: EMERGENCIES,
      },
      {
        text: 'Prevent seasickness: take medication before the trip, avoid alcohol and rich food, and stay in fresh air watching the horizon. Many tablets cause drowsiness.',
        source: EMERGENCIES,
      },
    ],
  },
  {
    topicId: 'distress',
    points: [
      {
        text: 'Mayday is for grave and imminent danger, such as sinking or fire, and has absolute priority. Send it on VHF channel 16, 27.88 MHz, or HF 4125, 6215 or 8291 kHz.',
        source: RADIO,
      },
      {
        text: 'Pan pan is the urgency call when distress is not justified, such as a disabled boat drifting toward a lee shore or a seriously ill crew member.',
        source: RADIO,
      },
      {
        text: 'For a pan pan call, say "pan pan" three times, "hello all stations" three times and your boat name and call sign three times, then give your position and the help you need.',
        source: RADIO,
      },
      {
        text: 'Securite is the safety call for important navigation or weather warnings, usually from coast stations. The first call may use a distress frequency, but the message moves to a working frequency.',
        source: RADIO,
      },
      {
        text: 'VHF channel 16 is the emergency and calling channel, and channel 67 carries weather in many areas. VHF operators need a marine radio operator\'s certificate.',
        source: RADIO,
      },
      {
        text: 'Most volunteer rescue groups listen on 27 MHz channel 88. HF weather broadcasts are on 8176 kHz, and the Cairns and Gladstone coast stations cover coastal waters to at least 200 nm out.',
        source: RADIO,
      },
      {
        text: 'A mobile phone is a backup only: nearby boats cannot hear your call and rescuers cannot direction-find it. For long range calls, a satellite phone is the preferred option, despite the cost.',
        source: RADIO,
      },
      {
        text: 'Distress signals: mayday, red flares, orange smoke, EPIRB, V sheet, dye marker by day, SOS, code flags NC, continuous fog signal, and slowly raising and lowering outstretched arms. Misuse is illegal.',
        source: DISTRESS_SIGNALS,
      },
    ],
  },
  {
    topicId: 'incidents',
    points: [
      {
        text: 'The general safety obligation: the owner and the master (the operator) must make sure the boat is safe, properly equipped and crewed, and operated safely.',
        source: GENERAL_SAFETY,
      },
      {
        text: 'A seaworthy boat suits the activity and area, has a sound hull and enough freeboard, carries the required safety gear, is run within the crew\'s limits and shows correct navigation lights at night.',
        source: SEAWORTHINESS,
      },
      {
        text: 'Breaches include overloading a boat until it swamps, not showing passengers where the lifejackets are and how to put them on, and getting lost because you cannot read a chart or use a compass.',
        source: GENERAL_SAFETY,
      },
      {
        text: 'Report a marine incident to a shipping inspector within 48 hours, in writing on the approved form. One that injures someone is always reported, even if the boat is undamaged.',
        source: INCIDENTS,
      },
      {
        text: 'Marine incidents include collisions, strandings, losing someone from a boat, serious injury or death, and losing or abandoning a boat.',
        source: INCIDENTS,
      },
      { text: 'The owner reports losing or abandoning a boat. The master reports everything else.', source: INCIDENTS },
      {
        text: 'After a collision, stay at the scene, help anyone injured where you safely can, and give the owner\'s details to the other operator.',
        source: INCIDENTS,
      },
      {
        text: 'Every boater must help people in distress unless it is unsafe, unreasonable or not needed.',
        source: INCIDENTS,
      },
    ],
  },
  {
    topicId: 'environment',
    points: [
      {
        text: 'Nothing goes overboard: take rubbish ashore, never let plastics into the water, and report any pollution to the local Regional Harbour Master.',
        source: POLLUTION,
      },
      {
        text: 'Never pump oily bilge water overboard; soak it up with absorbent pads. Leave about 2 percent space in fuel tanks.',
        source: POLLUTION,
      },
      {
        text: 'No sewage, treated or not, in boat harbours, canals and marinas. Treated sewage: grade C not within 926 m of a person in the water, aquaculture or a reef; grade B not within 700 m.',
        source: POLLUTION,
      },
      {
        text: 'Untreated sewage: none in smooth waters. In open waters, none within 1 nm of aquaculture; with 7 to 15 aboard, none within 1 nm of a reef, island or the mainland; with 16 or more, none at all.',
        source: POLLUTION,
      },
      {
        text: 'Whales and dolphins: stay at least 100 m away, and within 300 m hold a steady speed of 5 knots or less.',
        source: WILDLIFE_AND_WRECKS,
      },
      {
        text: 'Go slow and keep a lookout in turtle and dugong areas, and keep off shallow seagrass.',
        source: WILDLIFE_AND_WRECKS,
      },
      {
        text: 'A ship that sank more than 75 years ago is a protected historic wreck: do not anchor on it, disturb it or take anything.',
        source: WILDLIFE_AND_WRECKS,
      },
      { text: 'Engine noise is capped at 85 dB(A) measured at 30 m, PWC included.', source: WILDLIFE_AND_WRECKS },
    ],
  },
  {
    topicId: 'pwc',
    points: [
      {
        text: 'A PWC keeps to 6 knots within 60 m of people in the water, anchored or moored boats, ramps, jetties, pontoons, the shore and bathing reserves: double the 30 m for boats.',
        source: PWC_WORKBOOK,
      },
      {
        text: 'The 60 m shore rule does not apply to a PWC engaged in waterskiing or towing, or to one passing through a waterway under 120 m wide close to a straight line near the centre or marked channel.',
        source: PWC_WORKBOOK,
      },
      {
        text: 'Above 10 knots, a PWC stays at least 30 m from other moving vessels. Keep at least about 600 mm of water under it, or it sucks up sand and damages the impeller.',
        source: PWC_WORKBOOK,
      },
      {
        text: 'Steering needs power: off the throttle a PWC carries straight on, so keep the power on to turn. No neutral, no brake: it moves off as soon as it starts and runs up to 80 m from full speed.',
        source: PWC_WORKBOOK,
      },
      {
        text: 'Freestyling and wave jumping in coastal waters must be more than 200 m from shore where houses stand near the shoreline. Ride in through surf behind a wave: on its face a PWC can broach.',
        source: PWC_WORKBOOK,
      },
      {
        text: 'A self-circling PWC comes back toward you after a fall, so wait for it rather than swimming after it. Passengers hold the lifejacket straps of the person in front, never the rear handle.',
        source: PWC_WORKBOOK,
      },
      {
        text: 'A learner PWC driver may carry no passenger but the supervising licence holder, who wears the kill switch lanyard while the learner drives.',
        source: PWC_LICENSING,
      },
      {
        text: 'Before launching, check the hull for leaks, secure the bungs, test steering and throttle, check battery, fuel, oil and electrics, clear the intake grate, and lock down seats and compartments.',
        source: PWC_PRE_DEPARTURE,
      },
    ],
  },
  {
    topicId: 'towing',
    points: [
      {
        text: 'Waterskiing covers anyone towed on skis, bare feet, boards, inflatable toys or a parasail. The owner or master checks the water has the depth, room to turn and no hazards.',
        source: TOWING,
      },
      {
        text: 'A capable observer aged 13 or older watches the skier at all times, so the licensed driver can keep a lookout ahead.',
        source: TOWING,
      },
      {
        text: 'Agree hand signals before the tow, and the observer relays them to the driver. Get under way only once the ski tips show above the water.',
        source: TOWING,
      },
      {
        text: 'While towing, keep at least 30 m from people in the water, anchored or moored boats, ramps, jetties and pontoons.',
        source: TOWING,
      },
      { text: 'In rivers and creeks, ski traffic runs anticlockwise unless signs say otherwise.', source: TOWING },
      {
        text: 'A towed person wears at least a level 50 lifejacket. A level 50S or a buoyancy wetsuit is enough only in smooth waters.',
        source: TOWING,
      },
      {
        text: 'A fallen skier who is unhurt clasps their hands above their head. Pick skiers up with the engine stopped and bring them aboard over the stern.',
        source: TOWING,
      },
      {
        text: 'A PWC may tow only if it seats at least two, so the observer can ride along.',
        source: PWC_TOWING,
      },
    ],
  },
  {
    topicId: 'local-moreton-bay-brisbane',
    points: [
      {
        text: 'Moreton Bay south of a line from Cleveland Point to Amity Point is smooth, as is Pumicestone Passage. North of it the bay is partially smooth, but smooth within 0.5 nm of land, islands included.',
        source: SMOOTH_WATERS_SCHEDULE,
      },
      {
        text: 'Leave the bay through the middle of its northern entrance and you need an EPIRB at once. South Passage is beyond partially smooth waters, so a boat there needs level 100 or higher lifejackets.',
        source: BRISBANE_NORTH_MAP,
      },
      {
        text: 'The South Passage and Jumpinpin bars are designated coastal bars: crossing one, everyone aged 1 or more on an open boat must wear a lifejacket.',
        source: COASTAL_BARS,
      },
      {
        text: 'All vessels keep to 6 knots in creeks off the Brisbane River except the Bremer River, on the Logan above Waterford, up Tingalpa Creek from Molle Road, in Manly Harbour and at the Tangalooma Wrecks.',
        source: SPEED_LIMIT_SCHEDULE,
      },
      {
        text: 'Only vessels 8 m and over are bound by 15 knots between the Story Bridge and the William Jolly Bridge, and by 6 knots on the Pine and Caboolture rivers and Bald Hills Creek.',
        source: SPEED_LIMIT_SCHEDULE,
      },
      {
        text: 'The Brisbane River\'s 13 knots below Luggage Point and 8 knots above it bind only ships drawing 3.0 m or more. Lake Somerset has no limit, not even 40 knots, except 6 knots for all across its north.',
        source: SPEED_LIMIT_SCHEDULE,
      },
      {
        text: 'Marine Park go slow areas ban planing, towing and circling, and a PWC may only take the most direct route. In four southern ones, such as Krummel Passage, vessels over 8 m also keep to 10 knots.',
        source: MORETON_BAY_ZONING_PLAN,
      },
      {
        text: 'The Lake Wivenhoe marine zone: no PWC, no towing, no boating from sunset to sunrise, 6 knots, only electric, 4-stroke or direct-injection 2-stroke engines, and no entry near the dam wall.',
        source: LAKE_WIVENHOE,
      },
    ],
  },
  {
    topicId: 'local-gold-coast',
    points: [
      {
        text: 'The Broadwater is smooth up to a line between the Seaway breakwaters\' outer ends. Seaward, even near the beach, is beyond partially smooth: level 100 or higher lifejackets, flares and a V sheet.',
        source: SMOOTH_WATERS_SCHEDULE,
      },
      {
        text: 'The Gold Coast Seaway, Currumbin and Tallebudgera bars are designated coastal bars: crossing one, everyone aged 1 or more on an open boat must wear a lifejacket.',
        source: COASTAL_BARS,
      },
      {
        text: 'No craft may freestyle, surf or wave jump in the Gold Coast waters a regulation lists, such as all canals, or within 30 m of a craft or 60 m of a person in the water.',
        source: GOLD_COAST_FREESTYLING,
      },
      {
        text: 'Towing, tubes included: never on the Coomera River south arm; on Tallebudgera Creek, closed to PWC, only 7 am to 7 pm on one stretch; on the Nerang, Capri to Bundall Road bridges, only 8 am to 4 pm.',
        source: GOLD_COAST_WATERSKIING,
      },
      {
        text: 'Powered boats and PWC may not enter, anchor or be left in the Marine Stadium at The Spit, even with the engine off, while the GCWA notice is in force.',
        source: MARINE_STADIUM,
      },
      {
        text: 'All vessels keep to 6 knots on named lakes such as Burleigh Waters, in canals, boat harbours and marinas, and between Labrador and Wave Break Island on 26 January and the Australia Day long weekend.',
        source: SPEED_LIMIT_SCHEDULE,
      },
      {
        text: 'Some 6 knot limits bind only longer vessels: 8 m and over on the Nerang River upstream of the Gold Coast Highway Bridge and, from 8 am to midday, off Crab Island; 6.5 m and over near Coomera Island.',
        source: SPEED_LIMIT_SCHEDULE,
      },
      {
        text: 'A 12 month trial from September 2026 makes Paradise Point Channel, north of the Sovereign Islands bridge, 6 knots for all vessels and PWC.',
        source: PARADISE_POINT_TRIAL,
      },
    ],
  },
  {
    topicId: 'local-sunshine-coast',
    points: [
      {
        text: 'The Noosa River marine zone, its lakes included, bans PWC, hovercraft and airboats, and any freestyling, surfing or wave jumping, at all hours.',
        source: NOOSA_RIVER_ZONE,
      },
      {
        text: 'A PWC may still pass through the lower Noosa River to or from the sea by the most direct route, near the middle or in a marked channel. Two Tewantin areas allow waterskiing only from 8 am to 5 pm.',
        source: NOOSA_RIVER_ZONE,
      },
      {
        text: 'No craft may freestyle, surf or wave jump in listed waters, such as the Mooloolah River or within 100 m of Bribie Island south of Wrights Creek, or within 30 m of a craft or 60 m of a person in water.',
        source: SUNSHINE_COAST_FREESTYLING,
      },
      {
        text: 'Towing anyone, tubes included, is banned on Currimundi Lake, within 50 m either side of the Bribie Island Bridge and on the Maroochy River\'s 20 knot reach above the David Low Bridge.',
        source: RESTRICTED_WATER_SKI_AREAS,
      },
      {
        text: 'Most of the Mooloolah River and Eudlo Creek are closed to towing: on the Mooloolah\'s open reach only a boat 4.3 m or shorter may tow one person; on Eudlo Creek\'s, a boat up to 6.4 m on a single line.',
        source: RESTRICTED_WATER_SKI_AREAS,
      },
      {
        text: '6 knots over summer (1 December to 31 January) and Easter: the Noosa River mouth to Noosaville, creeks included, except Lake Weyba. Otherwise 20 knots below Sheep Island, outside its 6 knot areas.',
        source: SPEED_LIMIT_SCHEDULE,
      },
      {
        text: '6 knots: Currimundi Lake, the Mooloolah River below McKenzies Bridge and a 100 m strip of Pumicestone Passage along Caloundra. 20 knots for all: a Maroochy River reach above the David Low Bridge.',
        source: SPEED_LIMIT_SCHEDULE,
      },
      {
        text: 'The Noosa, Maroochy, Mooloolah and Caloundra bars are designated coastal bars: crossing one, everyone aged 1 or more on an open boat must wear a lifejacket.',
        source: COASTAL_BARS,
      },
    ],
  },
];

/** The first lesson on the path not yet studied, or null once every lesson is. */
export function nextLesson(path: readonly Lesson[], studied: readonly string[]): Lesson | null {
  return path.find((lesson) => !studied.includes(lesson.topicId)) ?? null;
}
