import { useEffect, useState } from 'react';

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function Question({ item, record, timer, isAdmin, onUpdate, onHome }) {
  const [seconds, setSeconds] = useState(record?.seconds || 0);
  const [running, setRunning] = useState(false);
  const [showTimer, setShowTimer] = useState(false);

  // Admin only: press "T" to show/hide the timer (ignored while typing in the speaker box)
  useEffect(() => {
    if (!isAdmin) return;
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 't' || e.key === 'T') setShowTimer((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAdmin]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const stop = () => {
    setRunning(false);
    onUpdate(item.id, { seconds });
  };

  const light =
    seconds >= timer.red ? 'red' : seconds >= timer.yellow ? 'yellow' : seconds >= timer.green ? 'green' : 'idle';

  return (
    <section className="slide">
      <h2 className="q-title">
        {item.icon && <span className="q-icon" aria-hidden="true">{item.icon}</span>}
        {item.name.toUpperCase()}
      </h2>
      <hr />
      {item.tagline && <p className="tagline">{item.tagline}</p>}
      <p className="q-text">{item.question}</p>

      {item.image && <img className="q-image" src={item.image} alt="" />}

      {isAdmin && (
        <div className="speaker">
          <label htmlFor="speaker">Speaker</label>
          <input
            id="speaker"
            placeholder="Who is answering?"
            value={record?.speaker || ''}
            onChange={(e) => onUpdate(item.id, { speaker: e.target.value })}
          />
        </div>
      )}

      {isAdmin && showTimer && (
      <div className={`timer ${light}`}>
        <span className="time">{fmt(seconds)}</span>
        <div className="timer-btns">
          {running ? (
            <button className="primary" onClick={stop}>Stop</button>
          ) : (
            <button className="primary" onClick={() => setRunning(true)}>{seconds ? 'Resume' : 'Start timer'}</button>
          )}
          <button className="secondary" onClick={() => { setRunning(false); setSeconds(0); onUpdate(item.id, { seconds: 0 }); }}>
            Reset
          </button>
        </div>
        <small>Green {fmt(timer.green)} · Yellow {fmt(timer.yellow)} · Red {fmt(timer.red)}</small>
      </div>
      )}

      <div className="footer">
        <span className="saved">
          {isAdmin && (
          <>
          Saved as answered
          <button
            className={`timer-toggle ${running ? 'running' : ''}`}
            onClick={() => setShowTimer((v) => !v)}
            title={showTimer ? 'Hide timer (T)' : 'Show timer (T)'}
            aria-label={showTimer ? 'Hide timer' : 'Show timer'}
          >
            ⏱
          </button>
          </>
          )}
        </span>
        <button className="primary" onClick={() => { if (running) stop(); onHome(); }}>Back to topics</button>
      </div>
    </section>
  );
}
