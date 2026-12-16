// Đo thời gian người học dừng lại ở từng khối và đổi độ nóng thành màu. Giao diện chỉ hiện màu, không hiện số.
import { api } from './common.js';
import { isSpeaking } from './speech.js';

const COLD_TO_HOT = ['#dfeaf1', '#b4d5dd', '#ffd37a', '#fb923c', '#cb3216'];
const WORDS = ['chưa đọc', 'mới đọc qua', 'đọc được một phần', 'đọc khá kỹ', 'đọc rất kỹ'];

/** Nâng các mức thấp để vài phút đọc đầu tiên đã thấy màu ấm lên. */
const EASE = 0.6;
/** Các mức có màu cách đều nhau, dùng cho chú thích. */
export const LEGEND = COLD_TO_HOT.map((_, i) => (i / (COLD_TO_HOT.length - 1)) ** (1 / EASE));

/** Màu nền và màu chữ của một mức đọc, từ lạnh sang nóng. */
export function heatStyle(heat) {
  const at = Math.min(Math.max(heat, 0), 1) ** EASE * (COLD_TO_HOT.length - 1);
  const i = Math.min(Math.floor(at), COLD_TO_HOT.length - 2);
  const share = Math.round((at - i) * 100);
  return `--heat: color-mix(in oklab, ${COLD_TO_HOT[i + 1]} ${share}%, ${COLD_TO_HOT[i]}); --on-heat: ${heat > 0.88 ? '#fff' : '#35121c'}`;
}

/** Lời thay cho màu, dành cho trình đọc màn hình. */
export const heatWord = (heat) => (heat <= 0.01 ? WORDS[0] : WORDS[Math.min(1 + Math.floor(heat * 4), 4)]);

const TICK = 1000;
const SETTLE = 4; // Khối phải đứng yên trong tầm mắt đủ 4 giây mới bắt đầu tính. Lướt qua thì không có gì.
const AWAY = 90_000; // Không cuộn, gõ hay chạm chuột lâu hơn thì coi như đã rời bàn.
const SEND = 15_000;

export function trackReading(day, blocks, onHeat) {
  const size = new Map(blocks.map((b) => [b, b.textContent.split(/\s+/).length]));
  const stayed = new Map();
  let spent = {};
  let active = Date.now();
  for (const type of ['scroll', 'pointermove', 'pointerdown', 'keydown']) {
    addEventListener(type, () => { active = Date.now(); }, { passive: true, capture: true });
  }

  /** Phần chữ của khối đang thấy, hoặc 0 khi thấy chưa tới một nửa (với khối dài: chưa tới nửa màn hình). */
  function seen(block) {
    const { top, bottom, height } = block.getBoundingClientRect();
    const visible = Math.min(bottom, innerHeight) - Math.max(top, 60);
    if (visible <= 0 || visible < Math.min(height, innerHeight - 60) / 2) return 0;
    return size.get(block) * Math.min(visible / height, 1);
  }

  setInterval(() => {
    if (document.hidden || (Date.now() - active > AWAY && !isSpeaking())) return stayed.clear();
    const settled = [];
    for (const block of blocks) {
      const share = seen(block);
      if (!share) stayed.delete(block);
      else {
        stayed.set(block, (stayed.get(block) ?? 0) + 1);
        if (stayed.get(block) > SETTLE) settled.push([block, share]);
      }
    }
    // Một giây đọc được chia cho các khối cùng nằm trên màn hình theo lượng chữ.
    const total = settled.reduce((sum, [, share]) => sum + share, 0);
    for (const [block, share] of settled) {
      spent[block.dataset.block] = (spent[block.dataset.block] ?? 0) + (TICK * share) / total;
    }
  }, TICK);

  function send() {
    const times = spent;
    if (!Object.keys(times).length) return;
    spent = {};
    api(`/api/days/${day}/reading`, { method: 'POST', body: { times }, keepalive: true })
      .then(onHeat)
      .catch(() => { // Giữ lại để gửi lần sau.
        for (const [id, ms] of Object.entries(times)) spent[id] = (spent[id] ?? 0) + ms;
      });
  }
  setInterval(send, SEND);
  addEventListener('pagehide', send);
  document.addEventListener('visibilitychange', () => document.hidden && send());
}
