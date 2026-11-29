/**
 * Practical day content: a read-only reference for the on-water parts of
 * the RMDL and PWCL courses (open question 2). There are no practical
 * questions or scoring, ever; this is plain data the app lists as is.
 *
 * Every item paraphrases a fact recorded in docs/knowledge-base.md or
 * docs/rule-corrections.md (decision D6: no source prose), and carries
 * the source reference those files give for it. Add nothing from memory.
 */

export interface PracticalItem {
  text: string;
  /** The source reference as the knowledge base or rule corrections give it. */
  source: string;
}

export interface PracticalGroup {
  title: string;
  items: readonly PracticalItem[];
}

export interface PracticalSection {
  id: 'rmdl' | 'pwc';
  title: string;
  groups: readonly PracticalGroup[];
}

const ASSESSMENT_FACTS = 'Assessment facts (as run in 2026)';
const RMDL_STANDARD = 'RMDL Standard';
const PRE_DEPARTURE = 'Workbook s2.1 to s2.5; Pre-Departure Factsheet';
const LAUNCHING = 'Workbook s3.2';
const STEERING_EFFECTS = 'Workbook s3.1';
const BERTHING = 'Workbook s3.3 and s3.4; RMDL Standard Unit 5';
const RMDL_UNIT_5 = 'RMDL Standard Unit 5';
const PWCL_STANDARD = 'PWCL Standard';
const PWCL_UNITS = 'PWCL Standard Units 1 to 3';
const PWC_PRE_DEPARTURE = 'PWCL Standard Units 1 to 3; Workbook s7.3';
const PWC_WORKBOOK = 'Workbook s7.0';

const RMDL: PracticalSection = {
  id: 'rmdl',
  title: 'RMDL practical',
  groups: [
    {
      title: 'Course and assessment',
      items: [
        {
          text: 'The course has five units: trip planning, navigation, weather and tides, emergencies, and manoeuvring.',
          source: RMDL_STANDARD,
        },
        {
          text: 'Assessment is the written Common Assessment Tool plus an on-water practical.',
          source: RMDL_STANDARD,
        },
        { text: 'You must pass the theory before you sit the practical.', source: ASSESSMENT_FACTS },
        {
          text: 'A pass earns a statement of competency, which expires after 6 months. The minimum age is 16.',
          source: ASSESSMENT_FACTS,
        },
      ],
    },
    {
      title: 'Boat and equipment checks',
      items: [
        { text: 'Sniff for petrol or LPG before touching any switch, and sort out any smell first.', source: PRE_DEPARTURE },
        {
          text: 'Look in the bilge: too much water means a fault to find, and oily water gets absorbed, never pumped overboard.',
          source: PRE_DEPARTURE,
        },
        {
          text: 'Check engine oil and coolant, tight battery terminals and charged batteries (never car batteries), and that the engine runs properly.',
          source: PRE_DEPARTURE,
        },
        {
          text: 'Confirm the fire extinguisher is serviced and the lights and electrics work, even for a daytime trip.',
          source: PRE_DEPARTURE,
        },
        {
          text: 'Clear self-drainers, check ropes and steering cables, and have the anchor rigged and ready.',
          source: PRE_DEPARTURE,
        },
        {
          text: 'Carry a lifejacket for every person, with children fitted properly, and test the radio, ideally by logging on.',
          source: PRE_DEPARTURE,
        },
        {
          text: 'Bring current charts showing ports of refuge, a complete first aid kit, tools and spares, and keep a sharp knife within reach.',
          source: PRE_DEPARTURE,
        },
        {
          text: 'Stow the gear, do not overload, and brief everyone on where the safety gear is and how the boat and radio work.',
          source: PRE_DEPARTURE,
        },
        { text: 'Put the bung in.', source: PRE_DEPARTURE },
        {
          text: 'Moving off: go slowly, with nobody on the bow or side decks or with legs over the side, weight kept central, and no ropes trailing near the propeller.',
          source: PRE_DEPARTURE,
        },
      ],
    },
    {
      title: 'Launching and retrieving',
      items: [
        { text: 'Get the boat ready (bung, gear, battery, fuel) away from the ramp.', source: LAUNCHING },
        {
          text: 'Take off the tie-downs and trailer lights before reversing down, and attach bow and stern lines.',
          source: LAUNCHING,
        },
        { text: 'Keep the wheels of the tow vehicle out of the water.', source: LAUNCHING },
        {
          text: 'Attach a bow line before letting the winch go, then move clear of the ramp to load passengers.',
          source: LAUNCHING,
        },
        { text: 'Keep to 6 knots within 30 m of a boat ramp.', source: LAUNCHING },
        {
          text: 'Retrieving runs in reverse: winch on, engine off before you raise it, drive clear to tidy up, then pull the bung to drain the bilge.',
          source: LAUNCHING,
        },
      ],
    },
    {
      title: 'Berthing and mooring',
      items: [
        {
          text: 'A small boat sits alongside on a bow line and a stern line; on a fixed berth, leave slack for the tide.',
          source: BERTHING,
        },
        {
          text: 'Leaving a berth: swing the stern out first or back away, which is easy with an outboard.',
          source: BERTHING,
        },
        {
          text: 'Coming alongside: approach at a shallow angle, then get a stern line on and motor gently ahead, or use a bow spring.',
          source: BERTHING,
        },
        {
          text: 'With a right-handed propeller, port side to is the easier side, because going astern walks the stern in toward the berth.',
          source: STEERING_EFFECTS,
        },
        {
          text: 'Picking up a mooring: read the wind and tide from moored boats and the buoy, and approach from downwind or down-tide, using the stronger one as a brake.',
          source: BERTHING,
        },
        {
          text: 'Come up to the buoy slowly without running over it, since mooring lines foul propellers, and make fast to a bow cleat.',
          source: BERTHING,
        },
        {
          text: 'With a right-handed propeller, keep the buoy a little on the starboard bow, because the bow swings to starboard when you go astern to stop.',
          source: STEERING_EFFECTS,
        },
        { text: 'Tie the boat to a fixed point with a bowline: the practical requires this knot.', source: RMDL_UNIT_5 },
      ],
    },
    {
      title: 'Three point turn and close quarters',
      items: [
        {
          text: 'With a right-handed propeller, make the first leg to starboard so going astern swings the stern the helpful way.',
          source: STEERING_EFFECTS,
        },
        {
          text: 'Going ahead the boat pivots well forward and the stern swings wide; going astern the pivot moves aft and the bow follows.',
          source: STEERING_EFFECTS,
        },
        { text: 'Helm and throttle take effect after a lag, so allow for it in close quarters.', source: STEERING_EFFECTS },
      ],
    },
  ],
};

const PWC: PracticalSection = {
  id: 'pwc',
  title: 'PWCL practical',
  groups: [
    {
      title: 'Course and assessment',
      items: [
        {
          text: 'The course adds three units: equipment and preparation, legislative requirements, and PWC manoeuvring.',
          source: PWCL_STANDARD,
        },
        { text: 'It has its own written assessment and its own practical.', source: PWCL_STANDARD },
        { text: 'You must pass the theory before you sit the practical.', source: ASSESSMENT_FACTS },
        { text: 'A PWCL is only issued to someone who holds an RMDL.', source: ASSESSMENT_FACTS },
      ],
    },
    {
      title: 'Pre-departure checks',
      items: [
        { text: 'Check the hull for cracks and leaks, and make sure the bungs are secure.', source: PWC_PRE_DEPARTURE },
        { text: 'Test the steering and throttle.', source: PWC_PRE_DEPARTURE },
        { text: 'Check battery, fuel, oil, spark plugs and electrics.', source: PWC_PRE_DEPARTURE },
        { text: 'Make sure the intake grate is clear.', source: PWC_PRE_DEPARTURE },
        { text: 'Lock down the compartments and seats, and refuel on land where you can.', source: PWC_PRE_DEPARTURE },
        { text: 'Test the kill switch lanyard before every trip.', source: PWC_WORKBOOK },
      ],
    },
    {
      title: 'Assessment points',
      items: [
        { text: 'Judge distances of 30 m and 60 m.', source: PWCL_UNITS },
        { text: 'Judge speeds of 6 knots and 10 knots.', source: PWCL_UNITS },
        { text: 'Ride a figure eight.', source: PWCL_UNITS },
        { text: 'Come alongside both a floating object and a fixed one.', source: PWCL_UNITS },
        { text: 'Show you know how to right a capsized PWC.', source: PWCL_UNITS },
        {
          text: 'Explain why the higher speed of a PWC leaves less time to judge a risk of collision.',
          source: PWCL_UNITS,
        },
      ],
    },
    {
      title: 'Distances and speeds',
      items: [
        { text: '60 m is 10 m more than the length of an Olympic swimming pool.', source: PWC_WORKBOOK },
        {
          text: '6 knots within 60 m of people in the water, anchored or moored boats, ramps, jetties, pontoons, the shore and bathing reserve boundaries.',
          source: PWC_WORKBOOK,
        },
        { text: 'Above 10 knots, stay at least 30 m from other moving vessels.', source: PWC_WORKBOOK },
        { text: 'Hold 6 knots or less until 60 m from shore when launching, and again when beaching.', source: PWC_WORKBOOK },
      ],
    },
    {
      title: 'Handling and righting',
      items: [
        {
          text: 'Steering needs power: off the throttle most PWC carry straight on, so to avoid something keep the power on and turn.',
          source: PWC_WORKBOOK,
        },
        { text: 'There is no neutral: the craft moves off as soon as the engine starts.', source: PWC_WORKBOOK },
        { text: 'Use reverse only at slow idle, never as a brake.', source: PWC_WORKBOOK },
        {
          text: 'To right it, stop the engine by pulling the lanyard, then roll it the way the hull decal or manual shows (usually left to right); the wrong way can damage the engine.',
          source: PWC_WORKBOOK,
        },
        {
          text: 'Keep your hands out of the intake grille, watch for waves, and climb back on over the back deck, not the side.',
          source: PWC_WORKBOOK,
        },
        { text: 'After righting, head in and check for water damage.', source: PWC_WORKBOOK },
        {
          text: 'If a self-circling PWC throws you off, wait for it to come back rather than swimming after it.',
          source: PWC_WORKBOOK,
        },
      ],
    },
  ],
};

export const PRACTICAL_DAY: readonly PracticalSection[] = [RMDL, PWC];
