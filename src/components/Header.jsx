import '../App.css';

function Header({ stars, streak }) {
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
          <span className="icon">⭐</span>
          <span>{stars}</span>
          <span style={{color:'#ccc',fontSize:'11px'}}>STARS</span>
        </div>
        <div className="score-item">
          <span className="icon">🔥</span>
          <span>{streak}</span>
          <span style={{color:'#ccc',fontSize:'11px'}}>STREAK</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
