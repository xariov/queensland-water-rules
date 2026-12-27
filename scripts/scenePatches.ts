/**
 * Pure logic behind scripts/apply-scene-patches.ts (which does the file
 * reading and writing): applying one scene text patch, an answer-giveaway
 * fix, to one question's scene layout.
 */

import type { Question } from '../src/quiz/model.ts';
import type { CardIcon, LightsViewLayout } from '../src/scene/model.ts';

/** The scene text fields a patch can set; each applies to some layouts only. */
export interface ScenePatch {
  /** Card label; null removes it. */
  label?: string | null;
  /** Card badge; null removes it. */
  badge?: string | null;
  /** Card icon replacement. */
  icon?: CardIcon;
  /** Lights view silhouette. */
  silhouette?: NonNullable<LightsViewLayout['silhouette']>;
  /** Open water or channel distance ring labels, by ring id or '*' for every ring. */
  rings?: { id: string; label: string }[];
}

/** One entry of a patch file: the question to patch and what to set. */
export interface ScenePatchEntry {
  id: string;
  set: ScenePatch;
}

/**
 * Applies a patch to the question's scene layout in place: on a card the
 * label and badge (null removes them) and the icon, on a lights view the
 * silhouette, and on open water or a channel the labels of the distance
 * rings matched by id or '*'. Returns true if it set or removed at least
 * one field, false (leaving the question untouched) when none of the
 * patch's fields fits the layout or no distance ring matched.
 */
export function applyScenePatch(question: Question, set: ScenePatch): boolean {
  const layout = question.scene.layout;
  let changed = false;
  if (layout.kind === 'card') {
    if ('label' in set) {
      if (set.label === null) delete layout.label;
      else layout.label = set.label;
      changed = true;
    }
    if ('badge' in set) {
      if (set.badge === null) delete layout.badge;
      else layout.badge = set.badge;
      changed = true;
    }
    if (set.icon) {
      layout.icon = set.icon;
      changed = true;
    }
  }
  if (layout.kind === 'lightsView' && set.silhouette) {
    layout.silhouette = set.silhouette;
    changed = true;
  }
  if ((layout.kind === 'openWater' || layout.kind === 'channel') && set.rings) {
    for (const ringPatch of set.rings) {
      for (const feature of layout.features ?? []) {
        if (feature.kind !== 'distanceRing') continue;
        if (ringPatch.id === '*' || feature.id === ringPatch.id) {
          feature.label = ringPatch.label;
          changed = true;
        }
      }
    }
  }
  return changed;
}
