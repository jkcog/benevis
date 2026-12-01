// Progress persistence, shared across benevis's two practice modes and
// readable by the Persian Learning Center gateway site.
//
// Shape (exact key and shape matter - the gateway reads this directly):
//   { [itemId]: { attempts: number, bestScore: number, mastered: boolean } }
//
// itemId is namespaced by the caller, e.g. "write:letter:ب" or "type:کتاب",
// so handwriting and typing progress can share the same store without
// colliding.

export const PROGRESS_KEY = 'benevis_progress';

// A score (0..1) at or above this marks an item as mastered.
export const MASTERY_THRESHOLD = 0.85;

const emptyEntry = () => ({ attempts: 0, bestScore: 0, mastered: false });

/** Reads the whole progress store from localStorage. Never throws. */
export const loadProgress = () => {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

/** Writes the whole progress store to localStorage. Never throws. */
export const saveProgress = (progress) => {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Storage can be unavailable (private mode, quota, disabled) - progress
    // just doesn't persist for this session.
  }
};

/**
 * Records one attempt at `itemId` with the given `score` (0..1) on top of
 * whatever progress is currently stored, and persists the result.
 * Returns the updated store so callers can use it straight away.
 */
export const recordAttempt = (itemId, score, { threshold = MASTERY_THRESHOLD } = {}) => {
  const progress = loadProgress();
  const prev = progress[itemId] || emptyEntry();
  const clamped = Math.max(0, Math.min(1, score));
  const bestScore = Math.max(prev.bestScore, clamped);
  const next = {
    attempts: prev.attempts + 1,
    bestScore,
    mastered: prev.mastered || bestScore >= threshold,
  };
  const updated = { ...progress, [itemId]: next };
  saveProgress(updated);
  return updated;
};

/** Reads one item's progress, or a fresh zeroed entry if it has none yet. */
export const getItemProgress = (itemId) => {
  const progress = loadProgress();
  return progress[itemId] || emptyEntry();
};
