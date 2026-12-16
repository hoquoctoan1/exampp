// Cài giọng đọc tiếng Việt chạy ngay trên máy: npm run setup:voice
// Cần Python 3.9 trở lên. Mọi thứ nằm trong thư mục tts/, không đưa vào git.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { voicePaths } from '../lib/speech.js';

const { dir, python, model } = voicePaths(path.join(import.meta.dirname, '..'));
const SOURCE = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/vi/vi_VN/vais1000/medium/';

function run(command, args) {
  const { status, error } = spawnSync(command, args, { stdio: 'inherit' });
  if (error || status) throw new Error(`Không chạy được ${command}: ${error?.message ?? `mã lỗi ${status}`}`);
}

fs.mkdirSync(dir, { recursive: true });
if (!fs.existsSync(python)) run(process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3'), ['-m', 'venv', path.join(dir, 'venv')]);
run(python, ['-m', 'pip', 'install', '--quiet', 'piper-tts>=1.9,<3']);
for (const file of [model, `${model}.json`]) {
  if (fs.existsSync(file)) continue;
  console.log(`Đang tải ${path.basename(file)}…`);
  const res = await fetch(SOURCE + path.basename(file));
  if (!res.ok) throw new Error(`Không tải được ${res.url}: ${res.status}`);
  fs.writeFileSync(`${file}.part`, Buffer.from(await res.arrayBuffer()));
  fs.renameSync(`${file}.part`, file);
}
console.log('Đã cài xong giọng đọc.');
