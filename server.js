const express = require('express');
const path = require('path');

const app = express();

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Quiz answer key (kept server-side so it's never exposed to the client) ─
const CORRECT_ANSWERS = {
  q1: 'B',
  q2: 'C',
  q3: 'A',
  q4: 'B',
  q5: 'C',
  q6: 'C',
  q7: 'B',
};

const QUESTION_LABELS = {
  q1: 'Question 1 — The CRAFT Framework: Letter C',
  q2: 'Question 2 — Identifying a Well-Structured Prompt',
  q3: 'Question 3 — Role Instructions',
  q4: 'Question 4 — The Main Problem',
  q5: 'Question 5 — Format Element',
  q6: 'Question 6 — What NOT to Do',
  q7: 'Question 7 — Best Prompt for the Task',
};

const EXPLANATIONS = {
  q1: 'C stands for <strong>Context</strong> — providing background information about who you are and what the situation is.',
  q2: 'Option C includes all five CRAFT elements: <strong>Role</strong> (economics tutor), <strong>Context</strong> (first-year student), <strong>Action</strong> (explain), <strong>Format</strong> (200 words, paragraph), and <strong>Tone</strong> (accessible language).',
  q3: '<strong>True.</strong> Assigning a role helps the AI adopt the right tone, expertise level, and perspective, which consistently improves output quality.',
  q4: 'The prompt gives the AI no information about <strong>audience, format, length, or purpose</strong> — so the output will be generic and likely unhelpful.',
  q5: '<strong>Format</strong> specifies how the output should be structured: bullet points, numbered list, table, paragraphs, or a specific word count.',
  q6: 'Effective prompts are <strong>specific and detailed</strong>. Vagueness forces the AI to guess, which leads to generic, unfocused responses.',
  q7: 'Option B clearly states the <strong>role</strong>, <strong>task</strong>, <strong>format</strong> (5 bullet points, max 20 words each), and <strong>focus area</strong> — giving the AI everything it needs to produce a precise output.',
};

// ── POST /api/quiz ─────────────────────────────────────────────────────────
app.post('/api/quiz', (req, res) => {
  const { answers } = req.body;

  if (!answers || typeof answers !== 'object') {
    return res.status(400).json({ error: 'Invalid request: answers object required.' });
  }

  let score = 0;
  const results = {};

  for (const [q, correctAnswer] of Object.entries(CORRECT_ANSWERS)) {
    const userAnswer = (answers[q] || '').toUpperCase();
    const correct = userAnswer === correctAnswer;
    if (correct) score++;

    results[q] = {
      label: QUESTION_LABELS[q],
      correct,
      userAnswer: userAnswer || null,
      correctAnswer,
      explanation: EXPLANATIONS[q],
    };
  }

  const total = Object.keys(CORRECT_ANSWERS).length;
  const percentage = Math.round((score / total) * 100);

  let feedback;
  if (percentage === 100)     feedback = 'Perfect score! You have mastered effective prompt writing.';
  else if (percentage >= 71)  feedback = 'Great work! You have a solid understanding of prompt writing.';
  else if (percentage >= 57)  feedback = 'Good effort! Review the questions you missed on the Learn page.';
  else                        feedback = 'Keep going! Revisit the Learn page and try again — practice makes perfect.';

  res.json({ score, total, percentage, feedback, results });
});

// ── Fallback: serve index for any unmatched route ─────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`PromptSmart running → http://localhost:${PORT}`);
});
