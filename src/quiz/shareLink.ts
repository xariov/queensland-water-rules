/**
 * Per-question share links: a URL whose hash (#q=<id>) opens the app at
 * that question. Pure string helpers so they can be tested without a DOM;
 * the app passes in the window.location values.
 */

const SHARED_QUESTION_HASH = /^#q=(.+)$/;

/**
 * The question id encoded in a URL hash (#q=<id>), or null when the hash
 * holds no id or its percent-encoding is malformed.
 */
export function sharedQuestionId(hash: string): string | null {
  const match = SHARED_QUESTION_HASH.exec(hash);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

/** A shareable link that opens the app at a specific question. */
export function shareUrl(origin: string, pathname: string, questionId: string): string {
  return `${origin}${pathname}#q=${encodeURIComponent(questionId)}`;
}
