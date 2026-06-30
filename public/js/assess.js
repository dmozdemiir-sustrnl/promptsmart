/* ── Assess page: quiz logic ───────────────────────────────────────────── */
(function () {
  const TOTAL = 7;
  const form        = document.getElementById('quiz-form');
  const submitBtn   = document.getElementById('submit-btn');
  const progressBar = document.getElementById('progress-bar');
  const progressLbl = document.getElementById('progress-label');
  const submitHint  = document.getElementById('submit-hint');
  const resultsDiv  = document.getElementById('quiz-results');
  const scoreEl     = document.getElementById('score-display');
  const feedbackEl  = document.getElementById('score-feedback');
  const resultsList = document.getElementById('results-list');

  let answered = {};

  /* ── Track selections & update progress ── */
  form.addEventListener('change', e => {
    const radio = e.target;
    if (radio.type !== 'radio') return;

    const name = radio.name;
    answered[name] = radio.value;

    /* Highlight selected option */
    document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
      r.closest('.option-label').classList.toggle('selected', r.checked);
    });

    /* Mark card as answered */
    const card = document.getElementById(`card-${name}`);
    if (card) card.classList.add('answered');

    /* Update progress */
    const count = Object.keys(answered).length;
    const pct   = Math.round((count / TOTAL) * 100);
    progressBar.style.width = pct + '%';
    progressLbl.textContent = `${count} / ${TOTAL} answered`;

    if (count === TOTAL) {
      submitBtn.disabled = false;
      submitHint.textContent = 'All questions answered — ready to submit!';
      submitHint.style.color = 'var(--success)';
    }
  });

  /* ── Submit ── */
  form.addEventListener('submit', async e => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Checking…';

    try {
      const res  = await fetch('/api/quiz', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ answers: answered }),
      });
      const data = await res.json();
      showResults(data);
    } catch (err) {
      alert('Something went wrong. Please check your connection and try again.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Quiz →';
    }
  });

  /* ── Render results ── */
  function showResults(data) {
    scoreEl.textContent     = `${data.score} / ${data.total}`;
    feedbackEl.textContent  = data.feedback;
    resultsList.innerHTML   = '';

    for (const [q, r] of Object.entries(data.results)) {
      const icon  = r.correct ? '✓' : '✗';
      const cls   = r.correct ? 'correct' : 'wrong';
      const badge = r.correct ? 'correct' : 'wrong';

      const item = document.createElement('div');
      item.className = `result-item result-item--${cls}`;
      item.innerHTML = `
        <div class="result-item__header">
          <span class="result-badge result-badge--${badge}">${icon}</span>
          <span class="result-item__label">${r.label}</span>
        </div>
        <div class="result-item__body">
          ${r.correct
            ? `<strong>Correct!</strong> ${r.explanation}`
            : `<strong>Your answer:</strong> ${r.userAnswer || 'Not answered'} &nbsp;·&nbsp;
               <strong>Correct answer:</strong> ${r.correctAnswer}<br/><br/>
               ${r.explanation}`
          }
        </div>`;
      resultsList.appendChild(item);
    }

    form.style.display = 'none';
    document.getElementById('bottom-nav').style.display = 'none';
    resultsDiv.classList.add('visible');
    resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ── Reset ── */
  window.resetQuiz = function () {
    answered = {};
    form.reset();
    form.style.display = 'flex';
    document.getElementById('bottom-nav').style.display = 'flex';
    resultsDiv.classList.remove('visible');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submit Quiz →';
    submitHint.textContent = 'Answer all 7 questions to submit.';
    submitHint.style.color = '';
    progressBar.style.width = '0%';
    progressLbl.textContent = '0 / 7 answered';

    document.querySelectorAll('.option-label').forEach(l => l.classList.remove('selected'));
    document.querySelectorAll('.question-card').forEach(c => c.classList.remove('answered'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
})();
