import { memo, useCallback } from 'react';

const AnswerGrid = memo(function AnswerGrid({ choices, onAnswer, disabled, isSpell }) {
  const handleClick = useCallback((val, idx) => {
    onAnswer(val, idx);
  }, [onAnswer]);

  return (
    <div className={`answer-grid ${isSpell ? 'spell-grid' : ''}`}>
      {choices.map((val, i) => (
        <button
          key={`${val}-${i}`}
          className={`answer-cell color-${i}`}
          onClick={() => handleClick(val, i)}
          disabled={disabled}
        >
          {val}
        </button>
      ))}
    </div>
  );
});

export default AnswerGrid;
