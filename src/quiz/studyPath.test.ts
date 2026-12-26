import { describe, expect, it } from 'vitest';
import { statesIndexedAmount } from './indexedAmount.ts';
import { isRecordedSource } from './recordedSources.ts';
import { nextLesson, STUDY_PATH } from './studyPath.ts';
import { LOCAL_WATERS_AREA, topics } from './topics.ts';

const allPoints = STUDY_PATH.flatMap((lesson) => lesson.points);
const lessonIndex = (topicId: string): number => STUDY_PATH.findIndex((lesson) => lesson.topicId === topicId);

describe('study path content', () => {
  it('has exactly one lesson for every topic and none for unknown topics', () => {
    const lessonTopics = STUDY_PATH.map((lesson) => lesson.topicId);
    expect(new Set(lessonTopics).size).toBe(lessonTopics.length);
    expect([...lessonTopics].sort()).toEqual(topics.map((topic) => topic.id).sort());
  });

  it('keeps every lesson short: three to eight key points', () => {
    for (const lesson of STUDY_PATH) {
      expect(lesson.points.length, lesson.topicId).toBeGreaterThanOrEqual(3);
      expect(lesson.points.length, lesson.topicId).toBeLessThanOrEqual(8);
    }
  });

  it('keeps every key point bite-sized, with text and a source', () => {
    for (const point of allPoints) {
      expect(point.text.trim(), JSON.stringify(point)).not.toBe('');
      expect(point.text.length, point.text).toBeLessThanOrEqual(200);
      expect(point.source.trim(), point.text).not.toBe('');
    }
  });

  it('cites only source references the knowledge base or rule corrections record', () => {
    // The check itself: a listed section passes; an unlisted one fails, as
    // does s1.1, which only appears as the start of s1.10 and s1.11.
    expect(isRecordedSource('Workbook s4.9')).toBe(true);
    expect(isRecordedSource('Workbook s7.4')).toBe(false);
    expect(isRecordedSource('Workbook s1.1')).toBe(false);
    for (const source of new Set(allPoints.map((point) => point.source))) {
      expect(isRecordedSource(source), source).toBe(true);
    }
  });

  it('teaches water limits before the equipment they decide', () => {
    expect(lessonIndex('water-limits')).toBeLessThan(lessonIndex('equipment-scales'));
    expect(lessonIndex('water-limits')).toBeLessThan(lessonIndex('lifejacket-types'));
  });

  it('teaches the rules of the road before marks and lights', () => {
    const lessonIndexesIn = (...areas: string[]): number[] =>
      topics.filter((topic) => areas.includes(topic.area)).map((topic) => lessonIndex(topic.id));
    const giveWay = lessonIndexesIn('Give way');
    const marksAndLights = lessonIndexesIn('Marks and buoys', 'Lights, shapes and sounds');
    expect(giveWay.length).toBeGreaterThan(0);
    expect(marksAndLights.length).toBeGreaterThan(0);
    expect(Math.max(...giveWay)).toBeLessThan(Math.min(...marksAndLights));
  });

  it('puts the Local waters lessons after every statewide lesson', () => {
    const localTopicIds = new Set(topics.filter((topic) => topic.area === LOCAL_WATERS_AREA).map((topic) => topic.id));
    const firstLocal = STUDY_PATH.findIndex((lesson) => localTopicIds.has(lesson.topicId));
    expect(firstLocal).toBe(STUDY_PATH.length - localTopicIds.size);
  });

  it('never states an indexed amount (see the authoring guide)', () => {
    for (const point of allPoints) expect(statesIndexedAmount(point.text), point.text).toBe(false);
  });

  it('uses no em dash or en dash', () => {
    for (const point of allPoints) {
      expect(point.text, point.text).not.toMatch(/[\u2013\u2014]/);
      expect(point.source, point.source).not.toMatch(/[\u2013\u2014]/);
    }
  });
});

describe('lessons teach what their questions test', () => {
  const pointsOf = (topicId: string) => STUDY_PATH.find((lesson) => lesson.topicId === topicId)?.points ?? [];
  const teaches = (topicId: string, ...patterns: RegExp[]) =>
    pointsOf(topicId).find((point) => patterns.every((pattern) => pattern.test(point.text)));

  it('teaches IALA A and the free flash rhythm of lateral marks', () => {
    expect(teaches('lateral-marks', /\bIALA\b/, /\bSystem A\b/)?.source).toBe('Workbook s4.2');
    expect(teaches('lateral-marks', /\bany flash rhythm\b/i)).toBeDefined();
  });

  it('teaches the red can port and green cone starboard shapes in the lateral marks lesson', () => {
    expect(teaches('lateral-marks', /\bcan\b/, /\b(?:cone|conical)\b/, /\bred\b/, /\bgreen\b/)?.source)
      .toBe('MSQ buoys, marks and beacons fact sheet');
  });

  it('teaches that a pile beacon means the same as the buoy it stands for in the lateral marks lesson, taking it to 8 points', () => {
    expect(teaches('lateral-marks', /\bpiles?\b/, /\bbeacons?\b/, /\bbuoy/)?.source)
      .toBe('MSQ buoys, marks and beacons fact sheet');
    expect(pointsOf('lateral-marks')).toHaveLength(8);
  });

  it('teaches warning renewal, the Beaufort scale and swell in the weather lesson', () => {
    expect(teaches('weather', /\b6 hours\b/)).toBeDefined();
    expect(teaches('weather', /\bBeaufort\b/, /\b22 to 27 knots\b/)).toBeDefined();
    expect(teaches('weather', /\bswell\b/i, /\b8 seconds\b/, /\b4 m\b/)).toBeDefined();
  });

  it('teaches Beaufort force 4, the swell height and length scales and where swell comes from in the weather lesson, keeping it at 8 points', () => {
    expect(teaches('weather', /\bforce 4\b/i, /\b10 to 16 knots\b/)?.source).toBe('Workbook s2.9');
    expect(teaches('weather', /\bswell\b/i, /\bmoderate\b/, /\b2 to 4 m\b/, /\b200 m\b/)).toBeDefined();
    expect(teaches('weather', /\bgrowing swell\b/i, /\bstorm\b/)).toBeDefined();
    expect(teaches('weather', /\bswell\b/i, /\bdistant weather\b/, /\bbreaks\b/, /\bshallow/)).toBeDefined();
    expect(pointsOf('weather')).toHaveLength(8);
  });

  it('teaches tidal range, pressure and overhead clearances in the tides and bars lesson', () => {
    expect(teaches('tides-bars', /\bMackay\b/, /\b6 m\b/)).toBeDefined();
    expect(teaches('tides-bars', /\blow pressure\b/i, /\bhigh pressure\b/i)).toBeDefined();
    expect(teaches('tides-bars', /\bhighest astronomical tide\b|\bHAT\b/)).toBeDefined();
  });

  it('teaches that a displacement boat comes in over a bar very slowly in the tides and bars lesson, keeping the planing point it merged with at 8', () => {
    expect(teaches('tides-bars', /\bdisplacement\b/, /\bslowly\b/, /\bbroach/)?.source).toBe('Workbook s4.8');
    expect(teaches('tides-bars', /\bplaning\b/, /\bback of a wave\b/)).toBeDefined();
    expect(pointsOf('tides-bars')).toHaveLength(8);
  });

  it('teaches securite, the radio weather broadcasts and the HF coast stations in the distress lesson', () => {
    expect(teaches('distress', /\bsecurit/i, /\bworking\b/)?.source).toBe('Workbook s6.2 and s6.3');
    expect(teaches('distress', /\b67\b/, /\bweather\b/i)).toBeDefined();
    expect(teaches('distress', /\b8176 kHz\b/)).toBeDefined();
    expect(teaches('distress', /\bCairns\b/, /\bGladstone\b/, /\b200 nm\b/)).toBeDefined();
  });

  it('teaches the mayday frequencies, code flags NC and a continuous fog signal in the distress lesson, keeping it at 8 points', () => {
    expect(teaches('distress', /\bmayday\b/i, /\b27\.88 MHz\b/, /\b4125\b/, /\b6215\b/, /\b8291 kHz\b/)?.source)
      .toBe('Workbook s6.2 and s6.3');
    expect(teaches('distress', /\bDistress signals\b/, /\bNC\b/, /\b(?:continuous(?:ly)?|nonstop)\b/i)?.source)
      .toBe('Workbook s6.1');
    expect(pointsOf('distress')).toHaveLength(8);
  });

  it('teaches the extinguisher band colours in the fire safety lesson', () => {
    expect(teaches('fire-safety', /\bwhite\b/, /\bblue\b/, /\bblack\b/, /\byellow\b/)?.source).toBe('QFES Fire Sheet');
  });

  it('teaches anchoring on sand among coral and marking the rode in the anchoring lesson', () => {
    expect(teaches('anchoring', /\bcoral\b/, /\bsand\b/, /\bemergency\b/)?.source).toBe('Workbook s3.5');
    expect(teaches('anchoring', /\bbitter end\b/)?.source).toBe('Workbook s3.5');
  });

  it('teaches the 200 m anchoring ban near submarine cables and streaming a drogue from the bow in the anchoring lesson, keeping it at 8 points', () => {
    expect(teaches('anchoring', /\b200 m\b/, /\bcable\b/)?.source).toBe('Workbook s4.2');
    expect(teaches('anchoring', /\b(?:drogue|sea anchor)\b/, /\bbow\b/)?.source).toBe('Workbook s3.5');
    expect(pointsOf('anchoring')).toHaveLength(8);
  });

  it('teaches never fitting a car battery and the forgotten bung in the planning lesson', () => {
    expect(teaches('planning', /\bcar batter/i)).toBeDefined();
    expect(teaches('planning', /\bbung\b/)).toBeDefined();
  });

  it('teaches fishing line round the propeller shaft, the outboard spares, fresh fuel and retrieving at a ramp in the planning lesson', () => {
    expect(teaches('planning', /\bfishing line\b/, /\bpropeller shaft\b/, /\bleaking seals\b/)?.source).toBe('Workbook s2.1 to s2.5');
    expect(teaches('planning', /\bshear pins\b/, /\bspare propeller\b/, /\bspanner\b/)?.source).toBe('Workbook s2.1 to s2.5');
    expect(teaches('planning', /\bfresh fuel\b/, /\bold two stroke premix\b/, /\bsludges\b/)?.source).toBe('Workbook s2.1 to s2.5');
    expect(teaches('planning', /\bRetrieving\b/, /\bwinch\b/, /\bstop the engine before raising\b/, /\bdrive clear of the ramp\b/,
      /\bpull the bung\b/)?.source).toBe('Workbook s3.2');
  });

  it('teaches the statewide canal, smooth waters and hire and drive PWC limits and safe speed in the speed and distance lesson', () => {
    expect(teaches('speed-distance', /\bcanals\b/, /\b40 knots\b/, /\bsmooth waters\b/, /\bhire and drive\b/, /\b30 knots\b/)?.source)
      .toBe('MSQ schedule of speed limits');
    expect(teaches('speed-distance', /\bsafe speed\b/, /\bvisibility\b/, /\bbackground lighting\b/)?.source)
      .toBe('Workbook s4.3');
  });

  it('teaches the general safety obligation and the written incident report in the incidents lesson', () => {
    expect(teaches('incidents', /\bgeneral safety obligation\b/i, /\bowner\b/, /\bmaster\b/)?.source).toBe('Workbook s1.11');
    expect(teaches('incidents', /\boverload/i, /\blifejackets\b/, /\bchart\b/)).toBeDefined();
    expect(teaches('incidents', /\b48 hours\b/, /\bin writing\b/)).toBeDefined();
  });

  it('teaches seaworthiness in the incidents lesson and the before every trip checks in the planning lesson, keeping the points they merged with', () => {
    expect(pointsOf('incidents')).toHaveLength(8);
    expect(teaches('incidents', /\bseaworth/i, /\bhull\b/, /\bfreeboard\b/, /\bnavigation lights\b/)?.source)
      .toBe('Workbook s1.8');
    expect(teaches('incidents', /\binjur/, /\bundamaged\b/)).toBeDefined();
    expect(pointsOf('planning')).toHaveLength(8);
    expect(teaches('planning', /\bports of refuge\b/, /\bcoolant\b/, /\bself-drainers\b/, /\blog(?:ging)? on\b/,
      /\blog off\b/)?.source).toBe('Workbook s2.1 to s2.5');
  });

  it('teaches night distance judgement and seated passengers in lifejackets in the navigation lesson', () => {
    expect(teaches('navigation', /\bdistance judgement\b/, /\bseated\b/, /\blifejacket\b/)?.source).toBe('Workbook s4.6');
  });

  it('teaches the agreed hand signals and the ski tips before getting under way in the towing lesson', () => {
    expect(teaches('towing', /\bhand signals\b/, /\bski tips\b/)?.source).toBe('Workbook s4.10');
  });

  it('teaches required versus recommended equipment and what counts as waterskiing in their lessons', () => {
    expect(
      teaches('equipment-scales', /\bRequired\b/, /\bRecommended\b/, /\bgeneral safety obligation\b/)?.source,
    ).toBe('Workbook s2.6');
    expect(
      teaches('towing', /\bbare feet\b/, /\binflatable toys\b/, /\bparasail\b/, /\bowner or master\b/, /\bhazards\b/)?.source,
    ).toBe('Workbook s4.10');
  });

  it('teaches the PWC flare and V sheet exemption near land and chart and compass carriage in the equipment scales lesson', () => {
    expect(teaches('equipment-scales', /\bPWC\b/, /\bV sheet\b/, /\bflares\b/, /\bapproved aquatic event\b/,
      /\bbeyond them within 0\.5 nm of land\b/)?.source).toBe('Workbook s2.8');
    expect(teaches('equipment-scales', /\bpartially smooth and open waters\b/, /\bchart\b/, /\bliquid damped compass\b/,
      /\bPWC\b/, /\belectronic navigation device\b/)?.source).toBe('Workbook s2.6 and s2.8');
  });

  it('teaches servicing or replacing an EPIRB by its expiry date in the signalling equipment lesson', () => {
    expect(teaches('signalling-equipment', /\bEPIRB\b/, /\bexpiry date\b/, /\bserviced or replaced\b/, /\bmanufacturer\b/)?.source)
      .toBe('Workbook s2.8');
  });

  it('teaches EPIRB proof of registration, switching on by hand, disposal and lit flare handling, keeping the signalling equipment lesson at 7 points', () => {
    expect(pointsOf('signalling-equipment')).toHaveLength(7);
    for (const point of pointsOf('signalling-equipment')) expect(point.source, point.text).toBe('Workbook s2.8');
    expect(teaches('signalling-equipment', /\bproof\b/, /\bregist/)).toBeDefined();
    expect(teaches('signalling-equipment', /\bred flashing light\b/, /\b3 minutes\b/)).toBeDefined();
    expect(teaches('signalling-equipment', /\bdispos/, /\blandfill\b/)).toBeDefined();
    expect(teaches('signalling-equipment', /\bdownwind\b/, /\bsea\b/)).toBeDefined();
  });

  it('teaches the water limits maps and a trip crossing all three categories in the water limits lesson', () => {
    expect(pointsOf('water-limits')).toHaveLength(7);
    expect(teaches('water-limits', /\bwater limits maps\b/i)?.source).toBe('Water Limits Maps');
    expect(teaches('water-limits', /\ball three\b/, /\bopen waters\b/)?.source).toBe('Water Limits Maps');
  });

  it('teaches the drink and drug driving penalties afloat in the alcohol lesson', () => {
    expect(teaches('alcohol', /\bdrink or drug driving\b/i, /\bfines\b/, /\bimprisonment\b/, /\bmarine licence\b/,
      /\bsuspended or cancelled\b/)?.source).toBe('Workbook s4.11');
  });

  it('teaches what causes a capsize, preventing seasickness, a PWC\'s checks before launching and riding a PWC in through surf, keeping the points they merged with', () => {
    expect(teaches('emergencies', /\bOverloading\b/, /\bweight distribution\b/, /\bunexpected waves\b/, /\bcapsizes\b/,
      /\bbow first\b/)?.source).toBe('Workbook s5.3 to s5.8');
    expect(teaches('emergencies', /\bseasickness\b/, /\bmedication before the trip\b/, /\balcohol\b/, /\brich food\b/,
      /\bfresh air\b/, /\bhorizon\b/)?.source).toBe('Workbook s5.3 to s5.8');
    expect(teaches('pwc', /\bBefore launching\b/, /\bbungs\b/, /\bsteering and throttle\b/, /\bintake grate\b/,
      /\bseats and compartments\b/)?.source).toBe('PWCL Standard Units 1 to 3; Workbook s7.3');
    expect(teaches('pwc', /\bsurf\b/, /\bbehind a wave\b/, /\bface\b/, /\bbroach\b/)?.source).toBe('Workbook s7.0');
    expect(teaches('emergencies', /\bNever jump in\b/)).toBeDefined();
    expect(teaches('emergencies', /\bover the stern\b/, /\blowest and most stable\b/)).toBeDefined();
    expect(teaches('pwc', /\bFreestyling\b/, /\b200 m\b/)).toBeDefined();
    expect(teaches('pwc', /\bself-circling\b/)).toBeDefined();
    expect(teaches('pwc', /\blifejacket straps\b/, /\brear handle\b/)).toBeDefined();
  });

  it('teaches the exceptions to the PWC 60 m shore rule and the learner PWC passenger and lanyard rule in the PWC lesson, keeping the points they merged with at 8', () => {
    expect(teaches('pwc', /\b120 m\b/, /\b(?:centre|channel)\b/, /\btow/)?.source).toBe('Workbook s7.0');
    expect(teaches('pwc', /\blearner\b/i, /\bpassenger\b/, /\blanyard\b/)?.source).toBe('Workbook Introduction and s7.1');
    expect(teaches('pwc', /\b10 knots\b/, /\b30 m\b/, /\bmoving vessels\b/, /\b600 mm\b/, /\bimpeller\b/)).toBeDefined();
    expect(teaches('pwc', /\bSteering needs power\b/, /\bno neutral\b/i, /\bno brake\b/i, /\bas soon as it starts\b/,
      /\b80 m\b/)).toBeDefined();
    expect(pointsOf('pwc')).toHaveLength(8);
  });

  it('teaches CPR compression depth, gentle rewarming for hypothermia, and watching for reflash, approaching from windward and never abandoning to leeward in the emergencies lesson', () => {
    expect(pointsOf('emergencies')).toHaveLength(8);
    expect(teaches('emergencies', /\bone third\b/, /\b30 compressions\b/)).toBeDefined();
    expect(teaches('emergencies', /\brub\b/, /\balcohol\b/, /\bhot bath\b/)?.source).toBe('Workbook s5.3 to s5.8');
    expect(teaches('emergencies', /\bwindward\b/, /\bleeward\b/, /\b(?:reflash|flar(?:e|ing) up)\b/)?.source)
      .toBe('Workbook s5.3 to s5.8');
  });

  it('teaches when not to fight a fire, the 5 year pressure test, the refuelling drill and the LPG emergency in the fire safety lesson, keeping the points they merged with', () => {
    expect(pointsOf('fire-safety')).toHaveLength(8);
    expect(teaches('fire-safety', /\b5 years\b/, /\bescape\b/)?.source).toBe('QFES Fire Sheet');
    expect(teaches('fire-safety', /\bradio\b/, /\b30 minutes\b/, /\bbilge\b/)?.source).toBe('Workbook s2.1 to s2.5');
    expect(teaches('fire-safety', /\bcylinder\b/, /\bcool\b/i, /\bengulf\b/)?.source).toBe('Workbook s5.3 to s5.8');
    expect(teaches('fire-safety', /\bPASS\b/, /\b10 to 12 seconds\b/)).toBeDefined();
    expect(teaches('fire-safety', /\bwet chemical\b/, /\ball red\b/)).toBeDefined();
  });

  it('teaches the other hull forms, the lag before a boat answers its helm, the 36 hour synopsis, a seriously ill crew member as a pan pan and its call, the cold front anchorages and staying upwind of shelter, keeping the points they merged with', () => {
    expect(teaches('boat-handling', /\bcatamaran\b/, /\bturns flat\b/)?.source).toBe('Workbook s3.1');
    expect(teaches('boat-handling', /\bRIBs?\b/, /\bpunctures\b/, /\bUV\b/)?.source).toBe('Workbook s3.1');
    expect(teaches('boat-handling', /\blag\b/, /\bhelm\b/, /\bthrottle\b/, /\bearly\b/)?.source).toBe('Workbook s3.1');
    expect(teaches('weather', /\bsynopsis\b/, /\bhighs, lows and fronts\b/, /\b36 hours\b/)?.source).toBe('Workbook s2.9');
    expect(teaches('weather', /\bcold front\b/, /\banchorages\b/, /\bwest or south west\b/)?.source).toBe('Workbook s2.9');
    expect(teaches('weather', /\bwind will rise\b/, /\bupwind of your home shelter\b/)?.source).toBe('Workbook s2.9');
    expect(teaches('distress', /\bPan pan\b/, /\bseriously ill crew member\b/)?.source).toBe('Workbook s6.2 and s6.3');
    expect(teaches('distress', /"pan pan" three times/, /"hello all stations" three times/, /\bcall sign three times\b/,
      /\bposition\b/)?.source).toBe('Workbook s6.2 and s6.3');
    expect(teaches('boat-handling', /\bpropeller walks the stern to port\b/, /\bthree point turn\b/, /\bport side to\b/))
      .toBeDefined();
    expect(teaches('boat-handling', /\bmooring\b/, /\boverrun\b/, /\bbowline\b/, /\bRMDL\b/)).toBeDefined();
    expect(teaches('weather', /\b40 percent\b/, /\btwice the average height\b/)).toBeDefined();
    expect(teaches('weather', /\banticlockwise out of a high\b/, /\bisobars\b/, /\bmove east\b/)).toBeDefined();
    expect(teaches('weather', /\b12 hours\b/, /\bwhitecaps\b/)).toBeDefined();
    expect(teaches('distress', /\bDistress signals\b/, /\bV sheet\b/, /\billegal\b/)).toBeDefined();
  });

  it('teaches the pouch inflatable worn at the neck, babies under 1, kayaks on coastal bars, boating drownings without a lifejacket and the diving jacket, keeping both 4.8 m rules in one point', () => {
    expect(teaches('lifejacket-wearing', /\bpouch\b/, /\bneck\b/)?.source).toBe('Workbook s2.8');
    expect(teaches('lifejacket-wearing', /\bunder 1\b/)).toBeDefined();
    expect(teaches('lifejacket-wearing', /\bcoastal bar\b/, /\bkayaks?\b/)).toBeDefined();
    expect(teaches('lifejacket-wearing', /\b80 percent\b/)?.source).toBe('Workbook s5.3 to s5.8');
    expect(teaches('lifejacket-wearing', /\b4\.8 m\b/, /\bat night\b/, /\b12 or older\b/)).toBeDefined();
    expect(pointsOf('lifejacket-types')).toHaveLength(7);
    expect(teaches('lifejacket-types', /\bdiving jacket\b/, /\bsmooth waters\b/)?.source).toBe('TOMSR s22');
  });

  it('teaches extra lighting in a busy anchorage, ropes trailing near the propeller, boating clothes you can swim in and satellite phones, keeping the points they merged with', () => {
    expect(teaches('nav-lights', /\bbusy anchorage\b/i)?.source).toBe('Workbook s4.5');
    expect(teaches('planning', /\bpropeller\b/, /\brope/)?.source).toBe('Workbook s2.1 to s2.5');
    expect(teaches('planning', /\bswim\b/)?.source).toBe('Workbook s2.1 to s2.5');
    expect(teaches('distress', /\bsatellite phone/i)?.source).toBe('Workbook s6.2 and s6.3');
    expect(teaches('nav-lights', /\bAt anchor\b/, /\bunder 50 m\b/, /\ball-round white light\b/)).toBeDefined();
    expect(teaches('planning', /\bbung\b/, /\bdrain out\b/)).toBeDefined();
    expect(teaches('distress', /\bmobile phone is a backup only\b/, /\bdirection-find\b/)).toBeDefined();
  });

  it('teaches the untreated sewage rules and the grade B and C treated sewage distances in the environment lesson, keeping the points they merged with', () => {
    expect(pointsOf('environment')).toHaveLength(8);
    expect(teaches('environment', /\bgrade C\b/, /\b926 m\b/, /\bgrade B\b/, /\b700 m\b/)?.source).toBe('Workbook s4.14');
    expect(teaches('environment', /\buntreated\b/i, /\bsmooth waters\b/, /\b7 to 15\b/, /\b16\b/)?.source).toBe('Workbook s4.14');
    expect(teaches('environment', /\bRegional Harbour Master\b/, /\bplastics\b/)).toBeDefined();
  });

  it('teaches the signals that attract attention in the shapes and sounds lesson', () => {
    expect(teaches('shapes-sounds', /\bwhite hand flare\b/, /\blight beam\b/)?.source).toBe('Workbook s4.4');
  });

  it('teaches the anchored vessel ball day shape in the shapes and sounds lesson, taking it to 8 points', () => {
    expect(teaches('shapes-sounds', /\banchor\b/, /\bball\b/)?.source).toBe('COLREGS rule 30');
    expect(pointsOf('shapes-sounds')).toHaveLength(8);
  });

  it('teaches keeping clear of a boat to windward on an unknown tack in the sailing give way lesson', () => {
    expect(teaches('give-way-sail', /\bwindward\b/, /\b(?:unsure|not sure|cannot tell)\b/i)?.source).toBe('Workbook s4.3');
  });

  it('teaches the trawling and fishing vessel lights in the sailing give way lesson, taking it to 8 points', () => {
    expect(teaches('give-way-sail', /\bgreen over white\b/, /\bred over white\b/)?.source).toBe('COLREGS rule 26');
    expect(pointsOf('give-way-sail')).toHaveLength(8);
  });

  it('teaches that a sailing boat keeps clear of vessels fishing, restricted or not under command in the sailing give way lesson, keeping the power point it merged with at 8', () => {
    expect(
      teaches('give-way-sail', /\bsailing boat\b/, /\bfishing\b/, /\brestricted\b/, /\bnot under command\b/)?.source,
    ).toBe('COLREGS rule 18');
    expect(teaches('give-way-sail', /\bPower\b/, /\bextra lights\b/, /\bnot under command\b/)?.source).toBe('Workbook s4.3');
    expect(pointsOf('give-way-sail')).toHaveLength(8);
  });

  it('teaches when a boat counts as overtaking in the power give way lesson, taking it to 7 points', () => {
    expect(teaches('give-way-power', /\b22\.5 degrees\b/, /\bstern light\b/)?.source).toBe('COLREGS rule 13');
    expect(pointsOf('give-way-power')).toHaveLength(7);
  });

  it('teaches a ship reaching you 15 minutes after the horizon and holding course when already well clear in the channels lesson', () => {
    expect(teaches('channels-traffic', /\b15 minutes\b/)?.source).toBe('Workbook s4.9');
    expect(teaches('channels-traffic', /\bport to port\b/, /\bhold your course\b/i)).toBeDefined();
  });

  it('teaches opening the leads to starboard and sector lights in the cardinal marks lesson', () => {
    expect(teaches('cardinal-marks', /\bleads\b/, /\bstarboard\b/, /\bsector lights?\b/i)?.source).toBe('Workbook s4.2');
  });

  it('teaches the safe water and isolated danger colours in the cardinal marks lesson, keeping their lights in the point they merged into at 8', () => {
    expect(teaches('cardinal-marks', /\bsafe water\b/i, /\bred and white\b/, /\bstripe/)?.source)
      .toBe('MSQ buoys, marks and beacons fact sheet');
    expect(teaches('cardinal-marks', /\bisolated danger\b/i, /\bblack\b/, /\bred\b/, /\bband/)?.source)
      .toBe('MSQ buoys, marks and beacons fact sheet');
    expect(teaches('cardinal-marks', /\btwos\b/, /\b10 seconds\b/)).toBeDefined();
    expect(pointsOf('cardinal-marks')).toHaveLength(8);
  });

  it('teaches sailing boat lights in the navigation lights lesson', () => {
    expect(teaches('nav-lights', /\bunder sail\b/i, /\b7 m\b/, /\b20 m\b/, /\bred over green\b/)?.source).toBe('Workbook s4.5');
  });

  it('teaches reading sidelights and the slow power boat under 7 m in the navigation lights lesson, keeping the points they merged with at 8', () => {
    expect(teaches('nav-lights', /\bred\b/, /\bgreen\b/, /\bgive way\b/, /\bstand on\b/)?.source).toBe('COLREGS rule 21');
    expect(teaches('nav-lights', /\b7 m\b/, /\b7 knots\b/)).toBeDefined();
    expect(teaches('nav-lights', /\bdrifting\b/i, /\bsunset\b/)).toBeDefined();
    expect(pointsOf('nav-lights')).toHaveLength(8);
  });

  it('teaches the towing vessel masthead lights in the navigation lights lesson, keeping the special status point it merged with at 8', () => {
    expect(
      teaches('nav-lights', /\btow/i, /\btwo\b/, /\bmasthead lights\b/, /\bvertical\b/, /\b200 m\b/)?.source,
    ).toBe('COLREGS rule 24');
    expect(teaches('nav-lights', /\bspecial status\b/, /\bred, white, red\b/i)).toBeDefined();
    expect(pointsOf('nav-lights')).toHaveLength(8);
  });

  it('teaches virtual licences in the licences lesson', () => {
    expect(teaches('licences', /\bvirtual\b/)?.source).toBe('Workbook Introduction');
  });

  it('teaches where the registration label goes and MSQ endorsement at 15 m in the registration lesson', () => {
    expect(teaches('registration', /\blabel\b/, /\bport\b/)?.source).toBe('Workbook s1.9');
    expect(teaches('registration', /\b15 m\b/, /\bendorse/i)?.source).toBe('Workbook s1.9');
  });

  it('teaches the nautical mile as a minute of latitude and the GPS datum in the navigation lesson', () => {
    expect(teaches('navigation', /\bminute of latitude\b/, /\b1852 m\b/)).toBeDefined();
    expect(teaches('navigation', /\bGPS\b/, /\bdatum\b/)).toBeDefined();
  });

  it('teaches berthing lines and the reverse pivot point in the boat handling lesson', () => {
    expect(teaches('boat-handling', /\bsprings?\b/, /\bslack\b/, /\bstern first\b|\breverse away\b/)?.source)
      .toBe('Workbook s3.3 and s3.4');
    expect(teaches('boat-handling', /\bpivot/, /\breverse\b/, /\baft\b/)).toBeDefined();
  });

  it('teaches the Nerang River towing hours in the Gold Coast lesson, keeping the Tallebudgera Creek PWC ban', () => {
    expect(teaches('local-gold-coast', /\bNerang\b/, /\bCapri\b/, /\bBundall Road\b/, /\b8 am to 4 pm\b/)?.source)
      .toBe('Waterways Management Regulation s18');
    expect(teaches('local-gold-coast', /\bTallebudgera Creek\b/, /\bPWC\b/)).toBeDefined();
  });

  it('teaches the Gold Coast 6 knot limits that bind by length or time', () => {
    expect(teaches('local-gold-coast', /\bNerang River\b/, /\bGold Coast Highway Bridge\b/, /\b8 m and over\b/)?.source)
      .toBe('MSQ schedule of speed limits');
    expect(teaches('local-gold-coast', /\bCrab Island\b/, /\b8 m and over\b/, /\b8 am to midday\b/)).toBeDefined();
    expect(teaches('local-gold-coast', /\bCoomera Island\b/, /\b6\.5 m and over\b/)).toBeDefined();
    expect(teaches('local-gold-coast', /\bWave Break Island\b/, /\b26 January\b/, /\bAustralia Day long weekend\b/)).toBeDefined();
  });

  it('teaches the Maroochy River 20 knot reach in the Sunshine Coast lesson, keeping its 6 knot limits', () => {
    expect(teaches('local-sunshine-coast', /\bMaroochy River\b/, /\bDavid Low Bridge\b/, /\b20 knots for all\b/)?.source)
      .toBe('MSQ schedule of speed limits');
    expect(teaches('local-sunshine-coast', /\b6 knots\b/, /\bCurrimundi Lake\b/, /\bMooloolah River below McKenzies Bridge\b/,
      /\b100 m\b/, /\bPumicestone Passage\b/, /\bCaloundra\b/)).toBeDefined();
  });

  it('teaches the Bribie Island freestyling ban in the Sunshine Coast lesson', () => {
    expect(teaches('local-sunshine-coast', /\bBribie Island\b/, /\bWrights Creek\b/, /\b100 m\b/)?.source)
      .toBe('Waterways Management Regulation s19');
  });

  it('teaches the Eudlo Creek, Bribie Island Bridge and Maroochy River towing rules in the Sunshine Coast lesson', () => {
    const region = 'local-sunshine-coast';
    expect(teaches(region, /\bEudlo Creek\b/, /\b6\.4 m\b/)?.source).toBe('MSQ restricted water ski areas');
    expect(teaches(region, /\bBribie Island Bridge\b/, /\b50 m\b/)?.source).toBe('MSQ restricted water ski areas');
    expect(teaches(region, /\btow/i, /\bMaroochy\b/, /\bDavid Low Bridge\b/)?.source).toBe('MSQ restricted water ski areas');
  });

  it('teaches the lower Noosa River 20 knots in the Sunshine Coast lesson, keeping the PWC transit, Tewantin hours and holiday limit', () => {
    const region = 'local-sunshine-coast';
    expect(teaches(region, /\bSheep Island\b/, /\b20 knots\b/)?.source).toBe('MSQ schedule of speed limits');
    expect(teaches(region, /\bPWC\b/, /\bmost direct route\b/)).toBeDefined();
    expect(teaches(region, /\bTewantin\b/, /\b8 am to 5 pm\b/)).toBeDefined();
    expect(teaches(region, /\bLake Weyba\b/)).toBeDefined();
  });

  it('keeps the Moreton Bay and Brisbane water limit boundaries first', () => {
    const [first, second, third] = pointsOf('local-moreton-bay-brisbane');
    expect(first?.text).toMatch(/\bCleveland Point\b.*\bAmity Point\b.*\bPumicestone Passage\b.*\b0\.5 nm\b/);
    expect(second?.text).toMatch(/\bnorthern entrance\b.*\bEPIRB\b.*\bSouth Passage\b.*\blevel 100\b/);
    expect(third?.text).toMatch(/\bSouth Passage\b.*\bJumpinpin\b.*\bcoastal bars\b/);
  });

  it('teaches which Moreton Bay and Brisbane speed limits bind every vessel and which bind only some', () => {
    const region = 'local-moreton-bay-brisbane';
    expect(teaches(region, /\bAll vessels\b/, /\b6 knots\b/, /\bBrisbane River\b/, /\bexcept the Bremer\b/, /\bLogan\b/,
      /\bWaterford\b/, /\bTingalpa Creek\b/, /\bMolle Road\b/, /\bManly Harbour\b/, /\bTangalooma Wrecks\b/)?.source)
      .toBe('MSQ schedule of speed limits');
    expect(teaches(region, /\bOnly vessels 8 m and over\b/, /\b6 knots\b/, /\bPine\b/, /\bCaboolture\b/, /\bBald Hills Creek\b/))
      .toBeDefined();
    expect(teaches(region, /\b8 m and over\b/, /\b15 knots\b/, /\bStory Bridge\b/, /\bWilliam Jolly Bridge\b/)).toBeDefined();
    expect(teaches(region, /\b13 knots\b/, /\b8 knots\b/, /\bLuggage Point\b/, /\bonly ships drawing 3\.0 m or more\b/))
      .toBeDefined();
    expect(teaches(region, /\bLake Somerset\b/, /\bno limit, not even 40 knots\b/, /\b6 knots for all\b/, /\bnorth\b/))
      .toBeDefined();
  });

  it('teaches the 10 knot cap for vessels over 8 m in the southern Moreton Bay go slow areas, keeping the rules for every go slow area', () => {
    expect(teaches('local-moreton-bay-brisbane', /\bgo slow\b/, /\bfour southern\b/, /\bKrummel Passage\b/,
      /\bover 8 m\b/, /\b10 knots\b/)?.source).toBe('Moreton Bay Zoning Plan');
    expect(teaches('local-moreton-bay-brisbane', /\bgo slow\b/, /\bplaning\b/, /\btowing\b/, /\bcircling\b/, /\bPWC\b/,
      /\bmost direct route\b/)).toBeDefined();
  });
});

describe('nextLesson', () => {
  it('starts at the first lesson when nothing is studied', () => {
    expect(nextLesson(STUDY_PATH, [])).toBe(STUDY_PATH[0]);
  });

  it('skips studied lessons, whatever order they were studied in', () => {
    const studied = [STUDY_PATH[2].topicId, STUDY_PATH[0].topicId];
    expect(nextLesson(STUDY_PATH, studied)).toBe(STUDY_PATH[1]);
  });

  it('ignores studied topics that are not on the path', () => {
    expect(nextLesson(STUDY_PATH, ['no-such-topic'])).toBe(STUDY_PATH[0]);
  });

  it('returns null once every lesson is studied', () => {
    expect(nextLesson(STUDY_PATH, STUDY_PATH.map((lesson) => lesson.topicId))).toBeNull();
  });
});
