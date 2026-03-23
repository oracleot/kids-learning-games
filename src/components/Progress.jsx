function Progress({ current, total }) {
  const pct = Math.round((current / total) * 100);
  
  return (
    <div className="progress-wrap">
      <div className="progress-label">
        <span>QUESTION {Math.min(current + 1, total)} OF {total}</span>
        <span>{pct}%</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%` }}></div>
      </div>
    </div>
  );
}

export default Progress;