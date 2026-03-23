function RoundComplete({ emoji, title, starsEarned, correctThisRound, onPlayAgain }) {
  return (
    <div className="round-complete">
      <StarsBurst />
      <div className="result-emoji">{emoji}</div>
      <div className="result-title">{title}</div>
      <div className="stars-earned">
        {[...Array(3)].map((_, i) => (
          <span key={i} className={`star ${i < starsEarned ? 'filled' : ''}`}>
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
}

function StarsBurst() {
  const emojis = ['✨', '🌟', '⭐', '💫', '✦', '★', '☆'];
  
  return (
    <div className="stars-burst">
      {[...Array(12)].map((_, i) => (
        <span
          key={i}
          className="burst-star"
          style={{
            '--delay': `${i * 0.1}s`,
            '--angle': `${i * 30}deg`,
          }}
        >
          {emojis[i % emojis.length]}
        </span>
      ))}
    </div>
  );
}

export default RoundComplete;
