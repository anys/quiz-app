import { useEffect, useState } from 'react';

// Answers are stored separately for each theme.
const keyFor = (themeId) => `table-topic-answers:${themeId}`;

function load(themeId) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(themeId))) || {};
  } catch {
    return {};
  }
}

// answers shape: { [questionId]: { speaker: string, seconds: number, answeredAt: ISOString } }
export function useAnswers(themeId) {
  const [answers, setAnswers] = useState(() => load(themeId));

  useEffect(() => {
    try {
      localStorage.setItem(keyFor(themeId), JSON.stringify(answers));
    } catch {
      /* storage unavailable – keep in memory */
    }
  }, [themeId, answers]);

  // Called as soon as a topic is picked, so it shows as answered on the dashboard.
  const markAnswered = (id) =>
    setAnswers((prev) => (prev[id] ? prev : { ...prev, [id]: { speaker: '', seconds: 0, answeredAt: new Date().toISOString() } }));

  const update = (id, patch) =>
    setAnswers((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));

  const reset = () => setAnswers({});

  return { answers, markAnswered, update, reset };
}
