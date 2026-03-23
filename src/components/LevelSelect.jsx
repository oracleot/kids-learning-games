function LevelSelect({ mode, onModeChange }) {
  const modes = [
    { id: 'add', label: '➕ Adding' },
    { id: 'sub', label: '➖ Take Away' },
    { id: 'mix', label: '🎲 Mixed' },
    { id: 'spell', label: '🔤 Spelling' },
  ];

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
}

export default LevelSelect;