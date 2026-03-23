import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import LevelSelect from './components/LevelSelect';
import Progress from './components/Progress';
import QuestionCard from './components/QuestionCard';
import AnswerGrid from './components/AnswerGrid';
import RoundComplete from './components/RoundComplete';
import { useAudio } from './hooks/useAudio';
import { SPELL_WORDS } from './data/spellWords';
import './App.css';

function makeMathQ(op) {
  const isAdd = op === 'add' || (op === 'mix' && Math.random() > 0.5);
  const n1 = Math.floor(Math.random() * 6) + 1;
  const n2 = Math.floor(Math.random() * 6) + 1;
  return {
    type: 'math',
    op: isAdd ? '+' : '-',
    n1: isAdd ? n1 : n1 + n2,
    n2: n1,
    ans: isAdd ? n1 + n2 : n1,
  };
}

function makeSpellQ() {
  const w = SPELL_WORDS[Math.floor(Math.random() * SPELL_WORDS.length)];
  const missing = Math.floor(Math.random() * w.word.length);
  return {
    type: 'spell',
    word: w.word,
    pic: w.pic,
    missing,
    hint: w.hint,
    ans: w.word[missing],
  };
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildMathChoices(ans) {
  const choices = new Set([ans]);
  while (choices.size < 4) {
    const offset = Math.floor(Math.random() * 5) - 2;
    if (offset !== 0) choices.add(ans + offset);
  }
  return shuffle([...choices]);
}

function buildLetterChoices(ans) {
  const vowels = 'AEIOU';
  const consonants = 'BCDFGHJKLMNPQRSTVWXYZ';
  const isVowel = vowels.includes(ans);
  const pool = isVowel ? vowels : consonants;
  const choices = new Set([ans]);
  while (choices.size < 4) {
    const r = pool[Math.floor(Math.random() * pool.length)];
    if (r !== ans) choices.add(r);
  }
  return shuffle([...choices]);
}

function App() {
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

  const { playCorrectMelody, playWrongSound, playRoundWinMelody, playLetterTap } = useAudio();

  const question = questions[qIndex];
  const choices = question
    ? (question.type === 'math'
        ? buildMathChoices(question.ans)
        : buildLetterChoices(question.ans))
    : [];

  const startRound = useCallback((selectedMode) => {
    setMode(selectedMode);
    const qs = [];
    for (let i = 0; i < 5; i++) {
      if (selectedMode === 'spell') {
        qs.push(makeSpellQ());
      } else {
        qs.push(makeMathQ(selectedMode));
      }
    }
    setQuestions(qs);
    setQIndex(0);
    setCorrectThisRound(0);
    setShowRoundComplete(false);
    setFeedbackMsg('');
    setAnswered(false);
  }, []);

  const handleMathAnswer = (val) => {
    if (answered) return;
    setAnswered(true);
    if (val === question.ans) {
      setFeedbackMsg('⭐ Great job! ⭐');
      setFeedbackColor('#4ade80');
      playCorrectMelody();
      setCorrectThisRound(c => c + 1);
      setStreak(s => s + 1);
    } else {
      setFeedbackMsg(`Oops! The answer was ${question.ans}`);
      setFeedbackColor('#f87171');
      playWrongSound();
      setStreak(0);
    }
    setTimeout(() => {
      if (qIndex < 4) {
        setQIndex(q => q + 1);
        setAnswered(false);
        setFeedbackMsg('');
      } else {
        const earned = correctThisRound + (val === question.ans ? 1 : 0);
        const newStars = stars + earned;
        setStars(newStars);
        setShowRoundComplete(true);
        playRoundWinMelody();
      }
    }, 1200);
  };

  const handleSpellAnswer = (val, idx) => {
    if (answered) return;
    playLetterTap(idx);
    setAnswered(true);
    if (val === question.ans) {
      setFeedbackMsg('⭐ Fantastic! ⭐');
      setFeedbackColor('#4ade80');
      playCorrectMelody();
      setCorrectThisRound(c => c + 1);
      setStreak(s => s + 1);
    } else {
      setFeedbackMsg(`The answer was ${question.ans}`);
      setFeedbackColor('#f87171');
      playWrongSound();
      setStreak(0);
    }
    setTimeout(() => {
      if (qIndex < 4) {
        setQIndex(q => q + 1);
        setAnswered(false);
        setFeedbackMsg('');
      } else {
        const earned = correctThisRound + (val === question.ans ? 1 : 0);
        const newStars = stars + earned;
        setStars(newStars);
        setShowRoundComplete(true);
        playRoundWinMelody();
      }
    }, 1200);
  };

  useEffect(() => {
    if (mode) {
      const timer = setTimeout(() => {
        setAnswered(false);
        setFeedbackMsg('');
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [qIndex, mode]);

  if (!mode) {
    return (
      <div className="app">
        <Header stars={stars} streak={streak} />
        <LevelSelect mode={mode} onModeChange={startRound} />
      </div>
    );
  }

  if (showRoundComplete) {
    const earned = correctThisRound;
    const emoji = earned === 5 ? '🏆' : earned >= 3 ? '🎉' : '💪';
    const title = earned === 5 ? 'Perfect!' : earned >= 3 ? 'Great Job!' : 'Keep Practicing!';
    return (
      <div className="app">
        <Header stars={stars} streak={0} />
        <RoundComplete
          emoji={emoji}
          title={title}
          starsEarned={earned}
          correctThisRound={correctThisRound}
          onPlayAgain={() => startRound(mode)}
        />
      </div>
    );
  }

  return (
    <div className="app">
      <Header stars={stars} streak={streak} />
      <LevelSelect mode={mode} onModeChange={startRound} />
      <Progress current={qIndex + 1} total={5} />
      <QuestionCard
        question={question}
        feedbackMsg={feedbackMsg}
        feedbackColor={feedbackColor}
      />
      <AnswerGrid
        choices={choices}
        onAnswer={question.type === 'math' ? handleMathAnswer : handleSpellAnswer}
        disabled={answered}
        isSpell={question?.type === 'spell'}
      />
    </div>
  );
}

export default App;
