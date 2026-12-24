import { clipName } from '../clip';

let playing = null;
// The hub keeps one recording of every word, on the same site as this page.
const listen = (latin) => {
  playing?.pause();
  playing = new Audio(`/persian-resources/audio/${clipName(latin)}.mp3`);
  playing.play().catch(() => {});
};

export const Prompt = ({ item, children }) => (
  <div className="prompt">
    <h1>{item.latin}</h1>
    <p>{item.meaning}</p>
    {!item.id.startsWith('letter:') && (
      <button type="button" className="text" onClick={() => listen(item.latin)}>Listen</button>
    )}
    {children}
  </div>
);
