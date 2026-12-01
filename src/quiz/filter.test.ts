import { describe, expect, it } from 'vitest';
import { filterQuestions, isFilterEmpty } from './filter.ts';
import { allQuestions } from './bank/index.ts';
import { LOCAL_WATERS_AREA, topics } from './topics.ts';

describe('filterQuestions', () => {
  it('finds questions by free-text search across their content', () => {
    const matches = filterQuestions(allQuestions, { tags: [], search: 'cardinal mark' }, topics);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.map((q) => q.id)).toContain('cm-north-mark');
  });

  it('unions selected tags rather than intersecting them', () => {
    const both = filterQuestions(
      allQuestions, { tags: ['give way', 'lifejackets'], search: '' }, topics,
    );
    const giveWay = filterQuestions(allQuestions, { tags: ['give way'], search: '' }, topics);
    const lifejackets = filterQuestions(allQuestions, { tags: ['lifejackets'], search: '' }, topics);
    // Every match carries at least one of the selected tags...
    for (const question of both) {
      expect((question.tags ?? []).some((t) => t === 'give way' || t === 'lifejackets')).toBe(true);
    }
    // ...and the union is at least as large as either tag alone.
    expect(both.length).toBeGreaterThanOrEqual(Math.max(giveWay.length, lifejackets.length));
  });

  it('adds search matches to tag matches (union)', () => {
    const matches = filterQuestions(allQuestions, { tags: ['pwc'], search: 'sailing' }, topics);
    const pwcOnly = filterQuestions(allQuestions, { tags: ['pwc'], search: '' }, topics);
    const sailingOnly = filterQuestions(allQuestions, { tags: [], search: 'sailing' }, topics);
    const unionIds = new Set([...pwcOnly, ...sailingOnly].map((q) => q.id));
    // The combined filter is exactly the union of each criterion alone.
    expect(new Set(matches.map((q) => q.id))).toEqual(unionIds);
    expect(matches.length).toBeGreaterThan(pwcOnly.length);
    expect(matches.length).toBeGreaterThan(sailingOnly.length);
  });

  it('returns everything for an empty filter', () => {
    const matches = filterQuestions(allQuestions, { tags: [], search: '  ' }, topics);
    expect(matches.length).toBe(allQuestions.length);
  });

  it('restricts to one topic for the practice after a study lesson', () => {
    const inTopic = allQuestions.filter((question) => question.topicId === 'anchoring').map((question) => question.id);
    expect(inTopic.length).toBeGreaterThan(0);
    const matches = filterQuestions(allQuestions, { tags: [], search: '', topicId: 'anchoring' }, topics);
    expect(matches.map((question) => question.id)).toEqual(inTopic);
  });

  it('applies tags and search only within a restricted topic', () => {
    const matches = filterQuestions(allQuestions, { tags: ['give way'], search: '', topicId: 'anchoring' }, topics);
    for (const question of matches) expect(question.topicId).toBe('anchoring');
  });

  it('browses Local waters by region tag and by area name, like any other area', () => {
    const localTopics = topics.filter((topic) => topic.area === LOCAL_WATERS_AREA);
    const regionTags = { 'local-moreton-bay-brisbane': 'moreton bay and brisbane', 'local-gold-coast': 'gold coast', 'local-sunshine-coast': 'sunshine coast' };
    expect(localTopics.map((topic) => topic.id)).toEqual(Object.keys(regionTags));
    for (const [topicId, tag] of Object.entries(regionTags)) {
      const inTopic = allQuestions.filter((question) => question.topicId === topicId).map((question) => question.id);
      const byTag = filterQuestions(allQuestions, { tags: [tag], search: '' }, topics).map((question) => question.id);
      expect(byTag, tag).toEqual(inTopic);
    }
    const localIds = allQuestions
      .filter((question) => localTopics.some((topic) => topic.id === question.topicId))
      .map((question) => question.id);
    const byArea = filterQuestions(allQuestions, { tags: [], search: 'local waters' }, topics).map((question) => question.id);
    expect(byArea).toEqual(expect.arrayContaining(localIds));
  });
});

describe('isFilterEmpty', () => {
  it('treats null, no tags and blank search as empty', () => {
    expect(isFilterEmpty(null)).toBe(true);
    expect(isFilterEmpty({ tags: [], search: '' })).toBe(true);
    expect(isFilterEmpty({ tags: [], search: '  ' })).toBe(true);
    expect(isFilterEmpty({ tags: ['speed limits'], search: '' })).toBe(false);
    expect(isFilterEmpty({ tags: [], search: 'anchor' })).toBe(false);
    expect(isFilterEmpty({ tags: [], search: '', topicId: 'anchoring' })).toBe(false);
  });
});
