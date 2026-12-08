import { describe, expect, it } from 'vitest';
import { allQuestions } from './bank/index.ts';
import type { Question } from './model.ts';
import { topics } from './topics.ts';
import { validateBank } from './validateQuestion.ts';
import { renderScene } from '../render/renderScene.ts';
import { TAG_VOCABULARY } from './tags.ts';
import { isLocalWatersQuestion } from './mockTest.ts';
import { STUDY_PATH } from './studyPath.ts';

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
    // Coast bars of schedule 1 (coastal bars). Matching whole schedule
    // numbers, so schedule 1 is not mistaken for a schedule 10 or 11.
    const goldCoast = allQuestions.filter((question) => question.topicId === 'local-gold-coast');
    const citesTomsrSchedule = (question: Question, schedule: number): boolean => {
      const reference = new RegExp(`^Transport Operations \\(Marine Safety\\) Regulation 2016, schedule ${schedule}\\b`);
      return question.citations.some((citation) => reference.test(citation.reference));
    };
    expect(goldCoast.filter((question) => citesTomsrSchedule(question, 8)).length).toBeGreaterThanOrEqual(1);
    expect(goldCoast.filter((question) => citesTomsrSchedule(question, 1)).length).toBeGreaterThanOrEqual(1);
    expect(goldCoast.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
  });

  it('covers the Sunshine Coast with Local waters questions no mock test form can deal', () => {
    // Knowledge base section 20 "Local waters: Sunshine Coast": region-specific
    // rules the CAT does not test, so every one must sit in Local waters,
    // which no mock test form draws from.
    const sunshineCoast = allQuestions.filter((question) => question.topicId === 'local-sunshine-coast');
    expect(sunshineCoast.length).toBeGreaterThanOrEqual(6);
    expect(sunshineCoast.filter((question) => !isLocalWatersQuestion(question)).map((question) => question.id)).toEqual([]);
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

  it('never tests an indexed amount (see the authoring guide)', () => {
    const indexedAmount = /\$\s*\d|penalty units?\b/i;
    for (const question of allQuestions) {
      const texts = [question.question, ...question.options, question.explanation, JSON.stringify(question.scene)];
      for (const text of texts) {
        expect(indexedAmount.test(text), `${question.id}: '${text.slice(0, 60)}'`).toBe(false);
      }
    }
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
