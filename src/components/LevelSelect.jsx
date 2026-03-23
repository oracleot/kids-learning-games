import { memo } from 'react';

const modes = [
  { id: 'add', label: '➕ Adding' },
  { id: 'sub', label: '➖ Take Away' },
  { id: 'mix', label: '🎲 Mixed' },
  { id: 'spell', label: '🔤 Spelling' },
];

const LevelSelect = memo(function LevelSelect({ mode, onModeChange }) {
  return (
    <div className="level-select">
      {modes.map(m => (
        <button
          key={m.id}
          className={`lvl-pill ${m.id} ${mode === m.id ? 'active' : ''}`}
          onClick={() => onModeChange(m.id)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
});

export default LevelSelect;
