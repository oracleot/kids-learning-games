import { 
  useState, 
  useCallback, 
  useEffect, 
  useMemo 
} from 'react';
import Header from './components/Header';
import LevelSelect from './components/LevelSelect';
import Progress from './components/Progress';
import QuestionCard from './components/QuestionCard';
import AnswerGrid from './components/AnswerGrid';
import RoundComplete from './components/RoundComplete';
import { useAudio } from './hooks/useAudio';
import { SPELL_WORDS } from './data/spellWords';
import './App.css';

// Constants at module level (no recalculation)
const QUESTIONS_PER_ROUND = 5;
const ANSWER_DELAY = 1200;
const FEEDBACK_RESET_DELAY = 100;

// Helper functions extracted as pure functions
function makeMathQuestion(operation) {
  const isAdd = operation === 'add' || (operation === 'mix' && Math.random() > 0.5);
  const num1 = Math.floor(Math.random() * 6) + 1;
  const num2 = Math.floor(Math.random() * 6) + 1;
  return {
    type: 'math',
    op: isAdd ? '+' : '-',
    n1: isAdd ? num1 : num1 + num2,
    n2: isAdd ? num2 : num1,
    ans: isAdd ? num1 + num2 : num2,
  };
}

function makeSpellQuestion() {
  const word = SPELL_WORDS[Math.floor(Math.random() * SPELL_WORDS.length)];
  const missing = Math.floor(Math.random() * word.word.length);
  return {
    type: 'spell',
    word: word.word,
    pic: word.pic,
    missing,
    hint: word.hint,
    ans: word.word[missing],
  };
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function buildMathChoices(answer) {
  const choices = new Set([answer]);
  while (choices.size < 4) {
    const offset = Math.floor(Math.random() * 5) - 2;
    if (offset !== 0) choices.add(answer + offset);
  }
  return shuffleArray([...choices]);
}

function buildLetterChoices(answer) {
  const vowels = 'AEIOU';
  const consonants = 'BCDFGHJKLMNPQRSTVWXYZ';
  const isVowel = vowels.includes(answer);
  const pool = isVowel ? vowels : consonants;
  const choices = new Set([answer]);
  while (choices.size < 4) {
    const letter = pool[Math.floor(Math.random() * pool.length)];
    if (letter !== answer) choices.add(letter);
  }
  return shuffleArray([...choices]);
}

function App() {
  // Game state
  const [mode, setMode] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [stars, setStars] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctThisRound, setCorrectThisRound] = useState(0);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [feedbackColor, setFeedbackColor] = useState('');
  const [answered, setAnswered] = useState(false);
  const [showRoundComplete, setShowRoundComplete] = useState(false);

  // Audio hook
  const { 
    playCorrectMelody, 
    playWrongSound, 
    playRoundWinMelody, 
    playLetterTap 
  } = useAudio();

  // Derived values with useMemo
  const currentQuestion = questions[qIndex];
  const choices = useMemo(() => {
    if (!currentQuestion) return [];
    return currentQuestion.type === 'math'
      ? buildMathChoices(currentQuestion.ans)
      : buildLetterChoices(currentQuestion.ans);
  }, [currentQuestion]);

  // Stable callback with useCallback
  const startRound = useCallback((selectedMode) => {
    setMode(selectedMode);
    const newQuestions = [];
    for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
      if (selectedMode === 'spell') {
        newQuestions.push(makeSpellQuestion());
      } else {
        newQuestions.push(makeMathQuestion(selectedMode));
      }
    }
    setQuestions(newQuestions);
    setQIndex(0);
    setCorrectThisRound(0);
    setShowRoundComplete(false);
    setFeedbackMsg('');
    setAnswered(false);
  }, []);

  // Answer handlers
  const handleMathAnswer = useCallback((value) => {
    if (answered) return;
    setAnswered(true);
    const isCorrect = value === currentQuestion.ans;
    
    if (isCorrect) {
      setFeedbackMsg('⭐ Great job! ⭐');
      setFeedbackColor('#4ade80');
      playCorrectMelody();
      setCorrectThisRound(c => c + 1);
      setStreak(s => s + 1);
    } else {
      setFeedbackMsg(`Oops! The answer was ${currentQuestion.ans}`);
      setFeedbackColor('#f87171');
      playWrongSound();
      setStreak(0);
    }
    
    setTimeout(() => {
      if (qIndex < QUESTIONS_PER_ROUND - 1) {
        setQIndex(q => q + 1);
        setAnswered(false);
        setFeedbackMsg('');
      } else {
        setStars(s => s + (isCorrect ? correctThisRound + 1 : correctThisRound));
        setShowRoundComplete(true);
        playRoundWinMelody();
      }
    }, ANSWER_DELAY);
  }, [answered, currentQuestion, qIndex, correctThisRound, playCorrectMelody, playWrongSound, playRoundWinMelody]);

  const handleSpellAnswer = useCallback((value, idx) => {
    if (answered) return;
    playLetterTap(idx);
    setAnswered(true);
    const isCorrect = value === currentQuestion.ans;
    
    if (isCorrect) {
      setFeedbackMsg('⭐ Fantastic! ⭐');
      setFeedbackColor('#4ade80');
      playCorrectMelody();
      setCorrectThisRound(c => c + 1);
      setStreak(s => s + 1);
    } else {
      setFeedbackMsg(`The answer was ${currentQuestion.ans}`);
      setFeedbackColor('#f87171');
      playWrongSound();
      setStreak(0);
    }
    
    setTimeout(() => {
      if (qIndex < QUESTIONS_PER_ROUND - 1) {
        setQIndex(q => q + 1);
        setAnswered(false);
        setFeedbackMsg('');
      } else {
        setStars(s => s + (isCorrect ? correctThisRound + 1 : correctThisRound));
        setShowRoundComplete(true);
        playRoundWinMelody();
      }
    }, ANSWER_DELAY);
  }, [answered, currentQuestion, qIndex, correctThisRound, playLetterTap, playCorrectMelody, playWrongSound, playRoundWinMelody]);

  // Reset feedback when question changes
  useEffect(() => {
    if (mode) {
      const timer = setTimeout(() => {
        setAnswered(false);
        setFeedbackMsg('');
      }, FEEDBACK_RESET_DELAY);
      return () => clearTimeout(timer);
    }
  }, [qIndex, mode]);

  // Derived values for round complete screen
  const roundCompleteData = useMemo(() => {
    if (!showRoundComplete) return null;
    const earned = correctThisRound;
    return {
      emoji: earned === 5 ? '🏆' : earned >= 3 ? '🎉' : '💪',
      title: earned === 5 ? 'Perfect!' : earned >= 3 ? 'Great Job!' : 'Keep Practicing!',
      starsEarned: earned,
    };
  }, [showRoundComplete, correctThisRound]);

  // Render: Mode selection screen
  if (!mode) {
    return (
      <div className="app">
        <Header stars={stars} streak={streak} />
        <LevelSelect mode={mode} onModeChange={startRound} />
      </div>
    );
  }

  // Render: Round complete screen
  if (showRoundComplete && roundCompleteData) {
    return (
      <div className="app">
        <Header stars={stars} streak={0} />
        <RoundComplete
          emoji={roundCompleteData.emoji}
          title={roundCompleteData.title}
          starsEarned={roundCompleteData.starsEarned}
          correctThisRound={correctThisRound}
          onPlayAgain={() => startRound(mode)}
        />
      </div>
    );
  }

  // Render: Question screen
  return (
    <div className="app">
      <Header stars={stars} streak={streak} />
      <LevelSelect mode={mode} onModeChange={startRound} />
      <Progress 
        current={qIndex + 1} 
        total={QUESTIONS_PER_ROUND} 
      />
      <QuestionCard
        question={currentQuestion}
        feedbackMsg={feedbackMsg}
        feedbackColor={feedbackColor}
      />
      <AnswerGrid
        choices={choices}
        onAnswer={currentQuestion?.type === 'math' ? handleMathAnswer : handleSpellAnswer}
        disabled={answered}
        isSpell={currentQuestion?.type === 'spell'}
      />
    </div>
  );
}

export default App;
