// Giọng đọc tiếng Việt bằng Piper, chạy trên máy. Chữ không được gửi ra ngoài.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const IDLE = 10 * 60_000; // Không dùng thì tắt để trả bộ nhớ.

export function voicePaths(root) {
  const dir = path.join(root, 'tts');
  const bin = process.platform === 'win32' ? ['Scripts', 'python.exe'] : ['bin', 'python'];
  return { dir, python: path.join(dir, 'venv', ...bin), model: path.join(dir, 'vi_VN-vais1000-medium.onnx') };
}

const SPOKEN = [
  [/(?<=\d)\s*[–-]\s*(?=\d)/g, ' đến '],
  [/[→⟶]/g, ', '], [/↔/g, ' và '], [/×/g, ' nhân '], [/÷/g, ' chia '], [/≈/g, ' xấp xỉ '],
  [/≥/g, ' từ '], [/≤/g, ' tối đa '], [/=/g, ' bằng '], [/(?<=\s)[−-](?=\s*\d)/g, ' trừ '], [/(?<=\S\s)\+(?=\s)/g, ' cộng '],
  [/[“”"«»*_`#\[\]{}|]/g, ' '], [/\s+/g, ' '],
];

/** Đổi ký hiệu thành chữ đọc được. Trả chuỗi rỗng khi không còn gì để đọc. */
export function spokenText(text) {
  const out = SPOKEN.reduce((t, [from, to]) => t.replace(from, to), text.normalize('NFC')).trim();
  return /[\p{L}\p{N}]/u.test(out) ? out : '';
}

export function createSpeaker(root) {
  let child = null;
  let waiting = []; // Piper trả lời đúng thứ tự gửi.
  let timer = null;

  function start() {
    const { python, model } = voicePaths(root);
    if (!fs.existsSync(python) || !fs.existsSync(model)) {
      throw new Error('Chưa cài giọng đọc. Hãy chạy npm run setup:voice rồi thử lại.');
    }
    const me = spawn(python, [path.join(import.meta.dirname, '..', 'tools', 'speak.py'), model], {
      stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true,
    });
    let buffer = Buffer.alloc(0);
    me.stdout.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 4 && buffer.length >= 4 + buffer.readUInt32BE(0)) {
        const end = 4 + buffer.readUInt32BE(0);
        waiting.shift()?.resolve(buffer.subarray(4, end));
        buffer = buffer.subarray(end);
      }
    });
    const stopped = () => {
      if (child !== me) return;
      child = null;
      for (const { reject } of waiting.splice(0)) reject(new Error('Giọng đọc đã dừng đột ngột. Hãy thử lại.'));
    };
    me.on('error', stopped);
    me.on('exit', stopped);
    me.stdin.on('error', () => {}); // Đã báo qua sự kiện exit.
    return me;
  }

  function close() {
    clearTimeout(timer);
    child?.kill();
  }

  return {
    close,
    async speak(text) {
      child ??= start();
      clearTimeout(timer);
      timer = setTimeout(close, IDLE);
      timer.unref();
      const wav = await new Promise((resolve, reject) => {
        waiting.push({ resolve, reject });
        child.stdin.write(`${JSON.stringify({ text })}\n`);
      });
      if (!wav.length) throw new Error('Không đọc được đoạn này.');
      return wav;
    },
  };
}
