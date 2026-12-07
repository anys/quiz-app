import { useState } from 'react';
import original from '../data/questions.json';

// Topics edited in the app are saved in this browser under this key.
// If nothing has been edited yet, the app uses src/data/questions.json.
const KEY = 'table-topic-content';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (isValid(saved)) return saved;
  } catch { /* ignore */ }
  return original;
}

// Light check so a broken backup file can't break the app.
export function isValid(d) {
  return Boolean(
    d && typeof d === 'object' && Array.isArray(d.themes) && d.themes.length > 0 &&
    d.themes.every((t) => t && t.id && t.name && Array.isArray(t.questions) &&
      t.questions.every((q) => q && q.id && q.name && q.question))
  );
}

export function useQuizData() {
  const [data, setData] = useState(load);
  const [isCustom, setIsCustom] = useState(() => {
    try { return localStorage.getItem(KEY) !== null; } catch { return false; }
  });

  // Throws if the browser is out of space (e.g. very large pictures).
  const save = (next) => {
    localStorage.setItem(KEY, JSON.stringify(next));
    setData(next);
    setIsCustom(true);
  };

  const restoreOriginal = () => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    setData(original);
    setIsCustom(false);
  };

  return { data, save, restoreOriginal, isCustom, original };
}
