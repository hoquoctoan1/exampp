// Slide gốc: vẽ trang PDF bằng PDF.js, dùng cho hình nhỏ trong bài và khung xem slide.
import { el } from './common.js';

const LIB = '/vendor/pdfjs';
let pdfjs = null;
const docs = new Map();

function openDoc(day) {
  if (!docs.has(day)) {
    docs.set(day, (async () => {
      pdfjs ??= import(`${LIB}/pdf.min.mjs`);
      const lib = await pdfjs;
      lib.GlobalWorkerOptions.workerSrc = `${LIB}/pdf.worker.min.mjs`;
      return lib.getDocument({
        url: `/api/days/${day}/pdf`,
        cMapUrl: `${LIB}/cmaps/`,
        standardFontDataUrl: `${LIB}/standard_fonts/`,
        wasmUrl: `${LIB}/wasm/`,
        disableAutoFetch: true, // Chỉ tải phần của slide đang xem.
        disableStream: true,
      }).promise;
    })());
    docs.get(day).catch(() => docs.delete(day)); // Lần sau thử lại.
  }
  return docs.get(day);
}

async function drawPage(day, number, width) {
  const page = await (await openDoc(day)).getPage(number);
  const size = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: (width * devicePixelRatio) / size.width });
  const canvas = el('canvas', { role: 'img', 'aria-label': `Slide trang ${number}` });
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  await page.render({ canvas, viewport }).promise;
  return canvas;
}

const visible = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    visible.unobserve(target);
    const { day, page, width } = target.dataset;
    drawPage(Number(day), Number(page), Number(width))
      .then((canvas) => target.replaceChildren(canvas))
      .catch(() => target.replaceChildren(`Trang ${page}`));
  }
}, { rootMargin: '200px' });

/** Hình nhỏ của một slide, chỉ vẽ khi sắp cuộn tới. */
export function lazySlide(day, page, width = 180) {
  const node = el('span', { class: 'slide-thumb', 'data-day': day, 'data-page': page, 'data-width': width });
  visible.observe(node);
  return node;
}

const plain = (text) => text.normalize('NFC').toLowerCase().replace(/\s+/g, ' ');

const pageTexts = new Map();
function pageText(day, number) {
  const key = `${day}/${number}`;
  if (!pageTexts.has(key)) {
    pageTexts.set(key, (async () => {
      const { items } = await (await (await openDoc(day)).getPage(number)).getTextContent();
      return plain(items.map((i) => i.str).join(' '));
    })());
    pageTexts.get(key).catch(() => pageTexts.delete(key));
  }
  return pageTexts.get(key);
}

/** Từ đơn và cặp từ liền nhau. Cặp từ phân biệt tốt hơn vì một từ tiếng Việt thường gồm hai tiếng. */
function tokens(text) {
  const words = plain(text).match(/[\p{L}\p{N}]+/gu) ?? [];
  return new Set([...words.filter((w) => w.length > 2), ...words.slice(1).map((w, i) => `${words[i]} ${w}`)]);
}

/**
 * Với mỗi đoạn chữ theo thứ tự đọc, chọn trang có nhiều chữ hiếm trùng nhất. Đoạn đã có trang thì giữ.
 * Trang của đoạn liền trước được ưu tiên để slide không nhảy qua lại. Trả null khi không trang nào đủ giống.
 */
export async function matchPages(day, pages, texts) {
  const slidesTokens = await Promise.all(pages.map(async (p) => tokens(await pageText(day, p))));
  const weight = (token) => {
    const n = slidesTokens.filter((t) => t.has(token)).length;
    return n ? Math.log((pages.length + 1) / n) * (token.includes(' ') ? 2 : 1) : 0;
  };
  let previous = null;
  return texts.map(({ text, within, page: fixed }) => {
    if (fixed) return (previous = fixed);
    const wanted = [...tokens(text)].map((t) => [t, weight(t)]).filter(([, w]) => w > 0);
    let best = null;
    let top = MATCH_MIN;
    pages.forEach((page, i) => {
      if (within && !within.includes(page)) return;
      const shared = wanted.reduce((sum, [t, w]) => sum + (slidesTokens[i].has(t) ? w : 0), 0);
      const score = (shared / Math.sqrt(40 + slidesTokens[i].size)) * (page === previous ? 1.3 : 1); // Slide nhiều chữ không được lợi vì dài.
      if (score > top) [best, top] = [page, score];
    });
    previous = best ?? previous;
    return best;
  });
}
const MATCH_MIN = 0.6;

/** Trong các trang nguồn, chọn slide nói về thuật ngữ nhiều nhất. Slide bìa gần như trống chữ bị xếp sau. */
export async function bestSlide(day, pages, names) {
  const wanted = names.map(plain);
  const words = [...new Set(wanted.join(' ').match(/[\p{L}\p{N}]{3,}/gu) ?? [])];
  const scores = await Promise.all(pages.map(async (number) => {
    const text = await pageText(day, number);
    const named = wanted.reduce((n, w) => n + Math.min(text.split(w).length - 1, 3), 0);
    const partial = words.filter((w) => text.includes(w)).length / (words.length || 1);
    const inTitle = wanted.some((w) => text.slice(0, 90).includes(w));
    const notTeaching = text.length < 160 || /bài tập|hoạt động|tổng kết|mục lục|tài liệu đọc/.test(text.slice(0, 90));
    return named * 2 + partial + (inTitle ? 4 : 0) - (notTeaching ? 5 : 0);
  }));
  return pages[scores.indexOf(Math.max(...scores))];
}

/** [2,3,4,7] thành "2–4, 7". */
export function pageRanges(pages) {
  const runs = [];
  for (const p of pages) {
    if (runs.at(-1)?.[1] === p - 1) runs.at(-1)[1] = p;
    else runs.push([p, p]);
  }
  return runs.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
}

const ALL = 'tat-ca';

/** Slide có tự chuyển theo chỗ đang đọc không. Nhớ trong trình duyệt, dùng chung với cửa sổ riêng. */
export const followsReading = () => localStorage.getItem('slideFollow') !== 'off';

export function createViewer({ day, sections, onClose, onPopOut, onFollow }) {
  let pages = [];
  let current = 1;
  let total = 0;
  let turn = 0; // Lật nhanh thì chỉ giữ slide của lần bấm cuối.

  const picker = el('select', { 'aria-label': 'Chọn slide theo mục' },
    sections.map((s, i) => el('option', { value: s.id }, `${i + 1}. ${s.title}`)),
    el('option', { value: ALL }, 'Tất cả slide của ngày'));
  const button = (text, onclick, props) => el('button', { type: 'button', onclick, ...props }, text);
  const paper = el('div', { class: 'paper' }, el('p', {}, 'Đang mở slide…'));
  const stage = el('div', { class: 'stage' }, paper);
  const count = el('p', { class: 'count', role: 'status' });
  const previous = button('Trước', () => step(-1));
  const next = button('Sau', () => step(1));
  const fullscreen = button('Toàn màn hình', () =>
    document.fullscreenElement ? document.exitFullscreen() : node.requestFullscreen());
  const follow = el('input', { type: 'checkbox' });
  follow.checked = followsReading();
  follow.addEventListener('change', () => {
    localStorage.setItem('slideFollow', follow.checked ? 'on' : 'off');
    if (follow.checked) onFollow?.();
  });
  const strip = el('div', { class: 'strip', role: 'group', 'aria-label': 'Các slide' });
  const node = el('section', { class: 'viewer', tabindex: '-1', 'aria-label': 'Slide gốc' },
    el('div', { class: 'viewer-head' },
      picker,
      onPopOut && button('Cửa sổ riêng', () => onPopOut(picker.value === ALL ? null : picker.value, current)),
      onClose && button('Đóng', onClose)),
    stage,
    el('div', { class: 'viewer-controls' }, previous, count, next,
      el('label', { class: 'follow', title: 'Lướt bài đến đâu, slide chuyển đến đó' }, follow, 'Theo bài đọc'), fullscreen),
    strip);

  const step = (by) => {
    const to = pages[pages.indexOf(current) + by];
    if (to) go(to);
  };

  async function go(page) {
    current = page;
    const mine = ++turn;
    const at = pages.indexOf(page);
    previous.disabled = at <= 0;
    next.disabled = at === pages.length - 1;
    count.textContent = `Trang ${page} (${at + 1}/${pages.length})`;
    for (const thumb of strip.children) {
      const here = Number(thumb.dataset.go) === page;
      thumb.toggleAttribute('aria-current', here);
      if (here) strip.scrollTop = thumb.offsetTop - strip.offsetTop - strip.clientHeight / 2 + thumb.offsetHeight / 2;
    }
    try {
      const canvas = await drawPage(day, page, Math.max(stage.clientWidth, 320));
      if (mine === turn) paper.replaceChildren(canvas);
    } catch (e) {
      if (mine === turn) paper.replaceChildren(el('p', {}, `Chưa mở được slide trang ${page}. Hãy bấm lại hoặc dùng Mở PDF nguồn ở đầu bài.`));
      console.error(e);
    }
  }

  function fill() {
    pages = picker.value === ALL
      ? Array.from({ length: total }, (_, i) => i + 1)
      : sections.find((s) => s.id === picker.value).sourcePages;
    strip.replaceChildren(...pages.map((p) =>
      el('button', { type: 'button', 'data-go': p, 'aria-label': `Trang ${p}`, onclick: () => go(p) },
        lazySlide(day, p), el('span', {}, String(p)))));
  }

  picker.addEventListener('change', () => {
    fill();
    go(pages[0]);
  });
  node.addEventListener('keydown', (e) => {
    if (e.target === picker) return;
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else return;
    e.preventDefault();
  });
  node.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình';
    node.focus({ preventScroll: true });
  });
  // Khung đổi bề rộng thì vẽ lại cho nét.
  let width = 0;
  new ResizeObserver(() => {
    if (!paper.firstChild || Math.abs(stage.clientWidth - width) < 40) return;
    width = stage.clientWidth;
    go(current);
  }).observe(stage);

  return {
    node,
    focus: () => node.focus({ preventScroll: true }),
    /** Mở slide của một mục. Không rõ mục thì tìm mục chứa trang đó. */
    async show(sectionId, page) {
      try {
        total = (await openDoc(day)).numPages;
      } catch {} // go() sẽ báo lỗi ngay trong khung.
      const has = (s) => s.sourcePages.includes(page);
      const section = sections.find((s) => s.id === sectionId && has(s)) ?? sections.find(has);
      const value = section?.id ?? ALL;
      if (picker.value !== value || !strip.children.length) {
        picker.value = value;
        fill();
      }
      width = stage.clientWidth;
      go(page);
    },
  };
}
