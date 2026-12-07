import { useRef, useState } from 'react';
import ConfirmButton from './ConfirmButton';
import { isValid } from '../hooks/useQuizData';

// Admin screen for changing the title, timer, themes and topics without editing any files.
// Works on a copy ("draft"); nothing changes until "Save changes" is clicked.

const clone = (o) => JSON.parse(JSON.stringify(o));

// Makes a hidden, unique id from a name. People never see or type ids.
function makeId(name, taken) {
  const base = (name || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
  let id = base;
  for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`;
  return id;
}

const COLOURS = ['#2f7fb5', '#a3343b', '#7b3fa0', '#3e8e8a', '#c27a1a', '#4b7b43', '#d19a22', '#6754a3', '#e2571e', '#5a3a22'];

// Shrinks a picture so it fits comfortably in the browser's storage.
function readPicture(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const max = 400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function Editor({ data, startThemeId, isCustom, onSave, onRestore, onClose }) {
  const [draft, setDraft] = useState(() => clone(data));
  const [themeId, setThemeId] = useState(
    data.themes.some((t) => t.id === startThemeId) ? startThemeId : data.themes[0].id
  );
  const [message, setMessage] = useState(null); // { type: 'error' | 'ok', text }
  const [dirty, setDirty] = useState(false);
  const fileInput = useRef(null);

  const theme = draft.themes.find((t) => t.id === themeId) || draft.themes[0];

  // Every change goes through here so we know there are unsaved changes.
  const change = (fn) => {
    setDraft((prev) => { const next = clone(prev); fn(next); return next; });
    setDirty(true);
    setMessage(null);
  };
  const changeTheme = (fn) => change((d) => fn(d.themes.find((t) => t.id === theme.id)));
  const changeTopic = (qid, fn) => changeTheme((t) => fn(t.questions.find((q) => q.id === qid)));

  const addTheme = () => {
    const id = makeId('new-theme', draft.themes.map((t) => t.id));
    change((d) => d.themes.push({
      id, name: 'New theme', subtitle: 'Choose one of them below;',
      questions: [{ id: 'topic-1', name: 'Topic 1', icon: '', color: COLOURS[0], tagline: '', question: 'Type your question here', image: '' }],
    }));
    setThemeId(id);
  };

  const deleteTheme = () => {
    const rest = draft.themes.filter((t) => t.id !== theme.id);
    change((d) => {
      d.themes = d.themes.filter((t) => t.id !== theme.id);
      if (d.defaultTheme === theme.id) d.defaultTheme = d.themes[0].id;
    });
    setThemeId(rest[0].id);
  };

  const addTopic = () => changeTheme((t) => {
    const n = t.questions.length + 1;
    t.questions.push({
      id: makeId(`topic-${n}`, t.questions.map((q) => q.id)),
      name: `Topic ${n}`, icon: '', color: COLOURS[(n - 1) % COLOURS.length], tagline: '', question: '', image: '',
    });
  });

  const moveTopic = (index, step) => changeTheme((t) => {
    const [q] = t.questions.splice(index, 1);
    t.questions.splice(index + step, 0, q);
  });

  const pickPicture = async (qid, file) => {
    if (!file) return;
    try {
      const url = await readPicture(file);
      changeTopic(qid, (q) => { q.image = url; });
    } catch {
      setMessage({ type: 'error', text: 'That picture could not be opened. Try a .png or .jpg file.' });
    }
  };

  // Returns a list of problems in plain words, or an empty list.
  const problems = () => {
    const list = [];
    if (!draft.title.trim()) list.push('The main title is empty.');
    const { green, yellow, red } = draft.timer;
    if (!(green > 0 && yellow > green && red > yellow)) list.push('Timer: green must come before yellow, and yellow before red.');
    draft.themes.forEach((t) => {
      if (!t.name.trim()) list.push('A theme has no name.');
      if (t.questions.length === 0) list.push(`Theme "${t.name}" has no topics.`);
      t.questions.forEach((q, i) => {
        if (!q.name.trim()) list.push(`Theme "${t.name}": topic ${i + 1} has no name.`);
        if (!q.question.trim()) list.push(`Theme "${t.name}": "${q.name || `topic ${i + 1}`}" has no question.`);
      });
    });
    return list;
  };

  const save = () => {
    const list = problems();
    if (list.length) {
      setMessage({ type: 'error', text: `Please fix these first: ${list.join(' ')}` });
      return;
    }
    try {
      onSave(draft);
      setDirty(false);
      setMessage({ type: 'ok', text: 'Saved. Your changes are now in the app on this computer.' });
    } catch {
      setMessage({ type: 'error', text: 'Could not save: the browser is out of space. Remove some pictures or use smaller ones.' });
    }
  };

  const downloadBackup = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'table-topics-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const loadBackup = async (file) => {
    if (!file) return;
    try {
      const loaded = JSON.parse(await file.text());
      if (!isValid(loaded)) throw new Error('bad');
      const next = { title: 'TABLE TOPIC TIME!!!', timer: { green: 60, yellow: 90, red: 120 }, ...loaded };
      setDraft(next);
      setThemeId(next.themes[0].id);
      setDirty(true);
      setMessage({ type: 'ok', text: 'Backup loaded. Check it, then click "Save changes" to use it.' });
    } catch {
      setMessage({ type: 'error', text: 'That file is not a Table Topics backup file.' });
    }
  };

  return (
    <section className="slide editor">
      <div className="title-row">
        <h1 className="deck-title">Edit topics</h1>
        <div className="editor-actions">
          {dirty
            ? <ConfirmButton question="Leave without saving?" confirmText="Leave" onConfirm={onClose}>Close</ConfirmButton>
            : <button className="secondary" onClick={onClose}>Close</button>}
          <button className="primary" onClick={save} disabled={!dirty}>Save changes</button>
        </div>
      </div>
      <hr />

      {message && <p className={`notice ${message.type}`} role="status">{message.text}</p>}
      {dirty && !message && <p className="notice info">You have unsaved changes.</p>}

      <fieldset className="panel">
        <legend>General</legend>
        <label className="field">
          <span>Main title</span>
          <input value={draft.title} onChange={(e) => change((d) => { d.title = e.target.value; })} />
        </label>
        <div className="field">
          <span>Timer colours (in seconds)</span>
          <div className="timer-fields">
            {[['green', 'Green at'], ['yellow', 'Yellow at'], ['red', 'Red at']].map(([k, label]) => (
              <label key={k} className={`chip ${k}`}>
                {label}
                <input type="number" min="1" value={draft.timer[k]}
                  onChange={(e) => change((d) => { d.timer[k] = Number(e.target.value); })} />
              </label>
            ))}
          </div>
          <small>60 seconds = 1 minute. Example: 60, 90, 120.</small>
        </div>
      </fieldset>

      <fieldset className="panel">
        <legend>Theme</legend>
        <div className="theme-row">
          <label className="field grow">
            <span>Choose a theme to edit</span>
            <select value={theme.id} onChange={(e) => setThemeId(e.target.value)}>
              {draft.themes.map((t) => <option key={t.id} value={t.id}>{t.name || '(no name)'}</option>)}
            </select>
          </label>
          <button className="secondary" onClick={addTheme}>+ Add theme</button>
          {draft.themes.length > 1 && (
            <ConfirmButton question={`Delete the theme "${theme.name}"?`} confirmText="Delete" onConfirm={deleteTheme}>Delete theme</ConfirmButton>
          )}
        </div>
        <label className="field">
          <span>Theme name</span>
          <input value={theme.name} onChange={(e) => changeTheme((t) => { t.name = e.target.value; })} />
        </label>
        <label className="field">
          <span>Line under the theme name</span>
          <input value={theme.subtitle || ''} onChange={(e) => changeTheme((t) => { t.subtitle = e.target.value; })} />
        </label>
        <label className="check">
          <input type="checkbox" checked={(draft.defaultTheme || draft.themes[0].id) === theme.id}
            onChange={() => change((d) => { d.defaultTheme = theme.id; })} />
          Show this theme first when the app opens
        </label>
      </fieldset>

      <h2 className="editor-h2">Topics in "{theme.name}" ({theme.questions.length})</h2>
      <div className="topic-list">
        {theme.questions.map((q, i) => (
          <fieldset key={q.id} className="panel topic">
            <div className="topic-head">
              <div className="preview" style={{ '--choc': q.color || '#0f2a6b' }}>
                {q.image ? <img src={q.image} alt="" /> : <span>{q.icon || (q.name || '?').slice(0, 2)}</span>}
              </div>
              <strong className="grow">{i + 1}. {q.name || '(no name)'}</strong>
              <button className="icon-btn" title="Move up" aria-label="Move up" disabled={i === 0} onClick={() => moveTopic(i, -1)}>▲</button>
              <button className="icon-btn" title="Move down" aria-label="Move down" disabled={i === theme.questions.length - 1} onClick={() => moveTopic(i, 1)}>▼</button>
              {theme.questions.length > 1 && (
                <ConfirmButton className="secondary small" question="Delete this topic?" confirmText="Delete"
                  onConfirm={() => changeTheme((t) => { t.questions = t.questions.filter((x) => x.id !== q.id); })}>
                  Delete
                </ConfirmButton>
              )}
            </div>

            <div className="topic-grid">
              <label className="field">
                <span>Topic name *</span>
                <input value={q.name} onChange={(e) => changeTopic(q.id, (x) => { x.name = e.target.value; })} />
              </label>
              <label className="field">
                <span>Emoji (optional)</span>
                <input value={q.icon || ''} placeholder="Windows key + . to pick one" maxLength={8}
                  onChange={(e) => changeTopic(q.id, (x) => { x.icon = e.target.value; })} />
              </label>
              <label className="field">
                <span>Tile colour</span>
                <input type="color" value={q.color || '#0f2a6b'} onChange={(e) => changeTopic(q.id, (x) => { x.color = e.target.value; })} />
              </label>
            </div>
            <label className="field">
              <span>Hint above the question (optional)</span>
              <input value={q.tagline || ''} onChange={(e) => changeTopic(q.id, (x) => { x.tagline = e.target.value; })} />
            </label>
            <label className="field">
              <span>Question *</span>
              <textarea rows={2} value={q.question} onChange={(e) => changeTopic(q.id, (x) => { x.question = e.target.value; })} />
            </label>
            <div className="field">
              <span>Picture instead of the coloured tile (optional)</span>
              <div className="picture-row">
                <label className="secondary file-btn">
                  {q.image ? 'Change picture' : 'Choose picture…'}
                  <input type="file" accept="image/*" hidden onChange={(e) => { pickPicture(q.id, e.target.files[0]); e.target.value = ''; }} />
                </label>
                {q.image && <button className="link" onClick={() => changeTopic(q.id, (x) => { x.image = ''; })}>Remove picture</button>}
              </div>
            </div>
          </fieldset>
        ))}
      </div>
      <button className="secondary add-topic" onClick={addTopic}>+ Add topic</button>

      <fieldset className="panel">
        <legend>Backup and move to another computer</legend>
        <p className="help">Changes are saved in this browser only. To use them on another computer, download a backup file here and load it there.</p>
        <div className="picture-row">
          <button className="secondary" onClick={downloadBackup}>Download backup file</button>
          <button className="secondary" onClick={() => fileInput.current.click()}>Load backup file…</button>
          <input ref={fileInput} type="file" accept=".json,application/json" hidden
            onChange={(e) => { loadBackup(e.target.files[0]); e.target.value = ''; }} />
          {isCustom && (
            <ConfirmButton question="Undo all your edits and go back to the original topics?" confirmText="Yes, restore"
              onConfirm={() => { onRestore(); onClose(); }}>
              Restore original topics
            </ConfirmButton>
          )}
        </div>
      </fieldset>

      <div className="footer">
        <span />
        <button className="primary" onClick={save} disabled={!dirty}>Save changes</button>
      </div>
    </section>
  );
}
