import { useState } from 'react';
import { NUMBER_ROW, LETTER_ROWS, EXTRA_KEYS } from './keyboardLayout';

/**
 * A clickable rendering of the standard Persian keyboard layout, usable as
 * a fallback input method when the browser/OS isn't set up with a Persian
 * input method of its own.
 */
export const OnScreenKeyboard = ({ onKeyPress, onBackspace, onSpace }) => {
  const [shift, setShift] = useState(false);

  const renderKey = ({ key, base, shift: shiftChar }) => {
    const label = shift && shiftChar ? shiftChar : base;
    return (
      <button key={key} type="button" className="kbd-key" onClick={() => onKeyPress(label)}>
        {label}
      </button>
    );
  };

  return (
    <div className="on-screen-keyboard">
      <div className="kbd-row">{NUMBER_ROW.map(renderKey)}</div>
      {LETTER_ROWS.map((row, i) => (
        <div className="kbd-row" key={i}>
          {i === LETTER_ROWS.length - 1 && (
            <button
              type="button"
              className={`kbd-key kbd-shift ${shift ? 'active' : ''}`}
              aria-pressed={shift}
              onClick={() => setShift((s) => !s)}
            >
              Shift
            </button>
          )}
          {row.map(renderKey)}
        </div>
      ))}
      <div className="kbd-row">
        {EXTRA_KEYS.map((k) => (
          <button
            key={k.char}
            type="button"
            className="kbd-key kbd-extra"
            title={k.note}
            onClick={() => onKeyPress(k.char)}
          >
            {k.char}
          </button>
        ))}
        <button type="button" className="kbd-key kbd-backspace" onClick={onBackspace} aria-label="Backspace">
          ⌫
        </button>
        <button type="button" className="kbd-key kbd-space" onClick={onSpace} aria-label="Space">
          space
        </button>
      </div>
    </div>
  );
};
