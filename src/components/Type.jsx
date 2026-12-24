import { useState } from 'react';
import { EXTRA, ROWS, progressOf, typed } from '../keyboard';
import { Prompt } from './Prompt';

export const Type = ({ item, onResult, onNext }) => {
  const [text, setText] = useState('');
  const [help, setHelp] = useState(true);
  const [slipped, setSlipped] = useState(false);
  const { right, wrong, done, next } = progressOf(item.text, text);

  const change = (value) => {
    if (done) return;
    const now = progressOf(item.text, value);
    setText(value);
    const missed = slipped || now.wrong;
    setSlipped(missed);
    if (now.done) onResult(missed ? 0.8 : 1);
  };
  const press = (letter) => change(text + letter);

  const key = (letter, latin) => (
    <button
      key={letter} type="button" lang="fa" disabled={done}
      className={`key${help && !wrong && letter === next ? ' next' : ''}`}
      aria-label={latin ? `${letter}, on the ${latin} key` : letter}
      onClick={() => press(letter)}
    >
      {letter}
      {latin && <small lang="en" aria-hidden="true">{latin}</small>}
    </button>
  );

  return (
    <>
      <Prompt item={item} />
      <p className="target fa" lang="fa" dir="rtl" aria-hidden={!help}>
        {help || done ? item.text : <span className="quiet">{'؟'}</span>}
      </p>
      <input
        className={`answer fa${wrong ? ' wrong' : done ? ' right' : ''}`} lang="fa" dir="rtl" inputMode="none"
        value={text} onChange={(e) => change(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && done) onNext(); }}
        autoComplete="off" autoCorrect="off" spellCheck="false" aria-label={`Type ${item.latin} in Persian`}
      />
      <p className="advice" role="status">
        {done ? (slipped ? 'Got there.' : 'Right first time.')
          : wrong ? `The first ${right ? `${right} ${right === 1 ? 'letter is' : 'letters are'} right. Delete back to there.` : 'letter is wrong. Delete it and try another.'}`
            : typed(text) ? 'Good so far.' : 'Tap the keys, or use your own Persian keyboard.'}
      </p>
      <div className="keys">
        {ROWS.map((row, i) => (
          <div key={row[0][0]}>
            {row.map(([latin, letter]) => key(letter, latin))}
            {i === 2 && EXTRA.map((letter) => key(letter))}
          </div>
        ))}
      </div>
      <div className="actions">
        <button type="button" className={wrong ? 'primary' : 'plain'} disabled={!text || done} onClick={() => setText([...text].slice(0, -1).join(''))}>Delete</button>
        <button type="button" className={done ? 'primary' : 'plain'} onClick={onNext}>{done ? 'Next' : 'Skip'}</button>
      </div>
      <p className="row">
        <button type="button" className="text" onClick={() => setHelp(!help)}>{help ? 'Hide the word' : 'Show the word'}</button>
      </p>
    </>
  );
};
