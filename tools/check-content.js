// Kiểm dữ liệu: `npm run check` cho mọi ngày đã có thư mục, `npm run check -- 1` cho một ngày.
import fs from 'node:fs';
import path from 'node:path';
import { DAY_COUNT, countPdfPages, dayFolder, loadDay } from '../lib/content.js';

const root = path.resolve(process.env.EXAMPP_ROOT ?? path.join(import.meta.dirname, '..'));
const asked = process.argv.slice(2).map(Number);
if (asked.some((d) => !Number.isInteger(d) || d < 1 || d > DAY_COUNT)) {
  console.error(`Ngày phải là số nguyên từ 1 đến ${DAY_COUNT}.`);
  process.exit(2);
}
const exists = (rel) => fs.existsSync(path.join(root, rel));
const allDays = Array.from({ length: DAY_COUNT }, (_, i) => i + 1);
const days = asked.length ? asked : allDays.filter((d) => exists(dayFolder(d)));
if (!days.length) console.log('Chưa có ngày nào trong content/.');

const fold = (s) => s.normalize('NFC').toLowerCase();

function checkDay(day) {
  const d = loadDay(root, day);
  const errors = [...d.errors, ...d.questionErrors];
  const notes = [];
  const plan = `${dayFolder(day)}/teaching-plan.md`;
  if (!exists(plan)) errors.push(`${plan}: thiếu tệp`);
  if (d.status === 'no-lesson') errors.push(`${d.files.lesson}: thiếu tệp`, `${d.files.glossary}: thiếu tệp`);
  if (d.status === 'no-lesson' || d.status === 'invalid') return { errors, notes };

  if (!exists(d.files.questions)) notes.push(`${d.files.questions}: chưa có`);
  for (const t of d.glossary.terms) {
    const name = fold(t.label.split('(')[0].trim());
    if (!t.flowSteps.some((s) => fold(s).includes(name))) {
      notes.push(`${d.files.glossary}: "${t.id}" không có bước nào trong flowSteps nhắc tên "${t.label}", sơ đồ sẽ không tô được vị trí`);
    }
  }

  if (!d.pdf) {
    errors.push(`${d.files.lesson}: sourcePdf trỏ đến "${d.lesson.sourcePdf}" nhưng không có tệp này`);
    return { errors, notes };
  }
  const total = countPdfPages(d.pdf);
  if (total === null) {
    notes.push(`Không đếm được số trang của ${d.lesson.sourcePdf}, cần kiểm sourcePages bằng mắt`);
    return { errors, notes };
  }
  notes.push(`${d.lesson.sourcePdf}: ${total} trang`);
  const groups = [
    [d.files.lesson, d.lesson.sections],
    [d.files.glossary, d.glossary.terms],
    [d.files.questions, d.questions?.questions ?? []],
  ];
  for (const [file, items] of groups) {
    for (const item of items) {
      for (const p of item.sourcePages) {
        if (p > total) errors.push(`${file}: "${item.id}" dẫn trang ${p}, PDF chỉ có ${total} trang`);
      }
    }
  }
  return { errors, notes };
}

for (const day of days) {
  const { errors, notes } = checkDay(day);
  console.log(`Ngày ${day}: ${errors.length ? `${errors.length} lỗi` : 'đạt'}`);
  for (const e of errors) console.log(`  LỖI  ${e}`);
  for (const n of notes) console.log(`  -    ${n}`);
  if (errors.length) process.exitCode = 1;
}
