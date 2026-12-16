import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * Khóa ghi chú: trình duyệt + ngày + loại + ID đích + đoạn chọn + lần xuất hiện.
 * kind "term": targetId là ID thuật ngữ, quote rỗng.
 * kind "block": targetId là ID khối, occurrence phân biệt hai đoạn giống hệt nhau trong một khối.
 */
export function openNotes(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS notes (
    client TEXT NOT NULL, day INTEGER NOT NULL, kind TEXT NOT NULL, targetId TEXT NOT NULL,
    quote TEXT NOT NULL, occurrence INTEGER NOT NULL, text TEXT NOT NULL, updatedAt TEXT NOT NULL,
    PRIMARY KEY (client, day, kind, targetId, quote, occurrence))`);
  const select = db.prepare(`SELECT kind, targetId, quote, occurrence, text, updatedAt
    FROM notes WHERE client = ? AND day = ? ORDER BY rowid`);
  const upsert = db.prepare(`INSERT INTO notes VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT DO UPDATE SET text = excluded.text, updatedAt = excluded.updatedAt`);
  const remove = db.prepare(`DELETE FROM notes
    WHERE client = ? AND day = ? AND kind = ? AND targetId = ? AND quote = ? AND occurrence = ?`);
  return {
    list: (client, day) => select.all(client, day),
    /** Lưu nội dung rỗng nghĩa là xóa ghi chú. */
    save(client, day, { kind, targetId, quote, occurrence, text }) {
      if (text.trim()) upsert.run(client, day, kind, targetId, quote, occurrence, text, new Date().toISOString());
      else remove.run(client, day, kind, targetId, quote, occurrence);
    },
    close: () => db.close(),
  };
}
