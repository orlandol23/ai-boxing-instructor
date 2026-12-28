// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProfileProvider } from '../../contexts/ProfileContext';
import i18n from '../../i18n';
import en from '../../i18n/locales/en';
import { LESSON_STORAGE_KEY } from '../../services/lessonStore';
import { PROFILES_STORAGE_KEY, createProfile, emptyProfilesDocument } from '../../services/profileStore';
import { LessonPage } from '../LessonPage';

const { lesson } = en;
const spoken: string[] = [];

class FakeUtterance {
  lang = '';
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

function openLesson(isKid: boolean) {
  const { doc } = createProfile(emptyProfilesDocument(), { name: 'Test', isKid });
  localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(doc));
  render(
    <ProfileProvider>
      <MemoryRouter>
        <LessonPage />
      </MemoryRouter>
    </ProfileProvider>
  );
}

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

function startWithoutCamera(isKid = false) {
  openLesson(isKid);
  press(lesson.camera.off);
  press(lesson.start);
}

beforeEach(async () => {
  vi.useFakeTimers();
  localStorage.clear();
  spoken.length = 0;
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  vi.stubGlobal('speechSynthesis', {
    speak: (u: FakeUtterance) => u.text && spoken.push(u.text),
    cancel: () => {},
  });
  await i18n.changeLanguage('en');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('LessonPage', () => {
  it('teaches the feet out loud before the hands, with no tap after start', async () => {
    startWithoutCamera();
    await pass(12_000);
    expect(spoken).toEqual([
      lesson.move.guard.title,
      lesson.move.guard.feet.voice,
      lesson.move.guard.hands,
    ]);
  });

  it('shows the feet from above and what each foot does', () => {
    startWithoutCamera();
    expect(screen.getByRole('img', { name: lesson.view.top })).toBeTruthy();
    expect(screen.getByText(lesson.move.guard.feet.lead)).toBeTruthy();
    expect(screen.getByText(lesson.move.guard.feet.rear)).toBeTruthy();
  });

  it('moves on by itself and calls the reps', async () => {
    startWithoutCamera();
    await pass(22_000 + 14_000);
    expect(screen.getByRole('heading', { name: lesson.block.freeze.title })).toBeTruthy();
    expect(spoken.filter((text) => text === lesson.call.freeze)).toHaveLength(2);
  });

  it('keeps the figure, the feet and the four steps in view during the reps', async () => {
    startWithoutCamera();
    await pass(22_000 + 14_000);
    expect(screen.getAllByRole('img').map((view) => view.getAttribute('aria-label'))).toEqual([
      lesson.view.front,
      lesson.view.top,
    ]);
    expect(screen.getAllByRole('button', { pressed: false })).toHaveLength(3);
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
  });

  it('pausing stops the clock and the voice', async () => {
    startWithoutCamera();
    await pass(1_000);
    press(lesson.pause);
    await pass(60_000);
    expect(spoken).toEqual([lesson.move.guard.title]);
    press(lesson.resume);
    await pass(2_000);
    expect(spoken).toHaveLength(2);
  });

  it('a kids profile starts with the warm-up', () => {
    startWithoutCamera(true);
    expect(screen.getByRole('heading', { name: lesson.block.tag.title })).toBeTruthy();
  });

  it('says the feedback is not graded until it is measured', () => {
    openLesson(false);
    expect(screen.getByText(lesson.accuracy.ungraded)).toBeTruthy();
  });

  it('remembers which foot goes in front', () => {
    openLesson(false);
    press(lesson.lead.right);
    const saved = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY) ?? '{}');
    expect(Object.values(saved.profiles)).toEqual([{ lead: 'right', personal: {} }]);
  });

  it('can be skipped to the end', async () => {
    startWithoutCamera();
    for (let i = 0; i < 40 && !screen.queryByText(lesson.done); i++) press(lesson.next);
    expect(screen.getByText(lesson.doneBody)).toBeTruthy();
  });
});
