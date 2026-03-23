import { memo } from 'react';

const Progress = memo(function Progress({ current, total }) {
  const percentage = Math.round((current / total) * 100);
  
  return (
    <div className="progress-wrap">
      <div className="progress-label">
        <span>QUESTION {current} OF {total}</span>
        <span>{percentage}%</span>
      </div>
      <div className="progress-track">
        <div 
          className="progress-fill" 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
});

export default Progress;
