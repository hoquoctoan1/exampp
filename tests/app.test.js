import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createSpeaker, spokenText } from '../lib/speech.js';
import { createServer } from '../server.js';
import { dayData, writeDay } from './fixture.js';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'exampp-'));
const dbFile = path.join(root, 'data', 'notes.db');
const client = '11111111-1111-4111-8111-111111111111';
const otherClient = '22222222-2222-4222-8222-222222222222';
let server;
let gradeCalls = 0;
// Bộ chấm giả: ý đạt khi bài làm chứa "đúng".
let grade = async ({ answer, keyPoints }) => {
  gradeCalls++;
  return keyPoints.map(() => ({ met: answer.includes('đúng'), reason: 'lý do' }));
};
let base;
// Giọng đọc giả: trả lại chính chữ nhận được.
const speaker = { speak: async (text) => Buffer.from(text), close() {} };

async function start() {
  server = createServer({ root, dbFile, grade: (input) => grade(input), speaker }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
}

async function stop() {
  const closed = once(server, 'close');
  server.close();
  server.closeAllConnections();
  await closed;
}

async function call(url, method = 'GET', body, id = client) {
  const res = await fetch(base + url, {
    method,
    headers: { 'x-client-id': id, 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

function tool(name, ...args) {
  const script = path.join(import.meta.dirname, '../tools', name);
  return spawnSync(process.execPath, [script, ...args], { env: { ...process.env, EXAMPP_ROOT: root }, encoding: 'utf8' });
}

const check = (day) => tool('check-content.js', String(day));

before(async () => {
  writeDay(root, 1);
  await start();
});
after(async () => {
  await stop();
  fs.rmSync(root, { recursive: true, force: true });
});

test('danh mục có 28 ngày và báo trạng thái ngày thiếu bài', async () => {
  const { days } = (await call('/api/days')).data;
  assert.equal(days.length, 28);
  assert.equal(days[0].status, 'ready');
  assert.equal(days[1].status, 'no-lesson');
  assert.deepEqual(days[0].keyTerms, ['Token', 'Tokenizer']);
  assert.deepEqual(days[1].keyTerms, []);
  assert.equal((await call('/api/days/29')).status, 404);
});

test('tải đề không lộ đáp án, chỉ lượt nộp hợp lệ mới trả đáp án', async () => {
  const { data } = await call('/api/days/1');
  assert.deepEqual(Object.keys(data.questions[0]).sort(), ['id', 'prompt', 'sectionIds', 'sourcePages']);
  assert.ok(!JSON.stringify(data).includes('0,006'));
  for (const answer of ['', ' \n\t ', undefined]) {
    const bad = await call('/api/days/1/questions/q-cost/submit', 'POST', { answer });
    assert.equal(bad.status, 400);
    assert.ok(!JSON.stringify(bad.data).includes('0,006'));
  }
  const good = await call('/api/days/1/questions/q-cost/submit', 'POST', { answer: '0,006' });
  assert.match(good.data.attempt.sampleAnswer, /0,006 USD/);
  assert.deepEqual(good.data.attempt.points.map((p) => p.met), [null, null]);
});

test('PDF tên tiếng Việt mở được', async () => {
  const res = await fetch(`${base}/api/days/1/pdf`);
  assert.equal(res.headers.get('content-type'), 'application/pdf');
  assert.equal((await res.text()).slice(0, 5), '%PDF-');
  // Trình xem slide tải PDF theo từng khoảng.
  const part = await fetch(`${base}/api/days/1/pdf`, { headers: { range: 'bytes=1-3' } });
  assert.equal(part.status, 206);
  assert.match(part.headers.get('content-range'), /^bytes 1-3\/\d+$/);
  assert.equal(await part.text(), 'PDF');
  const beyond = await fetch(`${base}/api/days/1/pdf`, { headers: { range: 'bytes=999999999-' } });
  assert.equal(beyond.status, 416);
});

test('ghi chú sửa được, tách theo ngày và trình duyệt, còn lại sau khi khởi động lại', async () => {
  const term = { kind: 'term', targetId: 'token' };
  const block = { kind: 'block', targetId: 'token-p1', quote: 'token', occurrence: 1 };
  await call('/api/days/1/notes', 'PUT', { ...term, text: 'bản cũ' });
  await call('/api/days/1/notes', 'PUT', { ...term, text: 'bản mới' });
  await call('/api/days/1/notes', 'PUT', { ...block, text: 'lần hai' });
  await stop();
  await start();
  const { notes } = (await call('/api/days/1/notes')).data;
  assert.deepEqual(notes.map((n) => n.text), ['bản mới', 'lần hai']);
  assert.deepEqual((await call('/api/days/2/notes')).data.notes, []);
  assert.deepEqual((await call('/api/days/1/notes', 'GET', undefined, otherClient)).data.notes, []);
  assert.equal((await call('/api/days/1/notes', 'PUT', { ...term, text: '' })).data.notes.length, 1);
});

test('lỗi dữ liệu nêu đúng tệp và trường', async () => {
  const bad = dayData(3);
  bad.lesson.sections[0].termIds.push('khong-co');
  bad.lesson.sections[1].blocks[0].id = 'token-p1';
  bad.glossary.day = 4;
  writeDay(root, 3, bad);
  const { data } = await call('/api/days/3');
  assert.equal(data.status, 'invalid');
  assert.equal(data.errors.length, 3);
  assert.match(data.errors.join('\n'), /day-03\/lesson\.json: sections\[0\]\.termIds\[2\].*khong-co/);
});

test('lệnh kiểm bắt trang nguồn vượt quá PDF và đường dẫn PDF ra ngoài repo', () => {
  const good = check(1);
  assert.equal(good.status, 0, good.stdout + good.stderr);
  const pages = dayData(4);
  pages.glossary.terms[0].sourcePages = [9];
  writeDay(root, 4, pages);
  const bad = check(4);
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /glossary\.json: "token" dẫn trang 9, PDF chỉ có 3 trang/);
  const outside = dayData(5);
  outside.lesson.sourcePdf = '../ngoai.pdf';
  writeDay(root, 5, outside);
  assert.match(check(5).stdout, /sourcePdf/);
});

test('thêm ngày mới thì bài và ghi chú cũ vẫn đọc được', async () => {
  writeDay(root, 2);
  assert.equal((await call('/api/days/2')).data.status, 'ready');
  assert.equal((await call('/api/days/1')).data.status, 'ready');
  assert.equal((await call('/api/days/1/notes')).data.notes.length, 1);
});

test('chấm điểm, tự sửa điểm, làm lại và reset theo ngày', async () => {
  writeDay(root, 6);
  const me = '66666666-6666-4666-8666-666666666666';
  const go = (url, method, body) => call(url, method, body, me);
  const submit = async (id, answer) => (await go(`/api/days/6/questions/${id}/submit`, 'POST', { answer })).data.attempt;
  const reset = () => go('/api/days/6/reset', 'POST', {});

  const first = await submit('q-cost', 'sai');
  const before = gradeCalls;
  const both = await Promise.all([1, 2].map(() => go(`/api/attempts/${first.id}/grade`, 'POST', {})));
  assert.equal(gradeCalls, before + 1, 'bấm hai lần chỉ chấm một lần');
  assert.deepEqual(both[1].data.attempt.points.map((p) => p.met), [false, false]);
  assert.equal((await reset()).status, 409, 'chưa làm hết câu');

  const order = await submit('q-order', 'đúng');
  assert.equal((await reset()).status, 409, 'còn câu chưa chấm');
  await go(`/api/attempts/${order.id}/grade`, 'POST', {});

  const again = await submit('q-cost', 'đúng');
  assert.equal((await reset()).status, 409, 'lượt làm lại chưa chấm');
  await go(`/api/attempts/${again.id}/points`, 'PUT', { index: 0, met: false });
  const { points } = (await go(`/api/attempts/${again.id}/grade`, 'POST', {})).data.attempt;
  assert.deepEqual(points.map((p) => [p.met, p.by]), [[false, 'me'], [true, 'ai']], 'AI không ghi đè ý tự chấm');

  const listed = (await go('/api/days')).data.days[5].progress;
  assert.deepEqual(listed, { questions: 2, graded: 2, met: 2, points: 3 });
  const { data } = await reset();
  assert.equal(data.round, 2);
  assert.deepEqual(data.attempts.map((a) => a.answer), ['sai', 'đúng', 'đúng'], 'bài cũ còn nguyên');
  assert.equal((await reset()).status, 409, 'lần mới chưa làm câu nào');
  assert.equal((await submit('q-cost', 'x')).round, 2);

  assert.equal((await call(`/api/attempts/${first.id}/grade`, 'POST', {})).status, 404, 'trình duyệt khác không thấy');
});

test('AI chấm lỗi thì bài nộp vẫn còn và có thông báo', async () => {
  const saved = grade;
  grade = async () => { throw new Error('hết hạn mức'); };
  const { attempt } = (await call('/api/days/1/questions/q-cost/submit', 'POST', { answer: 'bài của tôi' })).data;
  const res = await call(`/api/attempts/${attempt.id}/grade`, 'POST', {});
  grade = saved;
  assert.equal(res.status, 502);
  assert.match(res.data.error, /hết hạn mức/);
  assert.ok((await call('/api/days/1/attempts')).data.attempts.some((a) => a.answer === 'bài của tôi'));
});

test('công cụ soạn câu hỏi: in tóm tắt, chặn phép tính sai, bỏ trường duyệt khi xuất', () => {
  writeDay(root, 8);
  const dir = path.join(root, 'content', 'day-08');
  assert.match(tool('questions.js', 'brief', '8').stdout, /Bằng chứng đã hiểu: Tính lại một lượt gọi/);

  const draft = dayData(8).questions;
  const write = () => fs.writeFileSync(path.join(dir, 'questions.draft.json'), JSON.stringify(draft));
  for (const q of draft.questions) Object.assign(q, { review: 'tự giải', checks: [] });
  draft.questions[0].checks = [{ expr: '3000 / 1000000 * 2', equals: 0.06 }];
  write();
  const bad = tool('questions.js', 'publish', '8');
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /0\.006.*0\.06/);

  draft.questions[0].checks[0].equals = 0.006;
  write();
  const good = tool('questions.js', 'publish', '8');
  assert.equal(good.status, 0, good.stderr);
  const out = JSON.parse(fs.readFileSync(path.join(dir, 'questions.json'), 'utf8'));
  assert.deepEqual(out, dayData(8).questions);
});

test('giọng đọc nhận câu hợp lệ, đổi ký hiệu thành chữ và báo khi chưa cài', async () => {
  const res = await fetch(`${base}/api/speech`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'Trang 5–8 → xem' }),
  });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'audio/wav');
  assert.equal(await res.text(), 'Trang 5 đến 8 , xem');
  assert.equal((await call('/api/speech', 'POST', { text: ' … ' })).status, 400);
  assert.equal((await call('/api/speech', 'POST', { text: 'a'.repeat(1001) })).status, 400);
  assert.equal(spokenText('2 × 3 = 6'), '2 nhân 3 bằng 6');
  await assert.rejects(createSpeaker(root).speak('xin chào'), /setup:voice/);
});

test('thời gian dừng đọc làm nóng đúng ngày và đúng mục, dừng quá lâu một khối không bù cho khối khác', async () => {
  const reader = '33333333-3333-4333-8333-333333333333';
  const heatOf = async (day, id = reader) => (await call('/api/days', 'GET', undefined, id)).data.days[day - 1].heat;
  const { sections } = (await call('/api/days/1')).data.lesson;
  const [first] = sections[0].blocks;
  assert.equal(await heatOf(1), 0);
  const { data } = await call('/api/days/1/reading', 'POST', { times: { [first.id]: 1500 } }, reader);
  assert.ok(data.heat > 0 && data.heat < 1);
  assert.equal(data.sections[sections[1].id], 0);
  for (let i = 0; i < 3; i++) await call('/api/days/1/reading', 'POST', { times: { [first.id]: 290_000 } }, reader);
  const long = await heatOf(1);
  assert.ok(long > data.heat && long < 1);
  assert.equal(await heatOf(1, otherClient), 0);
  for (const times of [{ la: 10 }, { [first.id]: -5 }, { [first.id]: 1e9 }, {}, null]) {
    assert.equal((await call('/api/days/1/reading', 'POST', { times }, reader)).status, 400);
  }
});
