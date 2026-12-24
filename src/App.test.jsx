import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

beforeEach(() => localStorage.clear());
const stored = () => JSON.parse(localStorage.getItem('benevis_progress'));

describe('App', () => {
  it('opens on the first letter, with nothing to check yet', () => {
    render(<App />);
    expect(screen.getByText('alef')).toBeTruthy();
    expect(screen.getByText('Check').disabled).toBe(true);
  });

  it('marks a word typed on the on-screen keys, and moves to one not known yet', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Keyboard'));
    expect(screen.getByText('mīkhām')).toBeTruthy();
    for (const letter of 'میخوام') fireEvent.click(screen.getByLabelText(new RegExp(`^${letter}, on`)));
    expect(screen.getByText('Right first time.')).toBeTruthy();
    expect(stored()['type:type:می\u200cخوام']).toMatchObject({ attempts: 1, mastered: true });
    fireEvent.click(screen.getByText('Next'));
    expect(screen.queryByText('mīkhām')).toBeNull();
  });

  it('says where a typing mistake is, and lets it be fixed', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Keyboard'));
    fireEvent.click(screen.getByLabelText(/^م, on/));
    fireEvent.click(screen.getByLabelText(/^ش, on/));
    expect(screen.getByText(/first 1 letter is right/)).toBeTruthy();
    fireEvent.click(screen.getByText('Delete'));
    expect(screen.getByText('Good so far.')).toBeTruthy();
  });
});
