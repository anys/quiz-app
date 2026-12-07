import ConfirmButton from './ConfirmButton';

export default function ThankYou({ theme, answers, isAdmin, onHome, onReset }) {
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return (
    <section className="slide thanks">
      <h1 className="deck-title">THANK YOU</h1>
      <hr />
      <p className="theme-name">Theme: {theme.name}</p>
      <table className="summary">
        <thead><tr><th>Topic</th>{isAdmin ? <><th>Speaker</th><th>Time</th></> : <th>Question</th>}</tr></thead>
        <tbody>
          {theme.questions.map((q) => (
            <tr key={q.id}>
              <td>{q.name}</td>
              {isAdmin ? (
                <>
                  <td>{answers[q.id]?.speaker || '—'}</td>
                  <td>{answers[q.id]?.seconds ? fmt(answers[q.id].seconds) : '—'}</td>
                </>
              ) : (
                <td>{q.question}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="footer">
        <button className="secondary" onClick={onHome}>Back to topics</button>
        {isAdmin && <ConfirmButton className="primary" onConfirm={onReset}>Start again</ConfirmButton>}
      </div>
    </section>
  );
}
