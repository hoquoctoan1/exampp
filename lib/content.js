// Đọc và kiểm dữ liệu bài học theo docs/content-contract.md.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

export const DAY_COUNT = 28;
const BLOCK_TYPES = ['paragraph', 'flow', 'workedExample'];

export const dayFolder = (day) => `content/day-${String(day).padStart(2, '0')}`;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string' && v.trim() !== '';

function readJson(root, rel, errors) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
    if (isObject(data)) return data;
    errors.push(`${rel}: phải là một object JSON`);
  } catch (e) {
    errors.push(`${rel}: không đọc được JSON (${e.message})`);
  }
  return null;
}

/** Vài thuật ngữ chính in trên ô lịch. Ngày chưa được chọn trong key-terms.json thì lấy các thuật ngữ đầu tiên. */
export function keyTerms(root, d) {
  if (!d.lesson || !d.glossary) return [];
  const chosen = readJson(root, 'content/key-terms.json', [])?.[d.day];
  return (chosen ?? d.glossary.terms.map((t) => t.label.split(' (')[0])).slice(0, 3);
}

/** Bộ kiểm gắn tên tệp vào từng lỗi để biết phải sửa ở đâu. */
function checker(rel, errors) {
  const fail = (field, why) => {
    errors.push(`${rel}: ${field} ${why}`);
  };
  const list = (obj, key, at, { allowEmpty = false } = {}) => {
    const value = obj[key];
    if (!Array.isArray(value)) {
      fail(at + key, 'phải là mảng');
      return [];
    }
    if (!allowEmpty && value.length === 0) fail(at + key, 'đang rỗng');
    return value;
  };
  return {
    fail,
    text: (obj, key, at = '') => {
      if (!isText(obj[key])) fail(at + key, 'thiếu hoặc rỗng');
    },
    texts: (obj, key, at = '') =>
      list(obj, key, at).forEach((v, i) => {
        if (!isText(v)) fail(`${at}${key}[${i}]`, 'phải là chuỗi có nội dung');
      }),
    objects: (obj, key, at = '') => {
      const out = [];
      list(obj, key, at).forEach((value, i) => {
        const where = `${at}${key}[${i}]`;
        if (isObject(value)) out.push({ value, at: `${where}.` });
        else fail(where, 'phải là object');
      });
      return out;
    },
    pages: (obj, at) =>
      list(obj, 'sourcePages', at).forEach((p, i) => {
        if (!Number.isInteger(p) || p < 1) {
          fail(`${at}sourcePages[${i}]`, `phải là số nguyên từ 1, đang là ${JSON.stringify(p)}`);
        }
      }),
    refs: (obj, key, at, known, target, options) =>
      list(obj, key, at, options).forEach((id, i) => {
        if (!known.has(id)) fail(`${at}${key}[${i}]`, `trỏ đến ${JSON.stringify(id)} không có trong ${target}`);
      }),
    id: (obj, at, seen) => {
      if (!isText(obj.id)) return fail(`${at}id`, 'thiếu hoặc rỗng');
      if (seen.has(obj.id)) fail(`${at}id`, `bị trùng: "${obj.id}"`);
      seen.add(obj.id);
    },
    day: (obj, day) => {
      if (obj.day !== day) fail('day', `phải là số ${day}, đang là ${JSON.stringify(obj.day)}`);
    },
  };
}

function checkGlossary(glossary, day, rel, errors) {
  const c = checker(rel, errors);
  const ids = new Set();
  c.day(glossary, day);
  for (const { value: term, at } of c.objects(glossary, 'terms')) {
    c.id(term, at, ids);
    for (const key of ['label', 'quickExplanation', 'example']) c.text(term, key, at);
    c.texts(term, 'knowledgePath', at);
    c.texts(term, 'flowSteps', at);
    c.pages(term, at);
  }
  return ids;
}

function checkLesson(lesson, day, termIds, root, rel, errors) {
  const c = checker(rel, errors);
  const sectionIds = new Set();
  // Ghi chú gắn theo ngày + ID khối nên ID khối phải duy nhất trong cả ngày.
  const blockIds = new Set();
  c.day(lesson, day);
  for (const key of ['title', 'sourcePdf', 'overview']) c.text(lesson, key);
  if (isText(lesson.sourcePdf) && !pdfPath(root, lesson.sourcePdf)) {
    c.fail('sourcePdf', `phải là đường dẫn .pdf tương đối nằm trong repo, đang là "${lesson.sourcePdf}"`);
  }
  c.texts(lesson, 'objectives');
  for (const { value: section, at } of c.objects(lesson, 'sections')) {
    c.id(section, at, sectionIds);
    c.text(section, 'title', at);
    c.pages(section, at);
    if (termIds) c.refs(section, 'termIds', at, termIds, 'glossary.json', { allowEmpty: true });
    for (const { value: block, at: blockAt } of c.objects(section, 'blocks', at)) {
      c.id(block, blockAt, blockIds);
      c.text(block, 'text', blockAt);
      if (!BLOCK_TYPES.includes(block.type)) {
        c.fail(`${blockAt}type`, `phải thuộc ${BLOCK_TYPES.join(', ')}, đang là ${JSON.stringify(block.type)}`);
      } else if (block.type !== 'paragraph') {
        c.texts(block, 'steps', blockAt);
      }
    }
  }
  return sectionIds;
}

export function checkQuestions(questions, day, sectionIds, rel, errors) {
  const c = checker(rel, errors);
  const ids = new Set();
  c.day(questions, day);
  for (const { value: q, at } of c.objects(questions, 'questions')) {
    c.id(q, at, ids);
    c.text(q, 'prompt', at);
    c.text(q, 'sampleAnswer', at);
    c.texts(q, 'keyPoints', at);
    c.refs(q, 'sectionIds', at, sectionIds, 'lesson.json');
    c.pages(q, at);
  }
}

/** Đường dẫn tuyệt đối của PDF, hoặc null nếu đi ra ngoài repo hay không phải PDF. */
export function pdfPath(root, sourcePdf) {
  if (!isText(sourcePdf) || path.isAbsolute(sourcePdf) || !/\.pdf$/i.test(sourcePdf)) return null;
  const file = path.resolve(root, sourcePdf);
  return file.startsWith(path.resolve(root) + path.sep) ? file : null;
}

/**
 * status: ready | no-pdf (có bài, thiếu tệp PDF) | no-lesson | invalid.
 * Lỗi ở questions.json chỉ khóa phần luyện tập, bài giảng vẫn mở được.
 */
export function loadDay(root, day) {
  const dir = dayFolder(day);
  const files = {
    lesson: `${dir}/lesson.json`,
    glossary: `${dir}/glossary.json`,
    questions: `${dir}/questions.json`,
  };
  const errors = [];
  const questionErrors = [];
  const result = {
    day, files, errors, questionErrors,
    lesson: null, glossary: null, questions: null, pdf: null, status: 'invalid',
  };

  const missing = [files.lesson, files.glossary].filter((rel) => !fs.existsSync(path.join(root, rel)));
  if (missing.length === 2) return { ...result, status: 'no-lesson' };
  for (const rel of missing) errors.push(`${rel}: thiếu tệp`);

  const lesson = (result.lesson = readJson(root, files.lesson, errors));
  const glossary = (result.glossary = readJson(root, files.glossary, errors));
  const termIds = glossary && checkGlossary(glossary, day, files.glossary, errors);
  const sectionIds = lesson && checkLesson(lesson, day, termIds, root, files.lesson, errors);
  if (errors.length) return result;

  const questions = readJson(root, files.questions, questionErrors);
  if (questions) checkQuestions(questions, day, sectionIds, files.questions, questionErrors);
  if (!questionErrors.length) result.questions = questions;

  const pdf = pdfPath(root, lesson.sourcePdf);
  if (fs.existsSync(pdf)) result.pdf = pdf;
  result.status = result.pdf ? 'ready' : 'no-pdf';
  return result;
}

/**
 * Đếm trang bằng các đối tượng /Type /Page, kể cả trong object stream nén.
 * PDF mã hóa được đếm bằng pypdf nếu máy có. Trả null khi không đếm được.
 * PDF từng sửa nối tiếp có thể bị đếm dư.
 */
export function countPdfPages(file) {
  const raw = fs.readFileSync(file);
  const text = raw.toString('latin1');
  if (/\/Encrypt\s*(?:\d+\s+\d+\s+R|<<)/.test(text)) return countWithPypdf(file);
  const leaf = /\/Type\s*\/Page(?![A-Za-z])/g;
  let count = (text.match(leaf) ?? []).length;
  for (const m of text.matchAll(/\/ObjStm[^]*?stream\r?\n/g)) {
    try {
      const body = zlib.inflateSync(raw.subarray(m.index + m[0].length), { finishFlush: zlib.constants.Z_SYNC_FLUSH });
      count += (body.toString('latin1').match(leaf) ?? []).length;
    } catch {
      return null;
    }
  }
  return count || null;
}

function countWithPypdf(file) {
  const code = 'import sys, pypdf; print(len(pypdf.PdfReader(sys.argv[1]).pages))';
  const { status, stdout } = spawnSync('python', ['-I', '-W', 'ignore', '-c', code, file], { encoding: 'utf8', timeout: 60_000 });
  return status === 0 ? Number(stdout) || null : null;
}
