
import { useEffect, useState } from 'react';

function savedDark() {
  try {
    return localStorage.getItem('theme') === 'dark';
  } catch {
    return false;
  }
}

export default function ThemeToggle() {
  const [dark, setDark] = useState(savedDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);

    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch {}
  }, [dark]);

  return (
    <button
      type="button"
      className="btn-ghost"
      onClick={() => setDark(previous => !previous)}
    >
      {dark ? '☀️ Light' : '🌙 Dark'}
    </button>
  );
}
