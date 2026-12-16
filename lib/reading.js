// Thời gian dừng lại ở từng khối của bài, đổi thành "độ nóng" từ 0 đến 1 để tô lịch.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** Đọc thường khoảng 200 tiếng mỗi phút. Một khối nóng hẳn khi đã dừng lâu gấp 2,5 lần mức đó. */
const FULL_MS_PER_WORD = 750;

const words = (block) => [block.text, ...(block.steps ?? [])].join(' ').split(/\s+/).filter(Boolean).length;

export function openReading(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS reading (
    client TEXT NOT NULL, day INTEGER NOT NULL, blockId TEXT NOT NULL, ms INTEGER NOT NULL,
    PRIMARY KEY (client, day, blockId))`);
  const select = db.prepare('SELECT blockId, ms FROM reading WHERE client = ? AND day = ?');
  const add = db.prepare(`INSERT INTO reading VALUES (?, ?, ?, ?)
    ON CONFLICT DO UPDATE SET ms = ms + excluded.ms`);
  return {
    add(client, day, times) {
      for (const [blockId, ms] of Object.entries(times)) add.run(client, day, blockId, Math.round(ms));
    },
    /** Khối dài nặng hơn khối ngắn. Dừng quá lâu ở một khối không bù được cho khối bị lướt qua. */
    heat(client, day, lesson) {
      const spent = new Map(select.all(client, day).map((r) => [r.blockId, r.ms]));
      const total = { full: 0, done: 0 };
      const sections = {};
      for (const section of lesson?.sections ?? []) {
        const part = { full: 0, done: 0 };
        for (const block of section.blocks) {
          const full = words(block) * FULL_MS_PER_WORD;
          part.full += full;
          part.done += Math.min(spent.get(block.id) ?? 0, full);
        }
        sections[section.id] = part.full ? part.done / part.full : 0;
        total.full += part.full;
        total.done += part.done;
      }
      return { heat: total.full ? total.done / total.full : 0, sections };
    },
    close: () => db.close(),
  };
}
