import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * Mỗi lượt nộp là một dòng và không bao giờ bị xóa. "round" là lần làm của cả ngày:
 * reset chỉ mở round mới, các round cũ vẫn xem lại được.
 * Đề, đáp án mẫu và các ý được chép vào lượt nộp để điểm cũ không đổi nghĩa khi sửa câu hỏi.
 * points: [{ text, met: true | false | null (chưa chấm), reason, by: 'ai' | 'me' | null }]
 */
export function openAttempts(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY, client TEXT NOT NULL, day INTEGER NOT NULL, round INTEGER NOT NULL,
      questionId TEXT NOT NULL, prompt TEXT NOT NULL, answer TEXT NOT NULL, sampleAnswer TEXT NOT NULL,
      points TEXT NOT NULL, createdAt TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS attempts_day ON attempts (client, day);
    CREATE TABLE IF NOT EXISTS rounds (
      client TEXT NOT NULL, day INTEGER NOT NULL, round INTEGER NOT NULL, PRIMARY KEY (client, day))`);
  const COLUMNS = 'id, day, round, questionId, prompt, answer, sampleAnswer, points, createdAt';
  const selectDay = db.prepare(`SELECT ${COLUMNS} FROM attempts WHERE client = ? AND day = ? ORDER BY id`);
  const selectOne = db.prepare(`SELECT ${COLUMNS} FROM attempts WHERE client = ? AND id = ?`);
  const insert = db.prepare(`INSERT INTO attempts
    (client, day, round, questionId, prompt, answer, sampleAnswer, points, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const updatePoints = db.prepare('UPDATE attempts SET points = ? WHERE id = ?');
  const selectRound = db.prepare('SELECT round FROM rounds WHERE client = ? AND day = ?');
  const upsertRound = db.prepare('INSERT INTO rounds VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET round = excluded.round');

  const parse = (row) => row && { ...row, points: JSON.parse(row.points) };
  const store = {
    round: (client, day) => selectRound.get(client, day)?.round ?? 1,
    list: (client, day) => selectDay.all(client, day).map(parse),
    get: (client, id) => parse(selectOne.get(client, id)),
    add(client, day, question, answer) {
      const points = question.keyPoints.map((text) => ({ text, met: null, reason: '', by: null }));
      const { lastInsertRowid } = insert.run(
        client, day, store.round(client, day), question.id, question.prompt, answer, question.sampleAnswer,
        JSON.stringify(points), new Date().toISOString());
      return store.get(client, lastInsertRowid);
    },
    savePoints(client, id, points) {
      updatePoints.run(JSON.stringify(points), id);
      return store.get(client, id);
    },
    nextRound(client, day) {
      upsertRound.run(client, day, store.round(client, day) + 1);
    },
    close: () => db.close(),
  };
  return store;
}

/** Tiến độ một lần làm, tính theo lượt mới nhất của từng câu. graded: số câu đã có điểm ở mọi ý. */
export function dayProgress(questionIds, attempts, round) {
  const latest = new Map(attempts.filter((a) => a.round === round).map((a) => [a.questionId, a]));
  const done = questionIds.map((id) => latest.get(id)).filter((a) => a?.points.every((p) => p.met !== null));
  const points = done.flatMap((a) => a.points);
  return {
    questions: questionIds.length,
    graded: done.length,
    met: points.filter((p) => p.met).length,
    points: points.length,
  };
}
