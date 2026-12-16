import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { DAY_COUNT, keyTerms, loadDay } from './lib/content.js';
import { dayProgress, openAttempts } from './lib/attempts.js';
import { gradeWithClaude } from './lib/grader.js';
import { openNotes } from './lib/notes.js';
import { openReading } from './lib/reading.js';
import { createSpeaker, spokenText } from './lib/speech.js';

const MAX_BODY = 200_000;
const MAX_READING = 5 * 60_000; // Trang học gửi mỗi 15 giây, chừa chỗ cho lần gửi lại khi mất kết nối.
const MAX_SPEECH = 1000; // Trang học gửi từng câu.
const PUBLIC = path.join(import.meta.dirname, 'public');
const ASSETS = {
  '/app.js': 'text/javascript; charset=utf-8',
  '/common.js': 'text/javascript; charset=utf-8',
  '/practice.js': 'text/javascript; charset=utf-8',
  '/reading.js': 'text/javascript; charset=utf-8',
  '/slides.js': 'text/javascript; charset=utf-8',
  '/logo.svg': 'image/svg+xml',
  '/logo-moc.svg': 'image/svg+xml',
  '/logo-thuy.svg': 'image/svg+xml',
  '/speech.js': 'text/javascript; charset=utf-8',
  '/style.css': 'text/css; charset=utf-8',
  '/theme.css': 'text/css; charset=utf-8',
  '/theme.js': 'text/javascript; charset=utf-8',
};

// PDF.js vẽ slide gốc ngay trong trang học.
const VENDOR_TYPES = { '.mjs': 'text/javascript', '.js': 'text/javascript', '.wasm': 'application/wasm' };

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(data));
}

function sendFile(res, file, headers) {
  const stream = fs.createReadStream(file);
  stream.once('open', () => {
    res.writeHead(200, { 'cache-control': 'no-cache', ...headers });
    stream.pipe(res);
  });
  stream.once('error', () => {
    if (res.headersSent) res.destroy();
    else sendJson(res, 404, { error: 'Không đọc được tệp.' });
  });
}

/** Gửi PDF theo từng khoảng byte để trình xem chỉ tải những slide đang cần. */
function sendPdf(req, res, file, headers) {
  const { size } = fs.statSync(file);
  const m = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
  const base = { 'cache-control': 'no-cache', 'accept-ranges': 'bytes', ...headers };
  const start = m ? Number(m[1]) : 0;
  const end = m?.[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (m && start > end) {
    res.writeHead(416, { 'content-range': `bytes */${size}` });
    return res.end();
  }
  res.writeHead(m ? 206 : 200, {
    ...base, 'content-length': end - start + 1, ...(m && { 'content-range': `bytes ${start}-${end}/${size}` }),
  });
  const stream = fs.createReadStream(file, { start, end });
  stream.once('error', () => res.destroy());
  res.once('close', () => stream.destroy()); // Trình xem hay bỏ dở lượt tải khi lật nhanh.
  stream.pipe(res);
}

async function readBody(req) {
  // Bắt buộc JSON để trang web khác không gửi form chéo vào máy chủ cục bộ.
  if (!req.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'Cần gửi JSON.');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new HttpError(413, 'Nội dung quá dài.');
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {}
  if (!body || typeof body !== 'object') throw new HttpError(400, 'JSON không hợp lệ.');
  return body;
}

function clientId(req) {
  const id = req.headers['x-client-id'];
  if (!/^[0-9a-f-]{36}$/i.test(id ?? '')) throw new HttpError(400, 'Thiếu định danh trình duyệt.');
  return id;
}

function parseDay(text) {
  const day = Number(text);
  if (!Number.isInteger(day) || day < 1 || day > DAY_COUNT) throw new HttpError(404, 'Không có ngày này.');
  return day;
}

function parseNote({ kind, targetId, text, quote = '', occurrence = 0 }) {
  const ok =
    ['term', 'block'].includes(kind) &&
    typeof targetId === 'string' && targetId !== '' &&
    typeof text === 'string' &&
    typeof quote === 'string' && (kind === 'block') === (quote !== '') &&
    Number.isInteger(occurrence) && occurrence >= 0;
  if (!ok) throw new HttpError(400, 'Ghi chú không hợp lệ.');
  return { kind, targetId, text, quote, occurrence };
}

export function createServer({ root, dbFile, grade = gradeWithClaude, speaker = createSpeaker(import.meta.dirname) }) {
  const notes = openNotes(dbFile);
  const attempts = openAttempts(dbFile);
  const reading = openReading(dbFile);
  const grading = new Map(); // ID lượt → lời gọi đang chạy, để bấm hai lần không chấm hai lần.

  const progress = (client, { day, questions }) =>
    dayProgress((questions?.questions ?? []).map((q) => q.id), attempts.list(client, day), attempts.round(client, day));

  async function gradeAttempt(client, attempt) {
    const { id, prompt, sampleAnswer, answer, points } = attempt;
    let results;
    try {
      results = await grade({ prompt, sampleAnswer, answer, keyPoints: points.map((p) => p.text) });
    } catch (e) {
      throw new HttpError(502, `${e.message}.`);
    }
    // Đọc lại vì người học có thể đã tự chấm vài ý trong lúc chờ. Ý tự chấm được giữ nguyên.
    const current = attempts.get(client, id).points;
    return attempts.savePoints(client, id, current.map((p, i) => (p.by === 'me' ? p : { ...p, ...results[i], by: 'ai' })));
  }

  async function handle(req, res) {
    const { pathname } = new URL(req.url, 'http://localhost');
    const route = `${req.method} ${pathname}`;
    let m;

    if (route === 'GET /api/days') {
      const client = clientId(req);
      const days = Array.from({ length: DAY_COUNT }, (_, i) => {
        const d = loadDay(root, i + 1);
        const lesson = d.status === 'invalid' ? null : d.lesson;
        return {
          day: d.day, status: d.status, title: lesson?.title ?? null,
          progress: progress(client, d), heat: reading.heat(client, d.day, lesson).heat,
          keyTerms: lesson ? keyTerms(root, d) : [],
        };
      });
      return sendJson(res, 200, { days });
    }

    if ((m = route.match(/^GET \/api\/days\/(\d+)$/))) {
      const d = loadDay(root, parseDay(m[1]));
      const open = d.status === 'ready' || d.status === 'no-pdf';
      return sendJson(res, 200, {
        day: d.day,
        status: d.status,
        errors: d.errors,
        lesson: open ? d.lesson : null,
        terms: open ? d.glossary.terms : [],
        // Chỉ chọn các trường của đề. Đáp án trả ở lượt nộp.
        questions: (d.questions?.questions ?? []).map(({ id, prompt, sectionIds, sourcePages }) => ({
          id, prompt, sectionIds, sourcePages,
        })),
        questionErrors: d.questionErrors,
      });
    }

    if ((m = route.match(/^GET \/api\/days\/(\d+)\/pdf$/))) {
      const { pdf } = loadDay(root, parseDay(m[1]));
      if (!pdf) throw new HttpError(404, 'Chưa có tệp PDF của ngày này.');
      return sendPdf(req, res, pdf, {
        'content-type': 'application/pdf',
        'content-disposition': `inline; filename*=UTF-8''${encodeURIComponent(path.basename(pdf))}`,
      });
    }

    if ((m = route.match(/^POST \/api\/days\/(\d+)\/questions\/([^/]+)\/submit$/))) {
      const client = clientId(req);
      const day = parseDay(m[1]);
      const { questions } = loadDay(root, day);
      const id = decodeURIComponent(m[2]);
      const { answer } = await readBody(req);
      if (typeof answer !== 'string' || !answer.trim()) {
        throw new HttpError(400, 'Bạn hãy nhập câu trả lời trước khi nộp.');
      }
      const question = questions?.questions.find((q) => q.id === id);
      if (!question) throw new HttpError(404, 'Không tìm thấy câu hỏi này.');
      return sendJson(res, 200, { attempt: attempts.add(client, day, question, answer) });
    }

    if ((m = route.match(/^GET \/api\/days\/(\d+)\/attempts$/))) {
      const client = clientId(req);
      const day = parseDay(m[1]);
      return sendJson(res, 200, { round: attempts.round(client, day), attempts: attempts.list(client, day) });
    }

    if ((m = route.match(/^(POST|PUT) \/api\/attempts\/(\d+)\/(grade|points)$/))) {
      const client = clientId(req);
      const body = await readBody(req);
      const attempt = attempts.get(client, Number(m[2]));
      if (!attempt) throw new HttpError(404, 'Không tìm thấy lượt làm này.');
      if (m[1] === 'POST' && m[3] === 'grade') {
        // Lượt đã đủ điểm thì trả lại luôn, không tốn thêm hạn mức.
        if (attempt.points.every((p) => p.met !== null)) return sendJson(res, 200, { attempt });
        if (!grading.has(attempt.id)) {
          grading.set(attempt.id, gradeAttempt(client, attempt).finally(() => grading.delete(attempt.id)));
        }
        return sendJson(res, 200, { attempt: await grading.get(attempt.id) });
      }
      if (m[1] === 'PUT' && m[3] === 'points') {
        const { index, met } = body;
        if (!Number.isInteger(index) || !attempt.points[index] || typeof met !== 'boolean') {
          throw new HttpError(400, 'Điểm gửi lên không hợp lệ.');
        }
        const points = attempt.points.with(index, { ...attempt.points[index], met, by: 'me' });
        return sendJson(res, 200, { attempt: attempts.savePoints(client, attempt.id, points) });
      }
    }

    if ((m = route.match(/^POST \/api\/days\/(\d+)\/reset$/))) {
      const client = clientId(req);
      const day = parseDay(m[1]);
      await readBody(req);
      const { questions, graded } = progress(client, loadDay(root, day));
      if (!questions || graded < questions) {
        throw new HttpError(409, 'Cần làm và chấm xong mọi câu trong ngày trước khi reset.');
      }
      attempts.nextRound(client, day);
      return sendJson(res, 200, { round: attempts.round(client, day), attempts: attempts.list(client, day) });
    }

    if ((m = route.match(/^(GET|PUT) \/api\/days\/(\d+)\/notes$/))) {
      const client = clientId(req);
      const day = parseDay(m[2]);
      if (m[1] === 'PUT') notes.save(client, day, parseNote(await readBody(req)));
      return sendJson(res, 200, { notes: notes.list(client, day) });
    }

    if ((m = route.match(/^(GET|POST) \/api\/days\/(\d+)\/reading$/))) {
      const client = clientId(req);
      const { day, lesson } = loadDay(root, parseDay(m[2]));
      if (m[1] === 'POST') {
        const { times } = await readBody(req);
        const ids = new Set(lesson?.sections?.flatMap((s) => s.blocks.map((b) => b.id)));
        const entries = times && typeof times === 'object' ? Object.entries(times) : [];
        const total = entries.reduce((sum, [, ms]) => sum + ms, 0);
        const ok = entries.length > 0 && entries.every(([id, ms]) => ids.has(id) && Number.isFinite(ms) && ms >= 0);
        if (!ok || total > MAX_READING) throw new HttpError(400, 'Thời gian đọc không hợp lệ.');
        reading.add(client, day, times);
      }
      return sendJson(res, 200, reading.heat(client, day, lesson));
    }

    if (route === 'POST /api/speech') {
      const { text } = await readBody(req);
      if (typeof text !== 'string' || text.length > MAX_SPEECH) throw new HttpError(400, 'Đoạn cần đọc không hợp lệ.');
      const spoken = spokenText(text);
      if (!spoken) throw new HttpError(400, 'Đoạn này không có chữ để đọc.');
      const wav = await speaker.speak(spoken).catch((e) => { throw new HttpError(503, e.message); });
      res.writeHead(200, { 'content-type': 'audio/wav', 'content-length': wav.length, 'cache-control': 'no-store' });
      return res.end(wav);
    }

    if (req.method === 'GET' && Object.hasOwn(ASSETS, pathname)) {
      return sendFile(res, path.join(PUBLIC, pathname), { 'content-type': ASSETS[pathname] });
    }
    if (req.method === 'GET' && /^\/fonts\/[\w-]+\.woff2$/.test(pathname)) {
      return sendFile(res, path.join(PUBLIC, pathname), { 'content-type': 'font/woff2', 'cache-control': 'max-age=31536000' });
    }
    if (req.method === 'GET' && /^\/vendor\/pdfjs(\/[\w-]+)*\/[\w-]+(\.[\w-]+)*$/.test(pathname)) {
      const type = VENDOR_TYPES[path.extname(pathname)] ?? 'application/octet-stream';
      return sendFile(res, path.join(PUBLIC, pathname), { 'content-type': type, 'cache-control': 'max-age=86400' });
    }
    if (req.method === 'GET' && (pathname === '/' || /^\/ngay\/\d+(\/slide)?$/.test(pathname))) {
      return sendFile(res, path.join(PUBLIC, 'index.html'), { 'content-type': 'text/html; charset=utf-8' });
    }
    throw new HttpError(404, 'Không tìm thấy.');
  }

  const server = http.createServer((req, res) =>
    handle(req, res).catch((e) => {
      const status = e.status ?? (e instanceof URIError ? 400 : 500);
      if (status === 500) console.error(e);
      if (res.headersSent) res.destroy();
      else sendJson(res, status, { error: status === 500 ? 'Máy chủ gặp lỗi.' : e.message });
    }),
  );
  server.on('close', () => {
    notes.close();
    attempts.close();
    reading.close();
    speaker.close();
  });
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = path.resolve(process.env.EXAMPP_ROOT ?? import.meta.dirname);
  const port = Number(process.env.PORT ?? 3000);
  createServer({ root, dbFile: path.join(root, 'data', 'notes.db') }).listen(port, '127.0.0.1', () =>
    console.log(`Mở http://localhost:${port}`),
  );
}
