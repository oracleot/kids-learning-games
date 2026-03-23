import { memo, useMemo } from 'react';

const emojis = ['✨', '🌟', '⭐', '💫', '✦', '★', '☆'];

const StarsBurst = memo(function StarsBurst() {
  const stars = useMemo(() => {
    return [...Array(12)].map((_, i) => ({
      key: i,
      emoji: emojis[i % emojis.length],
      delay: `${i * 0.1}s`,
      angle: `${i * 30}deg`,
    }));
  }, []);
  
  return (
    <div className="stars-burst">
      {stars.map(({ key, emoji, delay, angle }) => (
        <span
          key={key}
          className="burst-star"
          style={{
            '--delay': delay,
            '--angle': angle,
          }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
});

const RoundComplete = memo(function RoundComplete({ 
  emoji, 
  title, 
  starsEarned, 
  correctThisRound, 
  onPlayAgain 
}) {
  const stars = useMemo(() => {
    return [...Array(5)].map((_, i) => ({
      key: i,
      filled: i < starsEarned,
    }));
  }, [starsEarned]);

  return (
    <div className="round-complete">
      <StarsBurst />
      <div className="result-emoji">{emoji}</div>
      <div className="result-title">{title}</div>
      <div className="stars-earned">
        {stars.map(({ key, filled }) => (
          <span key={key} className={`star ${filled ? 'filled' : ''}`}>
            ⭐
          </span>
        ))}
      </div>
      <div className="correct-count">
        You got {correctThisRound} / 5 correct!
      </div>
      <button className="play-again-btn" onClick={onPlayAgain}>
        Play Again ▶
      </button>
    </div>
  );
});

export default RoundComplete;
