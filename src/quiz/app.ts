/**
 * The quiz: a study path of short lessons to work through before practice,
 * a continuous practice stream over the question bank, a mock test mode
 * shaped like the real BoatSafe knowledge assessment (multiple choice, no
 * feedback until the end, aiming for every answer correct), and a
 * read-only practical day page for the on-water assessments.
 */

import '../style.css';
import { renderScene } from '../render/renderScene.ts';
import { allQuestions } from './bank/index.ts';
import { topics } from './topics.ts';
import { TAG_VOCABULARY } from './tags.ts';
import { filterQuestions, isFilterEmpty, type QuestionFilter } from './filter.ts';
import { validateBank } from './validateQuestion.ts';
import type { Citation, Question } from './model.ts';
import {
  addNewQuestions, applyAnswer, currentQuestionId, newPass, type QueueState, removeQuestions, shuffled,
} from './selection.ts';
import {
  emptyProgress, isMastered, isMistake, loadProgress, loadSession, loadStudied, markStudied,
  masteredCount, recordAnswer, saveProgress, saveSession, saveStudied,
} from './progress.ts';
import { earnedAwards, newAwards, type Award } from './awards.ts';
import { repositoryUrl } from './config.ts';
import { sharedQuestionId, shareUrl } from './shareLink.ts';
import { PRACTICAL_DAY } from './practicalDay.ts';
import { nextLesson, STUDY_PATH } from './studyPath.ts';
import {
  composeForm, formSize, MOCK_TEST_FORMS, type MockTestForm, REAL_TEST_MINUTES, reviewEntry, unavailableReason,
} from './mockTest.ts';
import {
  clearMockTestSession, loadMockTestSession, type MockTestSession, saveMockTestSession,
} from './mockTestSession.ts';

const questions = allQuestions;
const questionsById = new Map(questions.map((question) => [question.id, question]));
const allIds = questions.map((question) => question.id);
const topicsById = new Map(topics.map((topic) => [topic.id, topic]));

const bankErrors = validateBank(questions, topics);
if (bankErrors.length > 0) console.error('Question bank validation failed', bankErrors);

/** The questions a filter selects, before mastered ones are removed. */
const selectionFor = (filter: QuestionFilter | null): Question[] =>
  isFilterEmpty(filter) ? questions : filterQuestions(questions, filter!, topics, progress);

/**
 * The practice pool: the selection minus mastered questions, which never
 * reappear regardless of filters (one mastered in a mock test also leaves
 * the waiting queue, see dropFromPractice). If everything selected is
 * mastered, fall back to the whole selection so there is always something
 * to practise.
 */
const poolFor = (filter: QuestionFilter | null): string[] => {
  const selection = selectionFor(filter);
  const unmastered = selection.filter((question) => !isMastered(progress, question.id));
  return (unmastered.length > 0 ? unmastered : selection).map((question) => question.id);
};

/** Weak questions first, then unseen, when a fresh pass is dealt. */
const passPriority = () => ({
  isWrong: (id: string) => progress.questions[id]?.lastResult === 'wrong',
  isUnseen: (id: string) => progress.questions[id] === undefined,
});

const questionIdsByTag = new Map<string, string[]>();
for (const question of questions) {
  for (const tag of question.tags ?? []) {
    questionIdsByTag.set(tag, [...(questionIdsByTag.get(tag) ?? []), question.id]);
  }
}

const questionIdsByTopic = new Map<string, string[]>();
for (const question of questions) {
  questionIdsByTopic.set(question.topicId, [...(questionIdsByTopic.get(question.topicId) ?? []), question.id]);
}

let progress = loadProgress(localStorage);
let studied = loadStudied(localStorage);
const storedSession = loadSession(localStorage, allIds);
let currentFilter: QuestionFilter | null = storedSession?.filter ?? null;
if (isFilterEmpty(currentFilter)) currentFilter = null;
let poolIds = poolFor(currentFilter);
let queueState: QueueState = storedSession ?? newPass(poolIds, Math.random, 1, passPriority());
// Questions added to the bank since the session was saved join this pass
// straight after the current question, within the session's selection, and
// the result is saved. A session saved before the bank was recorded with it
// restores as it was.
if (storedSession?.bankIds !== undefined) {
  queueState = addNewQuestions(storedSession, poolIds, storedSession.bankIds, Math.random);
  persistSession(queueState);
}

// A shared link (#q=<id>) opens straight to that question, ahead of the rest,
// even if it is filtered out or already mastered. It replaces the stored
// session with a fresh whole-bank one, saved straight away, and drops any
// stored mock test. The hash is then removed from the address bar (keeping
// the path and query string), so the link applies once and a reload
// continues the session it started. An unknown id is ignored, but its hash
// is removed too.
const sharedId = sharedQuestionId(window.location.hash);
if (sharedId !== null) {
  history.replaceState(history.state, '', `${window.location.pathname}${window.location.search}`);
  if (questionsById.has(sharedId)) {
    currentFilter = null;
    poolIds = poolFor(null);
    const rest = shuffled(poolIds.filter((id) => id !== sharedId), Math.random);
    queueState = { queue: [sharedId, ...rest], pass: 1 };
    persistSession(queueState);
    clearMockTestSession(localStorage);
  }
}

/** Set when the current question has been answered; cleared on advance. */
let pendingNextState: QueueState | null = null;

// A mock test stored before a reload resumes at its next question, or, if
// every question was answered, shows its result and review again.
const storedTest = loadMockTestSession(localStorage, allIds);

/** Active mock test, or null while practising (and on the result screen). */
let testState: MockTestSession | null =
  storedTest !== null && storedTest.index < storedTest.ids.length ? storedTest : null;

/** The selection being assembled in the browse panel, before practising. */
const draft: QuestionFilter = {
  tags: [...(currentFilter?.tags ?? [])],
  search: currentFilter?.search ?? '',
};

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <header class="quiz-header">
    <h1>Queensland Water Rules</h1>
    <div class="header-side">
      <p class="stats" id="stats"></p>
      <button class="header-link" id="study-toggle" type="button">Study</button>
      <button class="header-link" id="browse-toggle" type="button">Browse</button>
      <button class="header-link" id="awards-toggle" type="button">Awards</button>
      <button class="header-link" id="practical-toggle" type="button">Practical day</button>
      <button class="header-link" id="mock-test" type="button">Mock test</button>
      <button class="header-link" id="clear-pool" type="button" title="Practice all questions" hidden>All</button>
      <button class="header-link" id="reset" type="button">Reset progress</button>
    </div>
  </header>
  <section class="study" id="study" hidden></section>
  <section class="browse" id="browse" hidden>
    <input
      class="search" id="search" type="search"
      placeholder="Search questions, e.g. cardinal mark"
    />
    <div class="tag-picker" id="tag-picker"></div>
    <p class="browse-count" id="browse-count"></p>
    <ul class="results" id="results"></ul>
    <div class="browse-actions">
      <button class="header-link" id="practice-mistakes" type="button"></button>
      <button class="next" id="practice-selection" type="button">Practice this selection</button>
    </div>
  </section>
  <section class="awards" id="awards" hidden></section>
  <section class="practical" id="practical" hidden></section>
  <section class="mock-picker" id="mock-picker" hidden>
    <h2>Mock test form</h2>
    <div class="form-options" id="form-options"></div>
  </section>
  <div class="toasts" id="toasts"></div>
  <main class="quiz">
    <figure class="scene" id="scene-frame">
      <div id="scene"></div>
      <button class="play" id="play" type="button" hidden>Replay</button>
    </figure>
    <section class="panel">
      <div class="panel-head">
        <p class="topic" id="topic"></p>
        <button class="share-link" id="share" type="button" title="Copy a link to this question">Share</button>
      </div>
      <p class="tags" id="tags"></p>
      <h2 class="question" id="question"></h2>
      <div class="options" id="options"></div>
      <div class="feedback" id="feedback" hidden>
        <p class="verdict" id="verdict"></p>
        <p class="explanation" id="explanation"></p>
        <p class="citations-label">Rules tested:</p>
        <ul class="citations" id="citations"></ul>
        <div class="actions">
          <a class="flag" id="flag" target="_blank" rel="noreferrer" hidden>Flag this question</a>
          <button class="next" id="next">Next question</button>
        </div>
      </div>
      <div class="test-results" id="test-results" hidden></div>
    </section>
  </main>
`;

const elements = {
  stats: document.querySelector<HTMLParagraphElement>('#stats')!,
  studyToggle: document.querySelector<HTMLButtonElement>('#study-toggle')!,
  studyPanel: document.querySelector<HTMLElement>('#study')!,
  browseToggle: document.querySelector<HTMLButtonElement>('#browse-toggle')!,
  clearPool: document.querySelector<HTMLButtonElement>('#clear-pool')!,
  reset: document.querySelector<HTMLButtonElement>('#reset')!,
  browse: document.querySelector<HTMLElement>('#browse')!,
  awardsToggle: document.querySelector<HTMLButtonElement>('#awards-toggle')!,
  awardsPanel: document.querySelector<HTMLElement>('#awards')!,
  practicalToggle: document.querySelector<HTMLButtonElement>('#practical-toggle')!,
  practicalPanel: document.querySelector<HTMLElement>('#practical')!,
  mockTest: document.querySelector<HTMLButtonElement>('#mock-test')!,
  mockPicker: document.querySelector<HTMLElement>('#mock-picker')!,
  formOptions: document.querySelector<HTMLDivElement>('#form-options')!,
  practiceMistakes: document.querySelector<HTMLButtonElement>('#practice-mistakes')!,
  toasts: document.querySelector<HTMLDivElement>('#toasts')!,
  search: document.querySelector<HTMLInputElement>('#search')!,
  tagPicker: document.querySelector<HTMLDivElement>('#tag-picker')!,
  browseCount: document.querySelector<HTMLParagraphElement>('#browse-count')!,
  results: document.querySelector<HTMLUListElement>('#results')!,
  practiceSelection: document.querySelector<HTMLButtonElement>('#practice-selection')!,
  scene: document.querySelector<HTMLElement>('#scene')!,
  sceneFrame: document.querySelector<HTMLElement>('#scene-frame')!,
  play: document.querySelector<HTMLButtonElement>('#play')!,
  topic: document.querySelector<HTMLParagraphElement>('#topic')!,
  share: document.querySelector<HTMLButtonElement>('#share')!,
  tags: document.querySelector<HTMLParagraphElement>('#tags')!,
  question: document.querySelector<HTMLHeadingElement>('#question')!,
  options: document.querySelector<HTMLDivElement>('#options')!,
  feedback: document.querySelector<HTMLDivElement>('#feedback')!,
  verdict: document.querySelector<HTMLParagraphElement>('#verdict')!,
  explanation: document.querySelector<HTMLParagraphElement>('#explanation')!,
  citations: document.querySelector<HTMLUListElement>('#citations')!,
  flag: document.querySelector<HTMLAnchorElement>('#flag')!,
  next: document.querySelector<HTMLButtonElement>('#next')!,
  testResults: document.querySelector<HTMLDivElement>('#test-results')!,
};

/** Fill a list with one link per citation, each opening in a new tab. */
function renderCitationLinks(list: HTMLUListElement, citations: readonly Citation[]): void {
  list.innerHTML = '';
  for (const citation of citations) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = citation.url;
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.textContent = citation.reference;
    item.append(link);
    list.append(item);
  }
}

function flagUrl(question: Question): string | null {
  if (repositoryUrl === null) return null;
  const title = `Question flag: ${question.id}`;
  const body = [
    `Question: ${question.question}`,
    '',
    'Cited rules:',
    ...question.citations.map((citation) => `- ${citation.reference} (${citation.url})`),
    '',
    'What seems wrong with this question?',
    '',
  ].join('\n');
  return `${repositoryUrl}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

/** A brief, self-dismissing toast (reused for award and share confirmations). */
function showToast(message: string): void {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  elements.toasts.append(toast);
  window.setTimeout(() => toast.classList.add('fading'), 2400);
  window.setTimeout(() => toast.remove(), 3200);
}

function persistSession(state: QueueState): void {
  saveSession(localStorage, { ...state, filter: currentFilter, bankIds: allIds });
}

/**
 * Take a question a mock test answer has just mastered out of the waiting
 * practice queue and save it, so practice after the test, or after a
 * reload, never deals it. If that empties the queue, practice rolls over
 * into a fresh pass over the current selection, as when a pass runs out.
 */
function dropFromPractice(questionId: string): void {
  if (!queueState.queue.includes(questionId)) return;
  queueState = removeQuestions(queueState, [questionId]);
  if (queueState.queue.length === 0) {
    poolIds = poolFor(currentFilter);
    queueState = newPass(poolIds, Math.random, queueState.pass + 1, passPriority());
  }
  persistSession(queueState);
}

function renderStats(): void {
  if (testState !== null) {
    elements.stats.textContent = `Question ${Math.min(testState.index + 1, testState.ids.length)} of ${testState.ids.length}`;
    elements.clearPool.hidden = true;
    return;
  }
  // Count over the whole selection (mastered included) so progress climbs to
  // 100% even though the practice pool drops mastered questions.
  const selection = selectionFor(currentFilter).map((question) => question.id);
  const mastered = masteredCount(progress, selection);
  elements.stats.textContent = currentFilter
    ? `Mastered ${mastered} of ${selection.length} selected`
    : `Mastered ${mastered} of ${selection.length}`;
  elements.clearPool.hidden = currentFilter === null;
}

// ---- Browse panel ----------------------------------------------------------

function tagMastery(tag: string): string {
  const ids = questionIdsByTag.get(tag) ?? [];
  if (ids.length === 0) return '';
  return ` ${Math.round((masteredCount(progress, ids) / ids.length) * 100)}%`;
}

function refreshTagChips(): void {
  for (const chip of elements.tagPicker.querySelectorAll<HTMLButtonElement>('.tag')) {
    const tag = chip.dataset.tag!;
    chip.querySelector('.tag-mastery')!.textContent = tagMastery(tag);
  }
}

for (const tag of TAG_VOCABULARY) {
  const chip = document.createElement('button');
  chip.className = 'tag selectable';
  chip.type = 'button';
  chip.dataset.tag = tag;
  chip.innerHTML = '<span></span><span class="tag-mastery"></span>';
  chip.querySelector('span')!.textContent = tag;
  chip.classList.toggle('selected', draft.tags.includes(tag));
  chip.addEventListener('click', () => {
    const index = draft.tags.indexOf(tag);
    if (index >= 0) draft.tags.splice(index, 1);
    else draft.tags.push(tag);
    chip.classList.toggle('selected', index < 0);
    renderBrowseResults();
  });
  elements.tagPicker.append(chip);
}
refreshTagChips();
elements.search.value = draft.search;

/** Show the drafted tags, and only those, as selected in the tag picker. */
function showDraftTags(): void {
  for (const chip of elements.tagPicker.querySelectorAll<HTMLButtonElement>('.tag')) {
    chip.classList.toggle('selected', draft.tags.includes(chip.dataset.tag!));
  }
}

function refreshMistakesButton(): void {
  const count = allIds.filter((id) => isMistake(progress, id)).length;
  elements.practiceMistakes.textContent = `Practice my mistakes (${count})`;
  elements.practiceMistakes.disabled = count === 0;
}
refreshMistakesButton();

/**
 * Practise a fresh pass of what a restriction selects (my mistakes, or one
 * study lesson's topic), clearing any tags or search drafted in Browse.
 */
function startRestrictedPractice(filter: QuestionFilter): void {
  endTest();
  draft.tags.length = 0;
  draft.search = '';
  elements.search.value = '';
  showDraftTags();
  currentFilter = filter;
  poolIds = poolFor(currentFilter);
  if (poolIds.length === 0) return;
  queueState = newPass(poolIds, Math.random, 1, passPriority());
  persistSession(queueState);
  elements.browse.hidden = true;
  elements.studyPanel.hidden = true;
  renderQuestion();
  window.scrollTo({ top: 0 });
}

elements.practiceMistakes.addEventListener('click', () => {
  startRestrictedPractice({ tags: [], search: '', mistakesOnly: true });
});

const FORM_FIELDS = 'input, select, textarea';
const CONTROLS = `button, a[href], ${FORM_FIELDS}`;

// Keyboard: 1-4 answer in display order and P replays, unless focus is in a
// form field. While feedback shows, Enter advances only from the Next
// question button or from no control at all (such as the page body). On any
// other button, link or field, Enter is left alone so it activates that control.
document.addEventListener('keydown', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest(FORM_FIELDS)) return;
  if (event.key >= '1' && event.key <= '4') {
    const buttons = elements.options.querySelectorAll<HTMLButtonElement>('.option');
    buttons[Number(event.key) - 1]?.click();
  } else if (event.key === 'Enter' && !elements.feedback.hidden) {
    const control = target?.closest(CONTROLS);
    if (control && control !== elements.next) return;
    event.preventDefault();
    elements.next.click();
  } else if (event.key.toLowerCase() === 'p' && !elements.play.hidden) {
    elements.play.click();
  }
});

// ---- Study path ------------------------------------------------------------

/** The lesson open in the study panel and the key point showing, or null for the path. */
let openLesson: { index: number; point: number } | null = null;

function renderStudyPanel(): void {
  elements.studyPanel.innerHTML = '';
  if (openLesson === null) renderStudyPath();
  else renderLesson(openLesson.index, openLesson.point);
}

/** Show a lesson's key point; reaching the last one marks the lesson studied. */
function showLessonPoint(index: number, point: number): void {
  const lesson = STUDY_PATH[index];
  openLesson = { index, point };
  if (point === lesson.points.length - 1 && !studied.includes(lesson.topicId)) {
    studied = markStudied(studied, lesson.topicId);
    saveStudied(localStorage, studied);
  }
  renderStudyPanel();
}

function studyLink(label: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = 'study-link';
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

/** The path: every lesson in study order, with the next one to study up front. */
function renderStudyPath(): void {
  const heading = document.createElement('h2');
  heading.textContent = 'Study path';
  const studiedCount = STUDY_PATH.filter((lesson) => studied.includes(lesson.topicId)).length;
  const summary = document.createElement('p');
  summary.className = 'study-status';
  summary.textContent = `Studied ${studiedCount} of ${STUDY_PATH.length} lessons`;
  elements.studyPanel.append(heading, summary);

  const next = nextLesson(STUDY_PATH, studied);
  if (next !== null) {
    const nextIndex = STUDY_PATH.indexOf(next);
    const button = document.createElement('button');
    button.className = 'next study-continue';
    button.type = 'button';
    button.textContent = `Next lesson: ${topicsById.get(next.topicId)!.title}`;
    button.addEventListener('click', () => showLessonPoint(nextIndex, 0));
    elements.studyPanel.append(button);
  }

  const list = document.createElement('ol');
  list.className = 'lesson-list';
  STUDY_PATH.forEach((lesson, index) => {
    const ids = questionIdsByTopic.get(lesson.topicId) ?? [];
    const isStudied = studied.includes(lesson.topicId);
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.className = 'lesson-option';
    button.type = 'button';
    button.classList.toggle('studied', isStudied);
    button.innerHTML = '<span class="lesson-name"></span><span class="lesson-detail"></span>';
    button.querySelector('.lesson-name')!.textContent = `${index + 1}. ${topicsById.get(lesson.topicId)!.title}`;
    button.querySelector('.lesson-detail')!.textContent = [
      isStudied ? 'Studied' : `${lesson.points.length} key points`,
      `${masteredCount(progress, ids)} of ${ids.length} questions mastered`,
    ].join(' - ');
    button.addEventListener('click', () => showLessonPoint(index, 0));
    item.append(button);
    list.append(item);
  });
  elements.studyPanel.append(list);
}

/** One lesson, one key point at a time, ending with practice of its topic. */
function renderLesson(index: number, point: number): void {
  const lesson = STUDY_PATH[index];
  const topic = topicsById.get(lesson.topicId)!;
  const keyPoint = lesson.points[point];
  const isLast = point === lesson.points.length - 1;

  const top = document.createElement('div');
  top.className = 'study-top';
  const position = document.createElement('p');
  position.className = 'study-status';
  position.textContent = `Lesson ${index + 1} of ${STUDY_PATH.length} - key point ${point + 1} of ${lesson.points.length}`;
  top.append(studyLink('All lessons', () => {
    openLesson = null;
    renderStudyPanel();
  }), position);

  const heading = document.createElement('h2');
  heading.textContent = topic.title;

  const card = document.createElement('div');
  card.className = 'key-point';
  const text = document.createElement('p');
  text.className = 'key-point-text';
  text.textContent = keyPoint.text;
  const source = document.createElement('p');
  source.className = 'key-point-source';
  source.textContent = keyPoint.source;
  card.append(text, source);

  const actions = document.createElement('div');
  actions.className = 'study-actions';
  const back = studyLink('Back', () => showLessonPoint(index, point - 1));
  back.disabled = point === 0;
  actions.append(back);
  if (!isLast) {
    const next = document.createElement('button');
    next.className = 'next';
    next.type = 'button';
    next.textContent = 'Next key point';
    next.addEventListener('click', () => showLessonPoint(index, point + 1));
    actions.append(next);
  } else {
    if (index + 1 < STUDY_PATH.length) {
      actions.append(studyLink('Next lesson', () => showLessonPoint(index + 1, 0)));
    }
    const count = questionIdsByTopic.get(lesson.topicId)?.length ?? 0;
    const practise = document.createElement('button');
    practise.className = 'next';
    practise.type = 'button';
    practise.textContent = `Practice these ${count} question${count === 1 ? '' : 's'}`;
    practise.addEventListener('click', () => {
      // Study reopens on the path, with the next lesson up front.
      openLesson = null;
      startRestrictedPractice({ tags: [], search: '', topicId: lesson.topicId });
    });
    actions.append(practise);
  }

  elements.studyPanel.append(top, heading, card, actions);
}

elements.studyToggle.addEventListener('click', () => {
  elements.studyPanel.hidden = !elements.studyPanel.hidden;
  if (!elements.studyPanel.hidden) {
    elements.browse.hidden = true;
    elements.awardsPanel.hidden = true;
    elements.practicalPanel.hidden = true;
    elements.mockPicker.hidden = true;
    renderStudyPanel();
  }
});

// ---- Awards ----------------------------------------------------------------

const TIER_LABELS = { bronze: 'Bronze', silver: 'Silver', gold: 'Gold', milestone: '★' } as const;

function renderAwardsPanel(): void {
  const awards = earnedAwards(progress, questions, topics);
  const mastered = masteredCount(progress, allIds);
  const overallPercent = Math.round((mastered / allIds.length) * 100);

  const areaRows = [...new Set(topics.map((topic) => topic.area))].map((area) => {
    const ids = questions
      .filter((question) => topicsById.get(question.topicId)?.area === area)
      .map((question) => question.id);
    const percent = ids.length === 0 ? 0 : Math.round((masteredCount(progress, ids) / ids.length) * 100);
    return `<div class="coverage-row"><span class="coverage-name"></span>
      <span class="coverage-bar"><span class="coverage-fill" style="width: ${percent}%"></span></span>
      <span class="coverage-percent">${percent}%</span></div>`;
  });

  elements.awardsPanel.innerHTML = `
    <h2>Knowledge coverage</h2>
    <p class="coverage-summary">You have mastered ${mastered} of ${allIds.length} questions (${overallPercent}%).
       Best streak: ${progress.bestStreak ?? 0}.</p>
    <div class="coverage" id="coverage"></div>
    <h2>Awards (${awards.length})</h2>
    <div class="award-grid" id="award-grid"></div>
  `;
  const coverage = elements.awardsPanel.querySelector('#coverage')!;
  const areas = [...new Set(topics.map((topic) => topic.area))];
  coverage.innerHTML = areaRows.join('');
  coverage.querySelectorAll('.coverage-name').forEach((node, index) => {
    node.textContent = areas[index];
  });
  const grid = elements.awardsPanel.querySelector('#award-grid')!;
  if (awards.length === 0) {
    grid.innerHTML = '<p class="coverage-summary">No awards yet - they arrive as you master tags, areas and streaks.</p>';
  }
  for (const award of awards) {
    const chip = document.createElement('span');
    chip.className = `award award-${award.tier}`;
    chip.title = award.detail;
    chip.textContent = award.tier === 'milestone'
      ? award.title
      : `${award.title} - ${TIER_LABELS[award.tier]}`;
    grid.append(chip);
  }
}

function showAwardToasts(awards: Award[]): void {
  for (const award of awards) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = award.tier === 'milestone'
      ? `Award earned: ${award.title}`
      : `Award earned: ${award.title} - ${TIER_LABELS[award.tier]}`;
    elements.toasts.append(toast);
    window.setTimeout(() => toast.classList.add('fading'), 3200);
    window.setTimeout(() => toast.remove(), 4000);
  }
}

elements.awardsToggle.addEventListener('click', () => {
  elements.awardsPanel.hidden = !elements.awardsPanel.hidden;
  if (!elements.awardsPanel.hidden) {
    elements.studyPanel.hidden = true;
    elements.browse.hidden = true;
    elements.practicalPanel.hidden = true;
    elements.mockPicker.hidden = true;
    renderAwardsPanel();
  }
});

function renderBrowseResults(): void {
  draft.search = elements.search.value;
  const matches = filterQuestions(questions, draft, topics);
  elements.browseCount.textContent = `${matches.length} matching question${matches.length === 1 ? '' : 's'}`;
  elements.practiceSelection.disabled = matches.length === 0;
  elements.results.innerHTML = '';
  for (const question of matches.slice(0, 60)) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    const topic = topicsById.get(question.topicId);
    const snippet = question.question.length > 110
      ? `${question.question.slice(0, 110)}...`
      : question.question;
    button.innerHTML = `<span class="result-text"></span><span class="result-topic"></span>`;
    button.querySelector('.result-text')!.textContent = snippet;
    button.querySelector('.result-topic')!.textContent = topic ? `${topic.area} - ${topic.title}` : '';
    button.addEventListener('click', () => startSelection(question.id));
    item.append(button);
    elements.results.append(item);
  }
  if (matches.length > 60) {
    const more = document.createElement('li');
    more.className = 'results-more';
    more.textContent = `...and ${matches.length - 60} more`;
    elements.results.append(more);
  }
}

/** Begin practising the drafted selection, optionally with a chosen first question. */
function startSelection(firstQuestionId?: string): void {
  endTest();
  currentFilter = isFilterEmpty(draft) ? null : { tags: [...draft.tags], search: draft.search };
  poolIds = poolFor(currentFilter);
  if (poolIds.length === 0) return;
  const rest = shuffled(poolIds.filter((id) => id !== firstQuestionId), Math.random);
  queueState = {
    queue: firstQuestionId ? [firstQuestionId, ...rest] : rest,
    pass: 1,
  };
  persistSession(queueState);
  elements.browse.hidden = true;
  renderQuestion();
  window.scrollTo({ top: 0 });
}

function clearSelection(): void {
  currentFilter = null;
  draft.tags.length = 0;
  draft.search = '';
  elements.search.value = '';
  showDraftTags();
  poolIds = poolFor(null);
  queueState = newPass(poolIds, Math.random, 1, passPriority());
  persistSession(queueState);
  elements.browse.hidden = true;
  renderQuestion();
}

elements.browseToggle.addEventListener('click', () => {
  elements.browse.hidden = !elements.browse.hidden;
  if (!elements.browse.hidden) {
    elements.studyPanel.hidden = true;
    elements.awardsPanel.hidden = true;
    elements.practicalPanel.hidden = true;
    elements.mockPicker.hidden = true;
    refreshTagChips();
    renderBrowseResults();
    elements.search.focus();
  }
});
elements.search.addEventListener('input', renderBrowseResults);
elements.practiceSelection.addEventListener('click', () => startSelection());
elements.clearPool.addEventListener('click', clearSelection);

// ---- Practical day ---------------------------------------------------------

/** The read-only practical day page, built once from static content. */
function renderPracticalPanel(): void {
  for (const section of PRACTICAL_DAY) {
    const block = document.createElement('div');
    block.className = 'practical-section';
    const heading = document.createElement('h2');
    heading.textContent = section.title;
    block.append(heading);
    for (const group of section.groups) {
      const groupHeading = document.createElement('h3');
      groupHeading.textContent = group.title;
      const list = document.createElement('ul');
      list.className = 'practical-items';
      for (const item of group.items) {
        const entry = document.createElement('li');
        const text = document.createElement('span');
        text.className = 'practical-text';
        text.textContent = item.text;
        const source = document.createElement('span');
        source.className = 'practical-source';
        source.textContent = item.source;
        entry.append(text, source);
        list.append(entry);
      }
      block.append(groupHeading, list);
    }
    elements.practicalPanel.append(block);
  }
}
renderPracticalPanel();

elements.practicalToggle.addEventListener('click', () => {
  elements.practicalPanel.hidden = !elements.practicalPanel.hidden;
  if (!elements.practicalPanel.hidden) {
    elements.studyPanel.hidden = true;
    elements.browse.hidden = true;
    elements.awardsPanel.hidden = true;
    elements.mockPicker.hidden = true;
  }
});

// ---- Mock test -------------------------------------------------------------

/**
 * The form picker, built once: a form whose pool is too small shows as
 * unavailable with the reason until the bank holds enough questions for it.
 */
for (const form of MOCK_TEST_FORMS) {
  const reason = unavailableReason(form, questions);
  const button = document.createElement('button');
  button.className = 'form-option';
  button.type = 'button';
  button.disabled = reason !== null;
  button.innerHTML = '<span class="form-name"></span><span class="form-detail"></span>';
  button.querySelector('.form-name')!.textContent = form.name;
  button.querySelector('.form-detail')!.textContent = reason === null
    ? `${formSize(form)} questions`
    : `${formSize(form)} questions - not yet available`;
  if (reason !== null) {
    const note = document.createElement('span');
    note.className = 'form-reason';
    note.textContent = reason;
    button.append(note);
  }
  button.addEventListener('click', () => startTest(form));
  elements.formOptions.append(button);
}

function startTest(form: MockTestForm): void {
  // A practice question answered but not yet moved past counts as done, so
  // practice resumes at the next question once the test is over.
  if (pendingNextState !== null) queueState = pendingNextState;
  testState = {
    form, ids: composeForm(form, questions, topics, Math.random), index: 0, wrongIds: [], startedAt: Date.now(),
  };
  saveMockTestSession(localStorage, testState);
  elements.studyPanel.hidden = true;
  elements.browse.hidden = true;
  elements.awardsPanel.hidden = true;
  elements.practicalPanel.hidden = true;
  elements.mockPicker.hidden = true;
  elements.mockTest.textContent = 'Exit test';
  elements.testResults.hidden = true;
  renderQuestion();
  window.scrollTo({ top: 0 });
}

function endTest(): void {
  if (testState === null) return;
  testState = null;
  elements.mockTest.textContent = 'Mock test';
  elements.testResults.hidden = true;
  elements.share.hidden = false;
}

function renderTestResults(finished: MockTestSession): void {
  const total = finished.ids.length;
  const wrong = finished.wrongIds;
  const scored = total - wrong.length;
  currentQuestion = null;
  elements.scene.innerHTML = '';
  elements.play.hidden = true;
  elements.topic.textContent = `Mock test result - ${finished.form.name}`;
  elements.share.hidden = true;
  elements.tags.innerHTML = '';
  elements.question.textContent = wrong.length === 0
    ? `${scored} of ${total} correct. You would have passed this one.`
    : `${scored} of ${total} correct.`;
  elements.options.innerHTML = '';
  elements.feedback.hidden = true;

  const note = document.createElement('p');
  note.className = 'test-note';
  note.textContent = 'The real BoatSafe assessment requires every answer correct: anything you miss is retrained and retested on the day.';
  elements.testResults.innerHTML = '';
  elements.testResults.append(note);

  // Wall-clock time from start to last answer, so it includes any time the
  // app was closed mid-test. A test saved before times were recorded has none.
  const { startedAt, finishedAt } = finished;
  if (startedAt !== undefined && finishedAt !== undefined) {
    const minutes = Math.max(1, Math.ceil((finishedAt - startedAt) / 60000));
    const time = document.createElement('p');
    time.className = 'test-time';
    time.textContent = `Took ${minutes} minute${minutes === 1 ? '' : 's'}. The real test allows ${REAL_TEST_MINUTES} minutes.`;
    elements.testResults.append(time);
  }

  if (wrong.length > 0) {
    const list = document.createElement('ul');
    list.className = 'test-misses';
    for (const id of wrong) {
      const entry = reviewEntry(questionsById.get(id)!);
      const item = document.createElement('li');
      const text = document.createElement('p');
      text.className = 'test-miss-question';
      text.textContent = entry.question;
      const answer = document.createElement('p');
      answer.className = 'test-miss-answer';
      answer.textContent = `Correct answer: ${entry.correctAnswer}`;
      const why = document.createElement('p');
      why.className = 'test-miss-explanation';
      why.textContent = entry.explanation;
      const rulesLabel = document.createElement('p');
      rulesLabel.className = 'citations-label';
      rulesLabel.textContent = 'Rules tested:';
      const rules = document.createElement('ul');
      rules.className = 'citations';
      renderCitationLinks(rules, entry.citations);
      item.append(text, answer, why, rulesLabel, rules);
      list.append(item);
    }
    elements.testResults.append(list);

    const retry = document.createElement('button');
    retry.className = 'next';
    retry.type = 'button';
    retry.textContent = `Practice these ${wrong.length} question${wrong.length === 1 ? '' : 's'}`;
    retry.addEventListener('click', () => {
      endTest();
      currentFilter = null;
      queueState = { queue: shuffled(wrong, Math.random), pass: 1 };
      persistSession(queueState);
      renderQuestion();
      window.scrollTo({ top: 0 });
    });
    elements.testResults.append(retry);
  }

  const done = document.createElement('button');
  done.className = 'header-link';
  done.type = 'button';
  done.textContent = 'Back to practice';
  done.addEventListener('click', () => {
    endTest();
    renderQuestion();
    window.scrollTo({ top: 0 });
  });
  elements.testResults.append(done);
  elements.testResults.hidden = false;
  renderStats();
}

elements.mockTest.addEventListener('click', () => {
  if (testState !== null) {
    endTest();
    renderQuestion();
    return;
  }
  elements.mockPicker.hidden = !elements.mockPicker.hidden;
  if (!elements.mockPicker.hidden) {
    elements.studyPanel.hidden = true;
    elements.browse.hidden = true;
    elements.awardsPanel.hidden = true;
    elements.practicalPanel.hidden = true;
  }
});

// ---- Question flow ---------------------------------------------------------

let currentQuestion: Question | null = null;
let playbackEndTimer: number | undefined;

/**
 * (Re)build the scene and play its movements once. Rebuilding the DOM is
 * what makes Replay reliable: restarting a compositor-driven offset-path
 * animation by toggling a class on an SVG subtree is flaky, but fresh
 * nodes always animate (the same reason a page refresh always plays).
 */
function renderSceneFrame(): void {
  if (currentQuestion === null) return;
  window.clearTimeout(playbackEndTimer);
  elements.scene.innerHTML = renderScene(currentQuestion.scene);
  elements.sceneFrame.classList.remove('playing');
  const animated = [...elements.scene.querySelectorAll<SVGGElement>('[data-animated]')];
  elements.play.hidden = animated.length === 0;
  if (animated.length === 0) return;

  const seconds = (variable: string, style: CSSStyleDeclaration): number =>
    Number.parseFloat(style.getPropertyValue(variable)) || 0;
  const longest = Math.max(...animated.map((vessel) => {
    const style = vessel.style;
    return seconds('--drive-duration', style) + seconds('--drive-delay', style);
  }));
  requestAnimationFrame(() => {
    elements.sceneFrame.classList.add('playing');
    playbackEndTimer = window.setTimeout(
      () => elements.sceneFrame.classList.remove('playing'),
      (longest + 0.8) * 1000,
    );
  });
}

function renderQuestion(): void {
  // Practice showing means the stored mock test is over, so a reload opens practice.
  if (testState === null) clearMockTestSession(localStorage);
  // Never leave the previous question on screen: an empty practice queue
  // gets a fresh pass over the whole bank.
  if (testState === null && currentQuestionId(queueState) === null) {
    currentFilter = null;
    poolIds = poolFor(null);
    queueState = newPass(poolIds, Math.random, 1, passPriority());
    persistSession(queueState);
  }
  const questionId = testState !== null
    ? testState.ids[testState.index]
    : currentQuestionId(queueState);
  if (questionId === undefined || questionId === null) return;
  const question = questionsById.get(questionId)!;
  pendingNextState = null;

  currentQuestion = question;
  elements.testResults.hidden = true;
  renderSceneFrame();
  const topic = topicsById.get(question.topicId);
  elements.topic.textContent = testState !== null
    ? `Mock test - ${testState.form.name}`
    : topic ? `${topic.area} - ${topic.title}` : '';
  elements.share.hidden = testState !== null;
  elements.tags.innerHTML = '';
  if (testState === null) {
    for (const tag of question.tags ?? []) {
      const chip = document.createElement('button');
      chip.className = 'tag';
      chip.type = 'button';
      chip.title = `Practice '${tag}' questions`;
      chip.textContent = tag;
      chip.addEventListener('click', () => {
        draft.tags.length = 0;
        draft.tags.push(tag);
        draft.search = '';
        elements.search.value = '';
        showDraftTags();
        startSelection();
      });
      elements.tags.append(chip);
    }
  }
  elements.question.textContent = question.question;
  elements.feedback.hidden = true;
  elements.options.innerHTML = '';

  // Present the options in a random order; the bank stores the correct
  // answer first for authoring convenience.
  const order = shuffled(question.options.map((_, index) => index), Math.random);
  for (const optionIndex of order) {
    const button = document.createElement('button');
    button.className = 'option';
    button.type = 'button';
    button.dataset.optionIndex = String(optionIndex);
    button.textContent = question.options[optionIndex];
    button.addEventListener('click', () => answerChosen(question, optionIndex, button));
    elements.options.append(button);
  }
  renderStats();
}

function answerChosen(question: Question, chosenIndex: number, chosenButton: HTMLButtonElement): void {
  const correct = chosenIndex === question.correctIndex;

  if (testState !== null) {
    // Test mode: record the answer silently and move straight on, like the
    // real assessment sheet. Results and review come at the end.
    progress = recordAnswer(progress, question.id, correct);
    saveProgress(localStorage, progress);
    refreshMistakesButton();
    if (isMastered(progress, question.id)) dropFromPractice(question.id);
    if (!correct) testState.wrongIds.push(question.id);
    testState.index += 1;
    if (testState.index >= testState.ids.length) testState.finishedAt = Date.now();
    saveMockTestSession(localStorage, testState);
    if (testState.index >= testState.ids.length) {
      const finished = testState;
      testState = null;
      elements.mockTest.textContent = 'Mock test';
      renderTestResults(finished);
    } else {
      renderQuestion();
      window.scrollTo({ top: 0 });
    }
    return;
  }

  if (pendingNextState !== null) return;
  const awardsBefore = earnedAwards(progress, questions, topics);
  progress = recordAnswer(progress, question.id, correct);
  saveProgress(localStorage, progress);
  showAwardToasts(newAwards(awardsBefore, earnedAwards(progress, questions, topics)));
  refreshMistakesButton();
  // Recompute the pool so a question just mastered is gone from future passes.
  poolIds = poolFor(currentFilter);
  if (poolIds.length === 0) {
    // The restriction now selects nothing (the last mistake answered right,
    // or a stored lesson topic that no longer exists), so drop it and carry
    // on over the whole bank, as the All button does.
    if (currentFilter?.mistakesOnly === true) showToast('No mistakes left');
    currentFilter = null;
    poolIds = poolFor(null);
    pendingNextState = newPass(poolIds, Math.random, 1, passPriority());
  } else {
    pendingNextState = applyAnswer(queueState, poolIds, Math.random, correct, passPriority());
  }
  persistSession(pendingNextState);

  const buttons = [...elements.options.querySelectorAll<HTMLButtonElement>('.option')];
  for (const button of buttons) {
    button.disabled = true;
    if (Number(button.dataset.optionIndex) === question.correctIndex) {
      button.classList.add('correct');
    }
  }
  if (!correct) chosenButton.classList.add('wrong');

  elements.verdict.textContent = correct ? 'Correct' : 'Not quite';
  elements.verdict.dataset.result = correct ? 'correct' : 'wrong';
  elements.explanation.textContent = question.explanation;
  renderCitationLinks(elements.citations, question.citations);
  const flag = flagUrl(question);
  elements.flag.hidden = flag === null;
  if (flag !== null) elements.flag.href = flag;
  elements.feedback.hidden = false;
  elements.next.focus();
  renderStats();
}

elements.reset.addEventListener('click', () => {
  if (!window.confirm('Reset all progress on this device?')) return;
  endTest();
  progress = emptyProgress();
  saveProgress(localStorage, progress);
  studied = [];
  saveStudied(localStorage, studied);
  openLesson = null;
  if (!elements.studyPanel.hidden) renderStudyPanel();
  currentFilter = null;
  poolIds = poolFor(null);
  queueState = newPass(poolIds, Math.random, 1, passPriority());
  persistSession(queueState);
  refreshTagChips();
  refreshMistakesButton();
  renderStats();
  renderQuestion();
});

elements.share.addEventListener('click', () => {
  if (currentQuestion === null) return;
  const url = shareUrl(window.location.origin, window.location.pathname, currentQuestion.id);
  if (typeof navigator.share === 'function') {
    void navigator.share({ title: 'Queensland Water Rules', url }).catch(() => { /* cancelled */ });
    return;
  }
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => showToast('Link copied')).catch(() => showToast(url));
  } else {
    showToast(url);
  }
});

elements.play.addEventListener('click', renderSceneFrame);

elements.next.addEventListener('click', () => {
  if (pendingNextState === null) return;
  queueState = pendingNextState;
  renderQuestion();
  window.scrollTo({ top: 0 });
});

// A first visit, with nothing answered or studied, opens the study path
// above the first question so lessons come before practice. A shared
// question link skips it and goes straight to that question, and so does
// a stored mock test.
if (
  Object.keys(progress.questions).length === 0 && studied.length === 0
  && sharedId === null && storedTest === null
) {
  elements.studyPanel.hidden = false;
  renderStudyPanel();
}

if (testState !== null) elements.mockTest.textContent = 'Exit test';
if (storedTest !== null && testState === null) renderTestResults(storedTest);
else renderQuestion();
