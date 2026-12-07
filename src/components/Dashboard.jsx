import ConfirmButton from './ConfirmButton';

export default function Dashboard({ title, themes, theme, answers, onPick, onReset, onChangeTheme, isAdmin, onLogout, onEdit }) {
  const total = theme.questions.length;
  const answeredCount = theme.questions.filter((q) => answers[q.id]).length;

  return (
    <section className="slide">
      <div className="title-row">
        <h1 className="deck-title">{title}</h1>
        {isAdmin && (
          <div className="admin-bar">
            <span className="admin-badge">Admin</span>
            {themes.length > 1 && (
          <select className="theme-select" value={theme.id} onChange={(e) => onChangeTheme(e.target.value)} aria-label="Theme">
            {themes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
            )}
            <button className="secondary small" onClick={onEdit}>✎ Edit topics</button>
            <button className="link" onClick={onLogout}>Exit admin</button>
          </div>
        )}
      </div>
      <hr />
      <p className="theme-name">Theme: {theme.name}</p>
      <p className="subtitle">{theme.subtitle}</p>

      <div className="shelf">
        {theme.questions.map((q) => {
          const done = Boolean(answers[q.id]);
          return (
            <button
              key={q.id}
              className={`choc ${done ? 'answered' : ''}`}
              style={{ '--choc': q.color }}
              onClick={() => onPick(q.id)}
              aria-label={`${q.name}${done ? ' (answered)' : ''}`}
            >
              {q.image ? (
                <img src={q.image} alt="" />
              ) : (
                <span className="wrapper">
                  {q.icon ? <span className="icon" aria-hidden="true">{q.icon}</span> : <span>{q.name}</span>}
                </span>
              )}
              {(q.icon || q.image) && <span className="choc-label">{q.name}</span>}
              {done && <span className="tick">✓ Answered</span>}
            </button>
          );
        })}
      </div>

      <div className="footer">
        <span>{answeredCount} of {total} topics answered</span>
        {isAdmin && answeredCount > 0 && <ConfirmButton onConfirm={onReset}>Reset</ConfirmButton>}
      </div>
    </section>
  );
}
