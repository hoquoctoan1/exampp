// Đọc to đoạn chữ người học chọn. Mỗi lần tạo âm thanh cho một câu để bắt đầu đọc ngay.
import { el } from './common.js';

const audio = new Audio();
let turn = null; // AbortController của lần đọc hiện tại.

const status = el('span', { role: 'status' });
const bar = el('div', { id: 'speech-bar', hidden: true }, status,
  el('button', { type: 'button', onclick: () => stopSpeaking() }, 'Dừng (Esc)'));
document.body.append(bar);

export const isSpeaking = () => Boolean(turn);

export function stopSpeaking() {
  turn?.abort();
  turn = null;
  audio.pause();
  bar.hidden = true;
}

const LONG = 220;

/** Tách theo dòng và câu. Câu quá dài tách thêm ở dấu phẩy rồi khoảng trắng. */
export function sentences(text) {
  const out = [];
  for (const part of text.split(/\n+|(?<=[.!?…;:])\s+/u)) {
    let rest = part.trim();
    while (rest.length > LONG) {
      const head = rest.slice(0, LONG);
      const cut = Math.max(head.lastIndexOf(', ') + 1, 0) || head.lastIndexOf(' ') || LONG;
      out.push(rest.slice(0, cut > 0 ? cut : LONG).trim());
      rest = rest.slice(cut > 0 ? cut : LONG).trim();
    }
    if (/[\p{L}\p{N}]/u.test(rest)) out.push(rest);
  }
  return out;
}

async function load(text, signal) {
  const res = await fetch('/api/speech', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }), signal,
  });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? 'Không tạo được giọng đọc.');
  return URL.createObjectURL(await res.blob());
}

function play(url, signal) {
  return new Promise((resolve, reject) => {
    const done = new AbortController();
    const finish = (fn) => (value) => { done.abort(); fn(value); };
    audio.addEventListener('ended', finish(resolve), { signal: done.signal });
    audio.addEventListener('error', finish(() => reject(new Error('Không phát được âm thanh.'))), { signal: done.signal });
    signal.addEventListener('abort', finish(resolve), { signal: done.signal });
    audio.src = url;
    audio.play().catch((e) => (signal.aborted ? finish(resolve)() : finish(reject)(e)));
  });
}

export async function speak(text) {
  stopSpeaking();
  const parts = sentences(text);
  if (!parts.length) return;
  const mine = turn = new AbortController();
  const { signal } = mine;
  bar.hidden = false;
  status.className = '';
  status.textContent = 'Đang chuẩn bị giọng đọc…';
  try {
    let next = load(parts[0], signal);
    for (let i = 0; i < parts.length; i++) {
      const url = await next;
      if (signal.aborted) return URL.revokeObjectURL(url);
      // Tạo sẵn câu sau trong lúc đọc câu này. Lỗi, nếu có, được báo khi tới lượt câu đó.
      if (i + 1 < parts.length) (next = load(parts[i + 1], signal)).catch(() => {});
      status.textContent = parts.length > 1 ? `Đang đọc câu ${i + 1}/${parts.length}` : 'Đang đọc';
      await play(url, signal);
      URL.revokeObjectURL(url);
      if (signal.aborted) return;
    }
    if (turn === mine) stopSpeaking();
  } catch (e) {
    if (signal.aborted || turn !== mine) return;
    turn = null;
    status.className = 'error';
    status.textContent = e.message;
  }
}

// Esc dừng đọc trước, không đóng luôn các khung đang mở.
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || bar.hidden) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  stopSpeaking();
}, { capture: true });
