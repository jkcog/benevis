import { describe, it, expect, beforeEach } from 'vitest';
import {
  PROGRESS_KEY,
  MASTERY_THRESHOLD,
  loadProgress,
  saveProgress,
  recordAttempt,
  getItemProgress,
} from './progress';

beforeEach(() => {
  localStorage.clear();
});

describe('loadProgress', () => {
  it('returns {} when nothing is stored', () => {
    expect(loadProgress()).toEqual({});
  });

  it('returns {} rather than throwing on corrupt JSON', () => {
    localStorage.setItem(PROGRESS_KEY, '{not json');
    expect(loadProgress()).toEqual({});
  });

  it('returns {} when the stored value is not an object', () => {
    localStorage.setItem(PROGRESS_KEY, '"hello"');
    expect(loadProgress()).toEqual({});
  });

  it('round-trips through saveProgress under the exact expected key', () => {
    const data = { 'write:letter:ب': { attempts: 2, bestScore: 0.6, mastered: false } };
    saveProgress(data);
    expect(JSON.parse(localStorage.getItem(PROGRESS_KEY))).toEqual(data);
    expect(loadProgress()).toEqual(data);
  });
});

describe('getItemProgress', () => {
  it('returns a zeroed entry for an item with no history', () => {
    expect(getItemProgress('type:کتاب')).toEqual({
      attempts: 0,
      bestScore: 0,
      mastered: false,
    });
  });
});

describe('recordAttempt', () => {
  it('creates a new entry on the first attempt', () => {
    const updated = recordAttempt('write:letter:ا', 0.4);
    expect(updated['write:letter:ا']).toEqual({
      attempts: 1,
      bestScore: 0.4,
      mastered: false,
    });
  });

  it('increments attempts and keeps the best score across tries', () => {
    recordAttempt('write:letter:ا', 0.4);
    recordAttempt('write:letter:ا', 0.3);
    const updated = recordAttempt('write:letter:ا', 0.6);
    expect(updated['write:letter:ا']).toEqual({
      attempts: 3,
      bestScore: 0.6,
      mastered: false,
    });
  });

  it('marks an item mastered once bestScore crosses the default threshold', () => {
    const updated = recordAttempt('type:آب', MASTERY_THRESHOLD);
    expect(updated['type:آب'].mastered).toBe(true);
  });

  it('stays mastered even if a later attempt scores lower', () => {
    recordAttempt('type:آب', 0.95);
    const updated = recordAttempt('type:آب', 0.1);
    expect(updated['type:آب'].mastered).toBe(true);
    expect(updated['type:آب'].bestScore).toBe(0.95);
  });

  it('honours a custom threshold', () => {
    const updated = recordAttempt('write:letter:ب', 0.5, { threshold: 0.5 });
    expect(updated['write:letter:ب'].mastered).toBe(true);
  });

  it('clamps out-of-range scores into [0, 1]', () => {
    const updated = recordAttempt('write:letter:ج', 1.5);
    expect(updated['write:letter:ج'].bestScore).toBe(1);
  });

  it('does not disturb progress for other items', () => {
    recordAttempt('write:letter:ا', 0.9);
    recordAttempt('write:letter:ب', 0.2);
    const progress = loadProgress();
    expect(Object.keys(progress).sort()).toEqual(['write:letter:ا', 'write:letter:ب'].sort());
  });
});
