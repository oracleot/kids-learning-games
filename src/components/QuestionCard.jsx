import { useMemo, memo } from 'react';

const EMOJIS_ADD = ['🍎','🍊','🍋','🫐','🍓','🌟','🦊','🐸','🦋','🎈'];
const EMOJIS_SUB = ['🍭','🍬','🎀','💎','🐙','🌺'];

function isVowel(ch) { 
  return 'AEIOU'.includes(ch); 
}

function buildEmojiRow(q) {
  const pool = q.op === '+' ? EMOJIS_ADD : EMOJIS_SUB;
  const emoji = pool[Math.floor(Math.random() * pool.length)];
  return q.op === '+'
    ? emoji.repeat(q.n1) + ' ➕ ' + emoji.repeat(q.n2)
    : emoji.repeat(q.n1) + ' ➖ ' + '❌'.repeat(q.n2);
}

const MathView = memo(function MathView({ q }) {
  const emojiRow = useMemo(() => buildEmojiRow(q), [q]);
  
  return (
    <div id="mathView">
      <div className="emoji-row">{emojiRow}</div>
      <div className="question-text">
        <span className="num1">{q.n1}</span>
        <span className="op">{q.op}</span>
        <span className="num2">{q.n2}</span>
        <span className="eq"> = </span>
        <span className="blank">?</span>
      </div>
    </div>
  );
});

const SpellView = memo(function SpellView({ q }) {
  return (
    <div id="spellView">
      <div className="spell-pic">{q.pic}</div>
      <div className="spell-prompt">TAP THE MISSING LETTER!</div>
      <div className="vcv-hint">{q.hint}</div>
      <div className="word-blanks">
        {[...q.word].map((ch, i) => (
          <div
            key={i}
            className={`letter-slot ${
              i === q.missing 
                ? 'blank-slot' 
                : (isVowel(ch) ? 'vowel' : 'consonant')
            }`}
          >
            {i === q.missing ? '_' : ch}
          </div>
        ))}
      </div>
    </div>
  );
});

const QuestionCard = memo(function QuestionCard({ question, feedbackMsg, feedbackColor }) {
  if (!question) return null;

  return (
    <div className="question-card">
      {question.type === 'math' ? (
        <MathView q={question} />
      ) : (
        <SpellView q={question} />
      )}
      <div className="feedback-msg" style={{ color: feedbackColor }}>
        {feedbackMsg}
      </div>
    </div>
  );
});

export default QuestionCard;
