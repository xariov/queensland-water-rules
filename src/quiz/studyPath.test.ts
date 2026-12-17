import { describe, expect, it } from 'vitest';
import { isRecordedSource } from './recordedSources.ts';
import type { KeyPoint } from './studyPath.ts';
import { nextLesson, STUDY_PATH } from './studyPath.ts';
import { LOCAL_WATERS_AREA, topics } from './topics.ts';

const allPoints = STUDY_PATH.flatMap((lesson) => lesson.points);
const lessonIndex = (topicId: string): number => STUDY_PATH.findIndex((lesson) => lesson.topicId === topicId);
const pointsOf = (topicId: string): readonly KeyPoint[] =>
  STUDY_PATH.find((lesson) => lesson.topicId === topicId)?.points ?? [];
const teaches = (topicId: string, ...patterns: RegExp[]): KeyPoint[] =>
  pointsOf(topicId).filter((point) => patterns.every((pattern) => pattern.test(point.text)));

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
    const indexedAmount = /\$\s*\d|penalty units?\b/i;
    for (const point of allPoints) expect(indexedAmount.test(point.text), point.text).toBe(false);
  });

  it('uses no em dash or en dash', () => {
    for (const point of allPoints) {
      expect(point.text, point.text).not.toMatch(/[\u2013\u2014]/);
      expect(point.source, point.source).not.toMatch(/[\u2013\u2014]/);
    }
  });
});

describe('study path lessons teach what their practice tests', () => {
  it('alcohol: the 0.05 limit does not bind at a berth', () => {
    // Rule corrections "When the 0.05 limit binds on a boat", tested by
    // ops-al-marina-berth.
    const berth = teaches('alcohol', /\bberth\b/);
    expect(berth.length).toBeGreaterThan(0);
    for (const point of berth) {
      expect(point.source).toBe('When the 0.05 limit binds on a boat (verified December 2026)');
    }
  });

  it('equipment scales: the recommended anchor cable and bilge pumps', () => {
    // Knowledge base section 4 "Anchors, bailing, oars, water, navigation
    // gear", tested by safety-anchor-smooth, equipment-scale-anchors-8m and
    // equipment-scale-bilge-pump-8m.
    expect(teaches('equipment-scales', /\b18 m\b/, /\b37 m\b/).length).toBeGreaterThan(0);
    expect(teaches('equipment-scales', /\b45 L\b/, /\b70 L\b/).length).toBeGreaterThan(0);
  });

  it('lifejacket types: the stowage sign', () => {
    // Knowledge base section 4 "Lifejackets", the Storage bullet, tested by
    // equipment-scale-lifejacket-sign.
    expect(teaches('lifejacket-types', /\blifejackets\b/, /\bred on white\b/).length).toBeGreaterThan(0);
  });

  it('signalling equipment: how long an EPIRB transmits and how closely it is found', () => {
    // Knowledge base section 4 "EPIRBs", the Performance bullet, tested by
    // equipment-scale-epirb-48-hours and dive-lights-epirb-gps-accuracy.
    expect(teaches('signalling-equipment', /\b48 hours\b/, /\b120 m\b/).length).toBeGreaterThan(0);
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
