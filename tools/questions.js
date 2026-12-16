// Công cụ soạn câu hỏi trong phiên Claude Code.
//   node tools/questions.js brief 1     in mục tiêu, bằng chứng, lời giảng, trang nguồn để soạn câu
//   node tools/questions.js publish 1   kiểm content/day-01/questions.draft.json rồi xuất questions.json
//
// Bản nháp có cấu trúc của questions.json, mỗi câu thêm hai trường chỉ dùng khi duyệt:
//   review: lời tự giải độc lập của người soạn, viết mà không chép sampleAnswer
//   checks: [{ "expr": "3000 / 1000000 * 2", "equals": 0.006 }], để [] nếu câu không có phép tính
import fs from 'node:fs';
import path from 'node:path';
import { checkQuestions, countPdfPages, dayFolder, loadDay } from '../lib/content.js';

const root = path.resolve(process.env.EXAMPP_ROOT ?? path.join(import.meta.dirname, '..'));
const [command, dayText] = process.argv.slice(2);
const day = Number(dayText);

function stop(lines) {
  for (const line of [lines].flat()) console.error(`LỖI  ${line}`);
  process.exit(1);
}

/** Đọc bảng trong teaching-plan.md: ID mục | trang | làm được gì | điểm dễ mắc | cách dạy | bằng chứng. */
function planRows(markdown) {
  const rows = new Map();
  for (const line of markdown.split(/\r?\n/)) {
    if (!line.startsWith('|')) continue;
    const cells = line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
    if (cells.length !== 6 || /^[-: ]*$/.test(cells[0])) continue;
    const id = cells[0].match(/`([^`]+)`/)?.[1] ?? cells[0];
    rows.set(id, { goal: cells[2], pitfall: cells[3], evidence: cells[5] });
  }
  return rows;
}

function evaluate(expr) {
  // Chỉ nhận số, phép tính, ngoặc và vài hàm toán.
  if (!/^(?:[\d.\s+\-*/(),]|sqrt|exp|log|e(?=[+-]?\d))+$/.test(expr)) throw new Error('biểu thức chứa ký tự không cho phép');
  return Function('sqrt', 'exp', 'log', `"use strict"; return (${expr});`)(Math.sqrt, Math.exp, Math.log);
}

function brief(lesson, glossary) {
  const planFile = `${dayFolder(day)}/teaching-plan.md`;
  if (!fs.existsSync(path.join(root, planFile))) stop(`${planFile}: thiếu tệp`);
  const plan = planRows(fs.readFileSync(path.join(root, planFile), 'utf8'));
  const missing = lesson.sections.filter((s) => !plan.has(s.id)).map((s) => `${planFile}: không có dòng cho mục "${s.id}"`);
  const extra = [...plan.keys()].filter((id) => /^[a-z0-9-]+$/.test(id) && !lesson.sections.some((s) => s.id === id));
  if (missing.length) stop(missing);
  for (const id of extra) console.log(`CHÚ Ý  Kế hoạch có mục "${id}" nhưng lesson.json không có.`);

  const terms = new Map(glossary.terms.map((t) => [t.id, t.label]));
  console.log(`# Ngày ${day}: ${lesson.title}\n\nMục tiêu bài:\n${lesson.objectives.map((o) => `- ${o}`).join('\n')}`);
  for (const s of lesson.sections) {
    const { goal, pitfall, evidence } = plan.get(s.id);
    console.log(`\n## ${s.id}: ${s.title} (trang ${s.sourcePages.join(', ')})`);
    console.log(`Làm được: ${goal}\nDễ mắc: ${pitfall}\nBằng chứng đã hiểu: ${evidence}`);
    console.log(`Thuật ngữ đã dạy: ${s.termIds.map((id) => terms.get(id)).join(', ') || 'không có'}\n`);
    for (const b of s.blocks) console.log([b.text, ...(b.steps ?? []).map((x, i) => `  ${i + 1}. ${x}`)].join('\n'));
  }
}

function publish({ lesson, files, pdf }) {
  const draftFile = files.questions.replace(/\.json$/, '.draft.json');
  if (!fs.existsSync(path.join(root, draftFile))) stop(`${draftFile}: thiếu bản nháp`);
  let draft;
  try {
    draft = JSON.parse(fs.readFileSync(path.join(root, draftFile), 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    stop(`${draftFile}: không đọc được JSON (${e.message})`);
  }
  const errors = [];
  checkQuestions(draft, day, new Set(lesson.sections.map((s) => s.id)), draftFile, errors);
  if (errors.length) stop(errors);

  const pages = pdf && countPdfPages(pdf);
  draft.questions.forEach((q, i) => {
    const at = `${draftFile}: questions[${i}]`;
    if (typeof q.review !== 'string' || !q.review.trim()) errors.push(`${at}.review thiếu lời tự giải`);
    if (!Array.isArray(q.checks)) errors.push(`${at}.checks phải là mảng, để [] nếu không có phép tính`);
    for (const [j, c] of (Array.isArray(q.checks) ? q.checks : []).entries()) {
      try {
        const got = evaluate(String(c.expr));
        const ok = typeof c.equals === 'number' && Math.abs(got - c.equals) <= Math.max(1e-12, Math.abs(c.equals) * 1e-3);
        if (!ok) errors.push(`${at}.checks[${j}]: ${c.expr} = ${got}, bản nháp ghi ${c.equals}`);
      } catch (e) {
        errors.push(`${at}.checks[${j}]: ${e.message}`);
      }
    }
    for (const p of q.sourcePages) if (pages && p > pages) errors.push(`${at} dẫn trang ${p}, PDF chỉ có ${pages} trang`);
  });
  if (errors.length) stop(errors);

  const questions = draft.questions.map(({ id, prompt, sampleAnswer, keyPoints, sectionIds, sourcePages }) => ({
    id, prompt, sampleAnswer, keyPoints, sectionIds, sourcePages,
  }));
  fs.writeFileSync(path.join(root, files.questions), `${JSON.stringify({ day, questions }, null, 2)}\n`);
  const covered = new Set(questions.flatMap((q) => q.sectionIds));
  console.log(`Đã xuất ${files.questions}: ${questions.length} câu.`);
  for (const s of lesson.sections) if (!covered.has(s.id)) console.log(`CHÚ Ý  Mục "${s.id}" chưa có câu hỏi.`);
}

if (!['brief', 'publish'].includes(command) || !Number.isInteger(day)) {
  stop('Cách dùng: node tools/questions.js <brief|publish> <ngày>');
}
const data = loadDay(root, day);
if (data.status === 'no-lesson') stop([`${data.files.lesson}: thiếu tệp`, `${data.files.glossary}: thiếu tệp`]);
if (data.status === 'invalid') stop(data.errors);
if (command === 'brief') brief(data.lesson, data.glossary);
else publish(data);
