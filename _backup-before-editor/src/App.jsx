import { useState } from 'react';
import { useAdmin } from './hooks/useAdmin';
import Dashboard from './components/Dashboard';
import Question from './components/Question';
import ThankYou from './components/ThankYou';
import data from './data/questions.json';
import { useAnswers } from './hooks/useAnswers';

const THEME_KEY = 'table-topic-theme';

function initialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (data.themes.some((t) => t.id === saved)) return saved;
  } catch { /* ignore */ }
  return data.defaultTheme || data.themes[0].id;
}

export default function App() {
  const [themeId, setThemeId] = useState(initialTheme);
  const theme = data.themes.find((t) => t.id === themeId);
  const { isAdmin, logout } = useAdmin();

  const changeTheme = (id) => {
    setThemeId(id);
    try { localStorage.setItem(THEME_KEY, id); } catch { /* ignore */ }
  };

  return (
    <main className="stage">
      {/* key remounts the session so each theme loads its own saved answers */}
      <ThemeSession key={theme.id} theme={theme} isAdmin={isAdmin} onLogout={logout} onChangeTheme={changeTheme} />
      <div className="floor" aria-hidden="true" />
    </main>
  );
}

function ThemeSession({ theme, isAdmin, onLogout, onChangeTheme }) {
  const { answers, markAnswered, update, reset } = useAnswers(theme.id);
  const [view, setView] = useState({ name: 'home' }); // home | question | thanks

  const allDone = theme.questions.every((q) => answers[q.id]);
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
    />
  );
}
