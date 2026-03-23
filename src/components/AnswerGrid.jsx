function AnswerGrid({ choices, onAnswer, disabled, isSpell }) {
  return (
    <div className={`answer-grid ${isSpell ? 'spell-grid' : ''}`}>
      {choices.map((val, i) => (
          <button
            key={i}
            className={`answer-cell color-${i}`}
            onClick={() => onAnswer(val, i)}
            disabled={disabled}
          >
            {val}
          </button>
        ))}
    </div>
  );
}

export default AnswerGrid;