import { useEffect, useState } from 'react';

// Two-step button: first click asks "Are you sure?", second click confirms.
// Avoids window.confirm(), which is blocked in some embedded/preview browsers.
export default function ConfirmButton({ onConfirm, children, className = 'secondary', confirmText = 'Yes, clear all', question = 'Clear all answered topics?' }) {
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (!asking) return;
    const t = setTimeout(() => setAsking(false), 5000); // auto-cancel
    return () => clearTimeout(t);
  }, [asking]);

  if (!asking) {
    return <button className={className} onClick={() => setAsking(true)}>{children}</button>;
  }
  return (
    <span className="confirm">
      <span>{question}</span>
      <button className="danger" onClick={() => { setAsking(false); onConfirm(); }}>{confirmText}</button>
      <button className="secondary" onClick={() => setAsking(false)}>Cancel</button>
    </span>
  );
}
