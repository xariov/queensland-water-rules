import { describe, expect, it } from 'vitest';
import { earnedAwards } from './awards.ts';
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
