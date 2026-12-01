import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

describe('App', () => {
  it('renders in handwriting mode by default', () => {
    render(<App />);
    expect(screen.getByRole('tab', { name: 'Handwriting' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(screen.getByText(/trace over the faint letter/i)).toBeTruthy();
  });

  it('switches to typing mode and back', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: 'Typing' }));
    expect(screen.getByRole('tab', { name: 'Typing' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByLabelText(/type the persian word/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'Handwriting' }));
    expect(
      screen.getByRole('tab', { name: 'Handwriting' }).getAttribute('aria-selected'),
    ).toBe('true');
  });

  it('records a typing attempt to localStorage under benevis_progress', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: 'Typing' }));
    const input = screen.getByLabelText(/type the persian word/i);
    fireEvent.change(input, { target: { value: 'x' } });
    fireEvent.click(screen.getByRole('button', { name: 'Check' }));

    const stored = JSON.parse(localStorage.getItem('benevis_progress'));
    expect(stored).toBeTruthy();
    const [key] = Object.keys(stored);
    expect(key.startsWith('type:')).toBe(true);
    expect(stored[key].attempts).toBe(1);
  });
});
