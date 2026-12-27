import { describe, expect, it } from 'vitest';
import {
  LESSON_STORAGE_KEY,
  lessonProfile,
  loadLesson,
  migrateLesson,
  saveLesson,
  withLead,
  withRun,
} from '../lessonStore';

const count = { ok: 15, fix: 1, unseen: 4 };

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

describe('lessonStore', () => {
  it('survives a save and a load', () => {
    const storage = memoryStorage();
    const doc = withRun(withLead(loadLesson(storage), 'a', 'right'), 'a', 'right', count);
    saveLesson(doc, storage);
    expect(loadLesson(storage)).toEqual(doc);
  });

  it('good jabs belong to one profile; mistakes are shared', () => {
    let doc = withRun(migrateLesson(null), 'a', 'right', count);
    doc = withRun(doc, 'a', 'guardDrop', count);
    expect(lessonProfile(doc, 'a').personal).toEqual({ right: count });
    expect(lessonProfile(doc, 'b').personal).toEqual({});
    expect(doc.shared).toEqual({ guardDrop: count });
  });

  it('switching the front foot forgets that person’s measurement', () => {
    const measured = withRun(migrateLesson(null), 'a', 'right', count);
    expect(lessonProfile(withLead(measured, 'a', 'left'), 'a').personal).toEqual({ right: count });
    expect(lessonProfile(withLead(measured, 'a', 'right'), 'a').personal).toEqual({});
  });

  it.each(['not json', '[]', '{"schemaVersion":99}', 'null'])('falls back to empty on %s', (raw) => {
    expect(loadLesson(memoryStorage({ [LESSON_STORAGE_KEY]: raw }))).toEqual(migrateLesson(null));
  });

  it('drops malformed counts instead of trusting them', () => {
    const doc = migrateLesson({
      schemaVersion: 1,
      shared: { guardDrop: { ok: -1, fix: 0, unseen: 0 }, noReturn: count, made_up: count },
      profiles: { a: { lead: 'up', personal: { right: { ok: '15' } } } },
    });
    expect(doc.shared).toEqual({ noReturn: count });
    expect(lessonProfile(doc, 'a')).toEqual({ lead: 'left', personal: {} });
  });
});
