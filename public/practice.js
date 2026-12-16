// Phần luyện tập: nộp, AI chấm từng ý, sửa điểm, làm lại từng câu và reset cả ngày.
import { api, el } from './common.js';

const isGraded = (attempt) => attempt.points.every((p) => p.met !== null);
const metCount = (attempt) => attempt.points.filter((p) => p.met).length;
const scoreText = (attempts) => {
  const met = attempts.reduce((n, a) => n + metCount(a), 0);
  const total = attempts.reduce((n, a) => n + a.points.length, 0);
  return `${met}/${total} ý (${Math.round((met / total) * 100)}%)`;
};
const when = (iso) => new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

/** Lượt mới nhất của từng câu trong một lần làm. */
function latestOf(attempts, round) {
  return new Map(attempts.filter((a) => a.round === round).map((a) => [a.questionId, a]));
}

/** Bản chỉ đọc của một lượt cũ. */
function pastAttempt(attempt, title) {
  return el('details', { class: 'past' },
    el('summary', {}, `${title}, ${when(attempt.createdAt)}: ${isGraded(attempt) ? scoreText([attempt]) : 'chưa chấm'}`),
    el('p', { class: 'prompt' }, attempt.prompt),
    el('h4', {}, 'Bạn đã trả lời'),
    el('p', { class: 'note-text mine' }, attempt.answer),
    el('h4', {}, 'Kết quả từng ý'),
    el('ul', {}, attempt.points.map((p) => el('li', {},
      el('strong', {}, p.met === null ? 'Chưa chấm: ' : p.met ? 'Đạt: ' : 'Chưa đạt: '), p.text,
      p.reason && el('div', { class: 'muted' }, p.reason)))),
    el('h4', {}, 'Đáp án mẫu'),
    el('p', { class: 'note-text' }, attempt.sampleAnswer));
}

export async function mountPractice(root, { day, questions, pageLinks }) {
  let { round, attempts } = await api(`/api/days/${day}/attempts`);
  const redoing = new Set(); // Câu đang mở ô trống để làm lại.
  const grading = new Set(); // ID lượt đang chờ AI.
  const gradeErrors = new Map();
  const summary = el('section', { class: 'day-score', 'aria-label': `Điểm Ngày ${day}` });
  const cards = new Map(questions.map((q) => [q.id, el('article', { class: 'question' })]));

  const replaceAttempt = (attempt) => {
    attempts = attempts.map((a) => (a.id === attempt.id ? attempt : a));
  };

  async function grade(attempt, question) {
    grading.add(attempt.id);
    gradeErrors.delete(attempt.id);
    draw(question);
    try {
      replaceAttempt((await api(`/api/attempts/${attempt.id}/grade`, { method: 'POST', body: {} })).attempt);
    } catch (e) {
      gradeErrors.set(attempt.id, e.message);
    }
    grading.delete(attempt.id);
    draw(question);
  }

  function pointRow(attempt, question, point, index, status) {
    const mark = (met, text) => {
      const button = el('button', { type: 'button', 'aria-pressed': String(point.met === met), 'data-mark': String(met) }, text);
      button.addEventListener('click', async () => {
        try {
          replaceAttempt((await api(`/api/attempts/${attempt.id}/points`, { method: 'PUT', body: { index, met } })).attempt);
          draw(question);
          cards.get(question.id).querySelectorAll('.point')[index]?.querySelector(`[data-mark="${met}"]`).focus();
        } catch (e) {
          status.className = 'error';
          status.textContent = `Chưa lưu được điểm: ${e.message}`;
        }
      });
      return button;
    };
    return el('li', { class: 'point' },
      el('p', { class: 'point-text' }, point.text),
      point.reason && el('p', { class: 'muted' }, `AI nhận xét: ${point.reason}`),
      point.by === 'me' && el('p', { class: 'muted' }, 'Bạn đã tự chấm ý này.'),
      el('div', { class: 'marks', role: 'group', 'aria-label': `Kết quả ý ${index + 1}` }, mark(true, 'Đạt'), mark(false, 'Chưa đạt')));
  }

  function drawSubmitted(card, question, attempt, areaId) {
    const status = el('p', { role: 'status', class: 'muted' });
    const error = gradeErrors.get(attempt.id);
    if (grading.has(attempt.id)) status.textContent = 'AI đang chấm bài của bạn, thường mất vài giây, đôi khi hơn một phút. Bạn có thể xem đáp án mẫu trước.';
    else if (error) {
      status.className = 'error';
      status.textContent = `AI chưa chấm được: ${error} Bạn có thể thử lại hoặc tự chọn Đạt / Chưa đạt.`;
    } else if (!isGraded(attempt)) status.textContent = 'Lượt này chưa chấm xong.';

    const area = el('textarea', { id: areaId, rows: '6', readonly: true });
    area.value = attempt.answer;
    const redo = () => {
      redoing.add(question.id);
      draw(question);
      card.querySelector('textarea').focus();
    };
    card.append(
      area,
      el('div', { class: 'answer' },
        el('h3', { class: 'score', tabindex: '-1' }, isGraded(attempt) ? `Điểm: ${scoreText([attempt])}` : 'Điểm: chưa có'),
        status,
        el('ol', { class: 'points' }, attempt.points.map((p, i) => pointRow(attempt, question, p, i, status))),
        el('h3', {}, 'Đáp án mẫu và cách suy luận'),
        el('p', {}, attempt.sampleAnswer),
        pageLinks(question.sourcePages),
        el('div', { class: 'actions' },
          !isGraded(attempt) && !grading.has(attempt.id) &&
            el('button', { type: 'button', class: 'primary', onclick: () => grade(attempt, question) }, 'Chấm bằng AI'),
          el('button', { type: 'button', onclick: redo }, 'Làm lại'))));
  }

  function drawBlank(card, question, areaId, hasAttempt) {
    const area = el('textarea', { id: areaId, rows: '6' });
    const status = el('span', { role: 'status', class: 'error' });
    const submit = el('button', { type: 'button', class: 'primary' }, 'Nộp');
    submit.addEventListener('click', async () => {
      const answer = area.value;
      status.textContent = '';
      if (!answer.trim()) {
        status.textContent = 'Bạn hãy nhập câu trả lời trước khi nộp.';
        area.focus();
        return;
      }
      submit.disabled = area.readOnly = true;
      try {
        const url = `/api/days/${day}/questions/${encodeURIComponent(question.id)}/submit`;
        const { attempt } = await api(url, { method: 'POST', body: { answer } });
        attempts = [...attempts, attempt];
        redoing.delete(question.id);
        grade(attempt, question);
        card.querySelector('.score').focus({ preventScroll: true });
      } catch (e) {
        status.textContent = `Chưa nộp được: ${e.message} Câu trả lời của bạn vẫn còn ở đây.`;
        submit.disabled = area.readOnly = false;
      }
    });
    const cancel = () => {
      redoing.delete(question.id);
      draw(question);
    };
    card.append(area, el('div', { class: 'actions' },
      submit, hasAttempt && el('button', { type: 'button', onclick: cancel }, 'Quay lại lượt vừa rồi'), status));
  }

  function draw(question) {
    const card = cards.get(question.id);
    const index = questions.indexOf(question);
    const mine = attempts.filter((a) => a.round === round && a.questionId === question.id);
    const latest = mine.at(-1);
    const blank = !latest || redoing.has(question.id);
    const areaId = `answer-${index}`;
    // AI chấm xong trong lúc người học đang gõ lượt mới thì giữ nguyên chữ đang gõ.
    const typed = blank ? card.querySelector('textarea:not([readonly])') : null;
    const draft = typed && { text: typed.value, focused: document.activeElement === typed, at: typed.selectionStart };

    card.replaceChildren(
      el('h3', {}, `Câu ${index + 1}`),
      el('p', { class: 'prompt' }, question.prompt),
      el('label', { for: areaId }, 'Câu trả lời của bạn'));
    if (blank) drawBlank(card, question, areaId, Boolean(latest));
    else drawSubmitted(card, question, latest, areaId);
    if (draft) {
      const area = card.querySelector('textarea');
      area.value = draft.text;
      if (draft.focused) {
        area.focus({ preventScroll: true });
        area.setSelectionRange(draft.at, draft.at);
      }
    }
    const past = blank ? mine : mine.slice(0, -1);
    if (past.length) {
      card.append(el('div', { class: 'history' },
        el('h4', {}, 'Các lượt trước của câu này'), past.map((a, i) => pastAttempt(a, `Lượt ${i + 1}`))));
    }
    drawSummary();
  }

  async function reset() {
    const message = `Bắt đầu lại Ngày ${day}? Mọi câu sẽ về ô trống. Bài làm và điểm lần ${round} vẫn được giữ để xem lại.`;
    if (!confirm(message)) return;
    try {
      ({ round, attempts } = await api(`/api/days/${day}/reset`, { method: 'POST', body: {} }));
    } catch (e) {
      summary.append(el('p', { class: 'error', role: 'alert' }, `Chưa reset được: ${e.message}`));
      return;
    }
    redoing.clear();
    for (const card of cards.values()) card.replaceChildren();
    questions.forEach(draw);
    summary.scrollIntoView({ block: 'nearest' });
  }

  function drawSummary() {
    const latest = latestOf(attempts, round);
    const done = questions.map((q) => latest.get(q.id)).filter((a) => a && isGraded(a));
    const complete = done.length === questions.length;
    const openRounds = [...summary.querySelectorAll('.round[open]')].map((d) => d.dataset.round);
    const rounds = [];
    for (let r = round - 1; r >= 1; r--) {
      const old = attempts.filter((a) => a.round === r);
      const last = [...latestOf(attempts, r).values()].filter(isGraded);
      rounds.push(el('details', { class: 'round', 'data-round': r, open: openRounds.includes(String(r)) },
        el('summary', {}, `Lần ${r}: ${scoreText(last)}`),
        old.map((a) => {
          const number = questions.findIndex((q) => q.id === a.questionId) + 1;
          return pastAttempt(a, number ? `Câu ${number}` : 'Câu đã bỏ');
        })));
    }
    summary.replaceChildren(
      el('p', { class: complete ? 'total complete' : 'total' }, complete
        ? `Điểm Ngày ${day}, lần ${round}: ${scoreText(done)}`
        : `Lần ${round}: đã chấm ${done.length}/${questions.length} câu`),
      el('p', { class: 'muted' }, complete
        ? 'Điểm tính theo lượt mới nhất của từng câu.'
        : 'Điểm của ngày hiện khi mọi câu đã được chấm. Lúc đó bạn cũng có thể làm lại cả ngày.'),
      el('div', { class: 'progress', 'aria-hidden': 'true' }, questions.map((q) => {
        const a = latest.get(q.id);
        return el('i', { class: a && isGraded(a) && 'graded' });
      })),
      el('button', { type: 'button', disabled: !complete, onclick: reset }, 'Làm lại cả ngày (reset)'),
      ...(rounds.length ? [el('h3', {}, 'Các lần làm trước'), ...rounds] : []));
  }

  root.replaceChildren(summary, ...cards.values());
  questions.forEach(draw);
}
