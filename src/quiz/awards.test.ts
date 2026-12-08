import { describe, expect, it } from 'vitest';
import { type Award, earnedAwards, newAwards } from './awards.ts';
import { allQuestions } from './bank/index.ts';
import { emptyProgress, type ProgressV1, recordAnswer } from './progress.ts';
import { LOCAL_WATERS_AREA, topics } from './topics.ts';

const answerAll = (progress: ProgressV1, ids: readonly string[], correct: boolean): ProgressV1 =>
  ids.reduce((current, id) => recordAnswer(current, id, correct), progress);

const awardIds = (progress: ProgressV1): string[] =>
  earnedAwards(progress, allQuestions, topics).map((award) => award.id);

describe('earnedAwards', () => {
  it('gives the first-steps milestone only once a question is answered correctly twice in a row', () => {
    const id = allQuestions[0].id;
    let progress = answerAll(emptyProgress(), [id], true);
    expect(awardIds(progress)).not.toContain('milestone:first');
    progress = answerAll(progress, [id], true);
    expect(awardIds(progress)).toContain('milestone:first');
  });

  it('counts an area as mastered only when its questions were answered correctly twice in a row', () => {
    const area = topics[0].area;
    const areaTopicIds = new Set(topics.filter((topic) => topic.area === area).map((topic) => topic.id));
    const ids = allQuestions.filter((question) => areaTopicIds.has(question.topicId)).map((question) => question.id);
    const gold = `area:${area}:gold`;

    let progress = answerAll(emptyProgress(), ids, true);
    expect(awardIds(progress)).not.toContain(gold);
    progress = answerAll(progress, ids, true);
    expect(awardIds(progress)).toContain(gold);
    progress = answerAll(progress, [ids[0]], false);
    expect(awardIds(progress)).not.toContain(gold);
  });

  it('awards Local waters coverage like any other area', () => {
    const localTopicIds = new Set(topics.filter((topic) => topic.area === LOCAL_WATERS_AREA).map((topic) => topic.id));
    const ids = allQuestions.filter((question) => localTopicIds.has(question.topicId)).map((question) => question.id);
    const progress = answerAll(answerAll(emptyProgress(), ids, true), ids, true);
    expect(awardIds(progress)).toContain(`area:${LOCAL_WATERS_AREA}:gold`);
  });
});

describe('newAwards', () => {
  const tag = 'gold coast';
  const ids = allQuestions.filter((question) => question.tags?.includes(tag)).map((question) => question.id);
  const silverCount = Math.ceil(ids.length * 0.8);
  const bronzeCount = Math.ceil(ids.length * 0.5);

  /** Answer each question right twice, so it is mastered. */
  const master = (progress: ProgressV1, masterIds: readonly string[]): ProgressV1 =>
    answerAll(answerAll(progress, masterIds, true), masterIds, true);
  const awards = (progress: ProgressV1): Award[] => earnedAwards(progress, allQuestions, topics);
  const tagTier = (progress: ProgressV1) => awards(progress).find((award) => award.pool === `tag:${tag}`)?.tier;
  const newTagAwardIds = (before: ProgressV1, after: ProgressV1): string[] =>
    newAwards(awards(before), awards(after))
      .filter((award) => award.pool === `tag:${tag}`)
      .map((award) => award.id);

  const gold = master(emptyProgress(), ids);
  const silver = master(emptyProgress(), ids.slice(0, silverCount));
  const bronze = master(emptyProgress(), ids.slice(0, bronzeCount));

  it('earns nothing when a wrong answer drops a pool from gold to silver', () => {
    const after = answerAll(gold, ids.slice(silverCount), false);
    expect(tagTier(gold)).toBe('gold');
    expect(tagTier(after)).toBe('silver');
    expect(newAwards(awards(gold), awards(after))).toEqual([]);
  });

  it('earns nothing when wrong answers drop a pool from silver to bronze', () => {
    const after = answerAll(silver, ids.slice(bronzeCount, silverCount), false);
    expect(tagTier(silver)).toBe('silver');
    expect(tagTier(after)).toBe('bronze');
    expect(newAwards(awards(silver), awards(after))).toEqual([]);
  });

  it('earns the silver award when a pool climbs from bronze to silver', () => {
    const after = master(bronze, ids.slice(bronzeCount, silverCount));
    expect(tagTier(bronze)).toBe('bronze');
    expect(tagTier(after)).toBe('silver');
    expect(newTagAwardIds(bronze, after)).toEqual([`tag:${tag}:silver`]);
  });

  it('earns the bronze award when a pool with no award reaches bronze', () => {
    const before = master(emptyProgress(), ids.slice(0, bronzeCount - 1));
    const after = master(before, [ids[bronzeCount - 1]]);
    expect(tagTier(before)).toBeUndefined();
    expect(tagTier(after)).toBe('bronze');
    expect(newTagAwardIds(before, after)).toEqual([`tag:${tag}:bronze`]);
  });

  it('earns a milestone absent before', () => {
    const after = master(emptyProgress(), [ids[0]]);
    expect(newAwards(awards(emptyProgress()), awards(after)).map((award) => award.id)).toEqual(['milestone:first']);
  });

  it('earns nothing when before and after hold the same awards', () => {
    expect(awards(gold).length).toBeGreaterThan(0);
    expect(newAwards(awards(gold), awards(gold))).toEqual([]);
  });
});
