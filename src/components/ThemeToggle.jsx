import React from 'react';
import { Sun, Moon } from 'lucide-react';

const THEMES = [
  { id: 'dark', label: 'Dark Mode', icon: <Moon size={16} /> },
  { id: 'light', label: 'Light Mode', icon: <Sun size={16} /> }
];

export default function ThemeToggle({ theme, onChange }) {
  const currentIndex = THEMES.findIndex(t => t.id === theme);
  const nextTheme = THEMES[(currentIndex + 1) % THEMES.length];
  const currentIcon = THEMES[currentIndex > -1 ? currentIndex : 0].icon;

  return (
    <button
      onClick={() => onChange(nextTheme.id)}
      title={`Switch to ${nextTheme.label}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        color: 'var(--text-1)',
        cursor: 'pointer',
        transition: 'all 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'var(--bg-hover)';
        e.currentTarget.style.transform = 'scale(1.05)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'var(--bg-elevated)';
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      {currentIcon}
    </button>
  );
}
