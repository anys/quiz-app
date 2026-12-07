import { useState } from 'react';
import { useAdmin } from './hooks/useAdmin';
import Dashboard from './components/Dashboard';
import Question from './components/Question';
import ThankYou from './components/ThankYou';
import Editor from './components/Editor';
import { useAnswers } from './hooks/useAnswers';
import { useQuizData } from './hooks/useQuizData';

const THEME_KEY = 'table-topic-theme';

function readSavedTheme() {
  try { return localStorage.getItem(THEME_KEY); } catch { return null; }
}

export default function App() {
  const { data, save, restoreOriginal, isCustom } = useQuizData();
  const [savedThemeId, setThemeId] = useState(readSavedTheme);
  const [editing, setEditing] = useState(false);
  const { isAdmin, logout } = useAdmin();

  // Fall back to the default theme if the saved one was deleted or renamed.
  const theme =
    data.themes.find((t) => t.id === savedThemeId) ||
    data.themes.find((t) => t.id === data.defaultTheme) ||
    data.themes[0];

  const changeTheme = (id) => {
    setThemeId(id);
    try { localStorage.setItem(THEME_KEY, id); } catch { /* ignore */ }
  };

  return (
    <main className="stage">
      {isAdmin && editing ? (
        <Editor
          data={data}
          startThemeId={theme.id}
          isCustom={isCustom}
          onSave={save}
          onRestore={restoreOriginal}
          onClose={() => setEditing(false)}
        />
      ) : (
        // key remounts the session so each theme loads its own saved answers
        <ThemeSession
          key={theme.id}
          data={data}
          theme={theme}
          isAdmin={isAdmin}
          onLogout={logout}
          onChangeTheme={changeTheme}
          onEdit={() => setEditing(true)}
        />
      )}
      <div className="floor" aria-hidden="true" />
    </main>
  );
}

function ThemeSession({ data, theme, isAdmin, onLogout, onChangeTheme, onEdit }) {
  const { answers, markAnswered, update, reset } = useAnswers(theme.id);
  const [view, setView] = useState({ name: 'home' }); // home | question | thanks

  const allDone = theme.questions.length > 0 && theme.questions.every((q) => answers[q.id]);
  const goHome = () => setView({ name: allDone ? 'thanks' : 'home' });

  const pick = (id) => {
    markAnswered(id);
    setView({ name: 'question', id });
  };

  const doReset = () => {
    reset();
    setView({ name: 'home' });
  };

  const item = theme.questions.find((q) => q.id === view.id);

  if (view.name === 'question' && item) {
    return <Question key={item.id} item={item} record={answers[item.id]} timer={data.timer} isAdmin={isAdmin} onUpdate={update} onHome={goHome} />;
  }
  if (view.name === 'thanks') {
    return <ThankYou theme={theme} answers={answers} isAdmin={isAdmin} onHome={() => setView({ name: 'home' })} onReset={doReset} />;
  }
  return (
    <Dashboard
      title={data.title}
      themes={data.themes}
      theme={theme}
      answers={answers}
      onPick={pick}
      onReset={doReset}
      onChangeTheme={onChangeTheme}
      isAdmin={isAdmin}
      onLogout={onLogout}
      onEdit={onEdit}
    />
  );
}
