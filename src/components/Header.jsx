import { memo } from 'react';
import '../App.css';

const Header = memo(function Header({ stars, streak }) {
  return (
    <header className="header">
      <div className="logo-section">
        <div className="logo">
          <span className="star">⭐</span> LEARN MAGIC! <span className="star">⭐</span>
        </div>
        <div className="tagline">MATHS · SPELLING · FUN</div>
      </div>
      
      <div className="score-bar">
        <div className="score-item">
          <span className="icon star-icon">⭐</span>
          <span>{stars}</span>
          <span className="score-label">STARS</span>
        </div>
        <div className="score-item">
          <span className="icon streak-icon">🔥</span>
          <span>{streak}</span>
          <span className="score-label">STREAK</span>
        </div>
      </div>
    </header>
  );
});

export default Header;
