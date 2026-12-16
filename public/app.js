import { api, el } from './common.js';
import { mountPractice } from './practice.js';
import { heatStyle, heatWord, LEGEND, trackReading } from './reading.js';
import { speak } from './speech.js';
import { bestSlide, createViewer, followsReading, lazySlide, matchPages, pageRanges } from './slides.js';
import { logo, scene } from './theme.js';

const main = document.querySelector('#main');
const tip = document.querySelector('#tip');
const selectTools = document.querySelector('#select-tools');
const noteButton = document.querySelector('#note-button');
const drawer = document.querySelector('#drawer');
const slides = document.querySelector('#slides');
const tools = document.querySelector('#tools');

const STATUS = {
  ready: 'Sẵn sàng',
  'no-pdf': 'Có bài, thiếu tệp PDF',
  'no-lesson': 'Chưa có bài',
  invalid: 'Dữ liệu bài bị lỗi',
};

// ---------- Trạng thái của ngày đang mở ----------

let day;
let lesson;
let terms = new Map();
let notes = [];
let hasPdf = false;
let openPanel = null; // { node, trigger }
const drafts = new Map(); // Nội dung chưa lưu, giữ lại khi đóng khung hoặc lưu lỗi.
// Trình duyệt hỏi lại trước khi rời trang lúc còn ghi chú chưa lưu.
window.addEventListener('beforeunload', (e) => { if (drafts.size) e.preventDefault(); });

const noteKey = (n) => JSON.stringify([n.kind, n.targetId, n.quote ?? '', n.occurrence ?? 0]);
const findNote = (target) => notes.find((n) => noteKey(n) === noteKey(target));
const blockTarget = ({ targetId, quote, occurrence }) => ({ kind: 'block', targetId, quote, occurrence });

/** Chữ bấm được trong lời giảng. Dùng span thay cho button để vẫn bôi đen được đoạn đi qua nó. */
function inlineButton(props, text, onActivate) {
  const node = el('span', { role: 'button', tabindex: '0', ...props }, text);
  node.addEventListener('click', () => getSelection().isCollapsed && onActivate(node));
  node.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    onActivate(node);
  });
  return node;
}

const pageRef = (page, text = `trang ${page}`, sectionId = null) =>
  inlineButton({ class: 'page-ref', title: `Mở slide trang ${page}` }, text, (node) => openSlides(sectionId, page, node));

function pageLinks(pages) {
  const links = pages.flatMap((p, i) => [i ? ', ' : '', hasPdf ? pageRef(p) : `trang ${p}`]);
  return el('p', { class: 'pages' }, 'Slide gốc: ', links);
}

// ---------- Khung bên phải: Hiểu sâu và slide gốc, mỗi lúc một khung ----------

const sides = [drawer, slides];
const sideTrigger = new Map();

function openSide(dialog, trigger) {
  // Cột chữ đổi bề rộng khi khung mở. Giữ chỗ đang đọc đứng yên trên màn hình.
  const anchor = trigger?.isConnected && main.contains(trigger) ? trigger : readingAnchor();
  const before = anchor?.getBoundingClientRect().top;
  for (const other of sides) if (other !== dialog && other.open) other.close();
  sideTrigger.set(dialog, trigger);
  if (!dialog.open) {
    // Màn hình rộng vẫn đọc được bài bên cạnh. Màn hình hẹp thì khung che bài nên dùng modal.
    if (innerWidth >= 1100) dialog.show();
    else dialog.showModal();
  }
  markSide();
  if (anchor) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
}

/** Khối đầu tiên còn thấy trên màn hình. */
const readingAnchor = () =>
  [...main.querySelectorAll('.block, .question, h2')].find((n) => n.getBoundingClientRect().bottom > 80);

function markSide() {
  document.body.classList.toggle('drawer-open', drawer.open);
  document.body.classList.toggle('slides-open', slides.open);
}

for (const dialog of sides) {
  dialog.addEventListener('close', () => {
    const anchor = readingAnchor();
    const before = anchor?.getBoundingClientRect().top;
    markSide();
    if (sides.some((d) => d.open)) return;
    if (anchor) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
    sideTrigger.get(dialog)?.focus({ preventScroll: true });
  });
}

let viewer = null;
let slideWindow = null;
const slideHash = (sectionId, page) => `#${new URLSearchParams({ ...(sectionId && { muc: sectionId }), trang: page })}`;

const windowOpen = () => Boolean(slideWindow && !slideWindow.closed);

function openSlides(sectionId, page, trigger) {
  matchStops();
  if (windowOpen()) {
    showInWindow(sectionId, page);
    slideWindow.focus();
    shownStop = readingStop();
    return;
  }
  viewer ??= createViewer({
    day, sections: lesson.sections, onClose: () => slides.close(), onPopOut: popOut,
    onFollow: () => { shownStop = null; followSlide(); },
  });
  if (!viewer.node.isConnected) slides.replaceChildren(viewer.node);
  openSide(slides, trigger);
  viewer.show(sectionId, page);
  viewer.focus();
  shownStop = readingStop(); // Giữ slide vừa chọn cho đến khi người học lướt sang đoạn khác.
}

const showInWindow = (sectionId, page) => slideWindow.location.replace(`/ngay/${day}/slide${slideHash(sectionId, page)}`);

// ---------- Slide chạy theo chỗ đang đọc ----------

let stops = []; // Các đoạn theo thứ tự đọc: { node, section, page, text, within }
let shownStop = null;

/** "trang 29–34, 40" thành các trang có trong mục. */
function citedPages(text, section) {
  const cited = new Set();
  for (const [, list] of text.matchAll(/(?<!\p{L})trang ((?:\d+(?:[–-]\d+)?(?:,\s*| và )?)+)/giu)) {
    for (const [, from, to = from] of list.matchAll(/(\d+)(?:[–-](\d+))?/g)) {
      for (let p = Number(from); p <= Number(to); p++) if (section.sourcePages.includes(p)) cited.add(p);
    }
  }
  return [...cited];
}

/**
 * Gắn trang slide cho từng đoạn. Đoạn ghi "trang N" dùng đúng trang đó. Đoạn ghi một khoảng trang thì
 * chọn trong khoảng ấy. Các bước bên dưới cũng chỉ chọn trong những trang mà câu mở đầu đã nhắc. Đoạn không ghi gì được so chữ với slide của mục.
 */
function collectStops() {
  stops = lesson.sections.flatMap((section) => {
    const root = document.getElementById(`muc-${section.id}`);
    const title = root.querySelector('h2');
    const list = [{ node: title, section, text: `${section.title} ${section.blocks[0]?.text ?? ''}` }];
    for (const block of root.querySelectorAll('.block')) {
      let within = null;
      for (const node of block.querySelectorAll('.text, li')) {
        const text = node.textContent;
        const cited = citedPages(text, section);
        if (node.matches('.text') && cited.length) within = cited;
        list.push({ node, section, text, page: cited.length === 1 ? cited[0] : null, within: cited.length > 1 ? cited : within });
        // Một đoạn nhắc nhiều trang thì chuyển tiếp tại đúng chỗ nhắc.
        if (cited.length > 1) {
          for (const ref of node.querySelectorAll('.page-ref')) {
            const [page, more] = citedPages(ref.textContent, section);
            if (page && !more) list.push({ node: ref, section, page });
          }
        }
      }
    }
    return list;
  });
}

let matching = null;
/** So chữ một lần, khi người học mở slide lần đầu. Đoạn không đủ giống slide nào thì giữ slide của đoạn trước. */
function matchStops() {
  matching ??= Promise.all(lesson.sections.map(async (section) => {
    const list = stops.filter((s) => s.section === section);
    const found = await matchPages(day, section.sourcePages, list);
    list.forEach((s, i) => { s.page = found[i]; });
    let last = list.find((s) => s.page)?.page ?? section.sourcePages[0];
    for (const s of list) last = s.page ??= s.within && !s.within.includes(last) ? s.within[0] : last;
  })).then(followSlide, () => { matching = null; });
  return matching;
}

/** Đoạn cuối cùng đã đi qua vạch đọc, cách đỉnh màn hình một phần ba. */
function readingStop() {
  const line = innerHeight / 3;
  return stops.findLast(({ node }) => node.getBoundingClientRect().top <= line) ?? stops[0];
}

function followSlide() {
  if (!followsReading() || !(slides.open || windowOpen())) return;
  const stop = readingStop();
  if (!stop?.page || stop === shownStop) return;
  const same = shownStop?.page === stop.page && shownStop.section === stop.section;
  shownStop = stop;
  if (same) return;
  if (windowOpen()) showInWindow(stop.section.id, stop.page);
  else viewer.show(stop.section.id, stop.page);
}

let followTimer = 0;
addEventListener('scroll', () => {
  followTimer ||= setTimeout(() => { followTimer = 0; followSlide(); }, 150);
}, { passive: true });

/** Tách slide ra cửa sổ riêng, tiện khi có hai màn hình. Các nút slide trong bài sẽ điều khiển cửa sổ này. */
function popOut(sectionId, page) {
  slideWindow = open(`/ngay/${day}/slide${slideHash(sectionId, page)}`, `slide-ngay-${day}`, 'popup,width=1100,height=820');
  if (slideWindow) slides.close();
}

// ---------- Ô ghi chú dùng chung cho thuật ngữ và đoạn bôi đen ----------

function noteEditor(target, labelText) {
  const key = noteKey(target);
  const id = `note-${crypto.randomUUID()}`;
  const area = el('textarea', { id, class: 'note-area', rows: '1', placeholder: 'Viết bằng lời của bạn…' });
  const status = el('span', { role: 'status' });
  const say = (text, isError = false) => {
    status.textContent = text;
    status.className = isError ? 'error' : 'muted';
  };
  area.value = drafts.get(key) ?? findNote(target)?.text ?? '';
  if (drafts.has(key)) say('Chưa lưu');
  area.addEventListener('input', () => {
    drafts.set(key, area.value);
    say('Chưa lưu');
  });

  const save = el('button', { type: 'button', class: 'primary' }, 'Lưu');
  save.addEventListener('click', async () => {
    const text = area.value;
    save.disabled = true;
    say('Đang lưu…');
    try {
      ({ notes } = await api(`/api/days/${day}/notes`, { method: 'PUT', body: { ...target, text } }));
      if (area.value === text) {
        drafts.delete(key);
        say(text.trim() ? 'Đã lưu' : 'Đã xóa ghi chú');
      } else {
        say('Chưa lưu'); // Người học đã gõ tiếp trong lúc chờ.
      }
      refreshNotes();
    } catch (e) {
      say(`Chưa lưu được: ${e.message} Nội dung bạn nhập vẫn còn ở đây.`, true);
    } finally {
      save.disabled = false;
    }
  });
  return { area, label: el('label', { for: id }, labelText), save, status };
}

function closePanel({ focus = false } = {}) {
  if (!openPanel) return;
  const { node, trigger } = openPanel;
  openPanel = null;
  node.remove();
  trigger?.removeAttribute('aria-expanded');
  if (focus) trigger?.focus();
}

function showPanel(anchor, trigger, node, focusTarget) {
  closePanel();
  hideTip();
  if (anchor.matches('li')) anchor.append(node);
  else anchor.after(node);
  trigger?.setAttribute('aria-expanded', 'true');
  openPanel = { node, trigger };
  focusTarget.focus({ preventScroll: true });
  node.scrollIntoView({ block: 'nearest' });
}

const closeButton = () => el('button', { type: 'button', onclick: () => closePanel({ focus: true }) }, 'Đóng');

// ---------- Thuật ngữ ----------

/** Sơ đồ nhỏ: việc xảy ra trước, thuật ngữ làm gì, rồi việc xảy ra sau. */
function termDiagram(term) {
  const name = shortLabel(term.label);
  const at = term.flowSteps.findIndex((s) => s.toLowerCase().includes(name.toLowerCase()));
  return el('ol', { class: 'diagram', 'aria-label': `Sơ đồ: ${name} nằm ở bước nào` }, term.flowSteps.map((step, i) => {
    if (i !== at) return el('li', {}, step);
    // Codex hay viết "Tên thuật ngữ — việc nó làm". Tách tên lên dòng đầu cho dễ nhìn.
    const work = step.toLowerCase().startsWith(`${name.toLowerCase()} — `) ? step.slice(name.length + 3) : step;
    return el('li', { class: 'here' }, el('strong', {}, name), work);
  }));
}

/** Hình minh họa: slide gốc nói về thuật ngữ, bấm để xem lớn. */
function termSlide(term) {
  const figure = el('button', { type: 'button', class: 'term-slide', hidden: true });
  bestSlide(day, term.sourcePages, termNames(term.label)).then((page) => {
    figure.append(lazySlide(day, page, 420), el('span', {}, `Slide trang ${page}, bấm để xem lớn`));
    figure.addEventListener('click', () => openSlides(null, page, figure));
    figure.hidden = false;
  }).catch(console.error); // Không đọc được PDF thì vẫn còn sơ đồ và ví dụ.
  return figure;
}

const PENCIL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 20l1-5L16.5 3.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L9 19z"/><path d="M14 6l4 4"/></svg>';

/** Cách hiểu của người học: chỉ hiện chữ đã lưu, bấm cây bút mới mở ô viết. */
function termNote(term, buttons) {
  const target = { kind: 'term', targetId: term.id };
  const box = el('div', { class: 'my-note' });
  const pencil = el('button', { type: 'button', class: 'pencil', title: 'Ghi cách hiểu của tôi', 'aria-label': 'Ghi cách hiểu của tôi' });
  pencil.innerHTML = PENCIL;
  function draw(editing) {
    pencil.setAttribute('aria-expanded', String(editing));
    const draft = drafts.get(noteKey(target));
    const saved = draft ?? findNote(target)?.text;
    if (editing) {
      const { area, label, save, status } = noteEditor(target, 'Cách hiểu của tôi');
      box.replaceChildren(label, area, el('div', { class: 'actions' }, save, status));
    } else {
      box.replaceChildren(...(saved ? [el('h4', {}, draft === undefined ? 'Cách hiểu của tôi' : 'Cách hiểu của tôi (chưa lưu)'), el('p', { class: 'note-text mine' }, saved)] : []));
    }
  }
  pencil.addEventListener('click', () => {
    const editing = pencil.getAttribute('aria-expanded') !== 'true';
    draw(editing);
    if (editing) box.querySelector('textarea').focus();
  });
  draw(drafts.has(noteKey(target))); // Còn chữ chưa lưu thì mở sẵn để không bị quên.
  return [el('div', { class: 'actions' }, pencil, ...buttons), box];
}

function openTerm(term, trigger) {
  if (openPanel?.trigger === trigger) return closePanel({ focus: true });
  const heading = el('h3', { tabindex: '-1' }, term.label);
  const deeper = el('button', { type: 'button', onclick: () => openDrawer(term, trigger) }, 'Hiểu sâu');
  const panel = el('section', { class: 'panel', 'aria-label': `Thuật ngữ ${term.label}` },
    heading,
    el('p', { class: 'note-text' }, term.quickExplanation),
    termDiagram(term),
    el('div', { class: 'illustration' },
      hasPdf && termSlide(term),
      el('div', {}, el('h4', {}, 'Ví dụ'), el('p', { class: 'note-text' }, term.example))),
    ...termNote(term, [deeper, closeButton()]));
  showPanel(trigger.closest('.block li, .flow .text, .workedExample .text, .block, .term-items'), trigger, panel, heading);
}

function termNode(term, text) {
  const node = inlineButton({ class: 'term', 'data-term': term.id }, text, () => openTerm(term, node));
  node.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && showTip(node, term));
  node.addEventListener('pointerleave', hideTip);
  node.addEventListener('focus', () => node.matches(':focus-visible') && showTip(node, term));
  node.addEventListener('blur', hideTip);
  return node;
}

function showTip(node, term) {
  if (openPanel?.trigger === node) return;
  tip.textContent = term.quickExplanation;
  tip.hidden = false;
  node.setAttribute('aria-describedby', 'tip');
  const r = node.getBoundingClientRect();
  const below = r.bottom + 8 + tip.offsetHeight < innerHeight;
  tip.style.left = `${Math.max(12, Math.min(r.left, innerWidth - tip.offsetWidth - 12))}px`;
  tip.style.top = `${below ? r.bottom + 8 : r.top - tip.offsetHeight - 8}px`;
}

function hideTip() {
  tip.hidden = true;
}

/**
 * Các cách gọi của một thuật ngữ trong lời giảng. Nhãn "Cơ chế tự chú ý (self-attention)" nhận cả
 * nhãn đầy đủ, "Cơ chế tự chú ý" và "self-attention". Bỏ ký hiệu một chữ như Q, K, V vì dễ khớp nhầm.
 */
function termNames(label) {
  const inside = label.match(/\(([^)]*)\)\s*$/)?.[1].split(',').map((s) => s.trim()) ?? [];
  return [label, shortLabel(label), ...inside.filter((s) => s.length > 1)];
}

const shortLabel = (label) => label.split('(')[0].trim() || label;

/** Biến "trang 7" trong lời giảng thành chỗ mở đúng slide đó, khi trang thuộc mục đang đọc. */
function withPages(text, section) {
  if (!hasPdf) return [text];
  const out = [];
  let last = 0;
  for (const m of text.matchAll(/(?<!\p{L})trang (\d+)(?:[–-]\d+)?/giu)) {
    const page = Number(m[1]);
    if (!section.sourcePages.includes(page)) continue;
    out.push(text.slice(last, m.index), pageRef(page, m[0], section.id));
    last = m.index + m[0].length;
  }
  return [...out, text.slice(last)];
}

/** Gắn thuật ngữ vào lần xuất hiện đầu tiên của nó trong mỗi khối. */
function withTerms(text, section, sectionTerms, used) {
  const names = new Map();
  for (const term of sectionTerms) {
    for (const name of termNames(term.label)) {
      const key = name.toLowerCase();
      if (!names.has(key)) names.set(key, term);
    }
  }
  if (!names.size) return withPages(text, section);
  const escaped = [...names.keys()]
    .sort((a, b) => b.length - a.length)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${escaped.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  const out = [];
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    const term = names.get(m[0].toLowerCase());
    if (!term || used.has(term.id)) continue;
    used.add(term.id);
    out.push(...withPages(text.slice(last, m.index), section), termNode(term, m[0]));
    last = m.index + m[0].length;
  }
  return [...out, ...withPages(text.slice(last), section)];
}

// ---------- Khung Hiểu sâu ----------

function openDrawer(term, trigger) {
  const name = shortLabel(term.label).toLowerCase();
  const isTerm = (s) => s.toLowerCase().includes(name);

  // Bản đồ kiến thức: nhóm lớn bao nhóm nhỏ, ô trong cùng là thuật ngữ.
  const path = isTerm(term.knowledgePath.at(-1)) ? term.knowledgePath : [...term.knowledgePath, term.label];
  const map = path.reduceRight(
    (inner, label, i) => el('div', { class: i === path.length - 1 ? 'nest here' : 'nest' }, label, inner), null);

  const close = el('button', { type: 'button', onclick: () => drawer.close() }, 'Đóng');
  drawer.replaceChildren(
    el('div', { class: 'drawer-head' }, el('h2', { id: 'drawer-title' }, term.label), close),
    el('p', { class: 'note-text' }, term.quickExplanation),
    el('h3', {}, 'Vị trí trong bản đồ kiến thức AI'),
    map,
    el('h3', {}, 'Vị trí trong luồng xử lý'),
    ...(term.flowSteps.some(isTerm)
      ? [el('p', { class: 'muted' }, `Bước tô đậm là nơi có ${shortLabel(term.label)}.`)]
      : []),
    el('ol', { class: 'flow-steps' }, term.flowSteps.map((s) => el('li', { class: isTerm(s) && 'here' }, s))),
    el('h3', {}, 'Ví dụ'),
    el('p', { class: 'note-text' }, term.example),
    pageLinks(term.sourcePages),
  );
  openSide(drawer, trigger);
  drawer.scrollTop = 0;
  close.focus({ preventScroll: true });
}

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!tip.hidden) hideTip();
  else if (document.fullscreenElement) return;
  else if (sides.some((d) => d.open)) sides.find((d) => d.open).close();
  else closePanel({ focus: true });
});

// ---------- Bôi đen để ghi chú ----------

/** Chữ của bài, bỏ qua ô thuật ngữ đang mở bên trong một bước. */
function lessonText(fragment) {
  for (const panel of fragment.querySelectorAll('.panel')) panel.remove();
  return fragment.textContent;
}
const blockText = (block) => lessonText(block.cloneNode(true));

/** Vị trí của một đầu vùng chọn, tính theo ký tự trong toàn bộ chữ của khối. */
function offsetIn(block, container, offset) {
  const range = document.createRange();
  range.setStart(block, 0);
  range.setEnd(container, offset);
  return lessonText(range.cloneContents()).length;
}

let pending = null; // Đoạn đang được bôi đen.

function readSelection() {
  const sel = getSelection();
  if (!sel.rangeCount || sel.isCollapsed) return null;
  const range = sel.getRangeAt(0);
  const inPanel = (node) => (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement).closest('.panel');
  if (inPanel(range.startContainer) || inPanel(range.endContainer)) return null;
  const block = [...main.querySelectorAll('.block')].find((b) => b.contains(range.startContainer));
  if (!block) return null;
  const full = blockText(block);
  let start = offsetIn(block, range.startContainer, range.startOffset);
  // Nhấp ba lần thường kéo điểm cuối sang khối kế tiếp. Chỉ lấy phần nằm trong khối đầu.
  let end = block.contains(range.endContainer) ? offsetIn(block, range.endContainer, range.endOffset) : full.length;
  while (start < end && /\s/.test(full[start])) start++;
  while (end > start && /\s/.test(full[end - 1])) end--;
  if (start === end) return null;
  const quote = full.slice(start, end);
  let occurrence = 0;
  for (let i = full.indexOf(quote); i !== -1 && i < start; i = full.indexOf(quote, i + 1)) occurrence++;
  const target = blockTarget({ targetId: block.dataset.block, quote, occurrence });
  return { block, target, rect: range.getBoundingClientRect() };
}

/** Chữ trong bài hoặc trong khung Hiểu sâu đều nghe được. Chỉ chữ của lời giảng mới ghi chú được. */
function readableSelection() {
  const sel = getSelection();
  if (!sel.rangeCount || sel.isCollapsed || !sel.toString().trim()) return null;
  const range = sel.getRangeAt(0);
  return [main, drawer].some((area) => area.contains(range.commonAncestorContainer)) ? range : null;
}

document.addEventListener('selectionchange', () => {
  pending = readSelection();
  const range = readableSelection();
  selectTools.hidden = !range;
  if (!range) return;
  noteButton.hidden = !pending;
  const rect = range.getBoundingClientRect();
  const left = Math.max(12, Math.min(rect.left, innerWidth - selectTools.offsetWidth - 12));
  // Đoạn dài hơn màn hình thì nút vẫn nằm trong tầm nhìn.
  const top = Math.max(60, Math.min(rect.bottom + 8, innerHeight - selectTools.offsetHeight - 12));
  selectTools.style.left = `${left + scrollX}px`;
  selectTools.style.top = `${top + scrollY}px`;
});
selectTools.addEventListener('pointerdown', (e) => e.preventDefault()); // Giữ vùng chọn khi nhấn nút.
document.querySelector('#listen-button').addEventListener('click', () => {
  const text = getSelection().toString();
  selectTools.hidden = true;
  speak(text);
});
noteButton.addEventListener('click', () => {
  if (!pending) return;
  const { block, target } = pending;
  getSelection().removeAllRanges();
  openBlockNote(block, target);
});

function openBlockNote(block, target) {
  const { area, label, save, status } = noteEditor(target, 'Ghi chú của tôi');
  const panel = el('section', { class: 'panel', 'aria-label': 'Ghi chú đoạn văn' },
    el('blockquote', {}, target.quote),
    label,
    area,
    el('div', { class: 'actions' }, save, closeButton(), status));
  showPanel(block, null, panel, area);
}

/** Vị trí đoạn đã ghi chú trong khối, hoặc -1 khi lời giảng đã đổi. */
function locate(block, { quote, occurrence }) {
  const text = blockText(block);
  let at = text.indexOf(quote);
  for (let i = 0; i < occurrence && at !== -1; i++) at = text.indexOf(quote, at + 1);
  return at;
}

function highlight(block, note, start) {
  const end = start + note.quote.length;
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    if (!walker.currentNode.parentElement.closest('.panel')) nodes.push(walker.currentNode);
  }
  let pos = 0;
  for (const node of nodes) {
    const from = Math.max(start - pos, 0);
    const to = Math.min(end - pos, node.length);
    pos += node.length;
    if (from >= to || !node.data.trim()) continue;
    const piece = node.splitText(from);
    piece.splitText(to - from);
    const mark = el('mark', { title: 'Mở ghi chú' });
    mark.addEventListener('click', (e) => {
      if (!getSelection().isCollapsed || mark.closest('.term, .page-ref') || e.target.closest('.term, .page-ref')) return;
      e.stopPropagation();
      openBlockNote(block, blockTarget(note));
    });
    piece.replaceWith(mark);
    mark.append(piece);
  }
}

/** Vẽ lại phần tô vàng và danh sách ghi chú từ dữ liệu backend vừa trả. */
function refreshNotes() {
  for (const mark of main.querySelectorAll('mark')) mark.replaceWith(...mark.childNodes);
  const blocks = new Map();
  for (const block of main.querySelectorAll('.block')) {
    block.normalize();
    blocks.set(block.dataset.block, block);
  }
  const items = notes.filter((n) => n.kind === 'block').map((note) => {
    const block = blocks.get(note.targetId);
    const at = block ? locate(block, note) : -1;
    if (at !== -1) highlight(block, note, at);
    const edit = () => {
      openBlockNote(block, blockTarget(note));
      block.scrollIntoView({ block: 'center' });
    };
    return el('li', {},
      el('blockquote', {}, note.quote),
      el('p', { class: 'note-text mine' }, note.text),
      at !== -1
        ? el('button', { type: 'button', onclick: edit }, 'Xem và sửa trong bài')
        : el('p', { class: 'muted' }, 'Đoạn gốc trong bài đã thay đổi. Ghi chú của bạn vẫn được giữ.'));
  });
  if (!items.length) {
    items.push(el('li', { class: 'muted' }, 'Chưa có ghi chú. Bôi đen một đoạn trong bài rồi chọn Ghi chú.'));
  }
  main.querySelector('#saved-notes').replaceChildren(...items);
}

// ---------- Dựng bài ----------

function renderBlock(block, section, sectionTerms) {
  const used = new Set();
  const text = el('div', { class: 'text' }, withTerms(block.text, section, sectionTerms, used));
  const node = el('div', { class: `block ${block.type}`, 'data-block': block.id }, text);
  if (block.type !== 'paragraph') {
    // Xuống dòng giữa các bước để đoạn bôi đen qua nhiều bước không dính chữ.
    const steps = block.steps.flatMap((s) => ['\n', el('li', {}, withTerms(s, section, sectionTerms, used))]);
    node.append(el('ol', { class: block.type === 'flow' && 'flow-steps' }, steps));
  }
  return node;
}

/** Nút mở slide gốc của một mục, kèm hình slide thật để nhận ra ngay. */
function slideCard(section) {
  const { id, sourcePages: pages } = section;
  if (!hasPdf) return el('p', { class: 'pages' }, `Slide gốc: trang ${pageRanges(pages)}`);
  const card = el('button', { type: 'button', class: 'slide-card' },
    lazySlide(day, pages[0]),
    el('span', { class: 'slide-card-text' },
      el('strong', {}, 'Mở slide gốc của mục này'),
      el('span', {}, `${pages.length} slide, trang ${pageRanges(pages)}`)));
  card.addEventListener('click', () => openSlides(id, pages[0], card));
  return card;
}

function renderSection(section, index) {
  const sectionTerms = section.termIds.map((id) => terms.get(id));
  return el('section', { class: 'lesson-section', id: `muc-${section.id}`, 'data-section': section.id },
    el('h2', {}, `${index + 1}. ${section.title}`),
    slideCard(section),
    section.blocks.map((b) => renderBlock(b, section, sectionTerms)),
    sectionTerms.length > 0 && el('div', { class: 'term-list' },
      el('h3', {}, 'Thuật ngữ trong mục'),
      el('div', { class: 'term-items' }, sectionTerms.map((t) => termNode(t, t.label)))));
}

function renderPractice({ questions, questionErrors }) {
  const body = el('div', {});
  if (questions.length) {
    body.append(el('p', { class: 'muted' }, 'Đang tải bài làm…'));
    mountPractice(body, { day, questions, pageLinks }).catch((e) =>
      body.replaceChildren(el('p', { class: 'error' }, `Chưa tải được bài làm: ${e.message} Hãy tải lại trang.`)));
  } else if (questionErrors.length) {
    body.append(el('p', {}, 'Bộ câu hỏi đang có lỗi dữ liệu:'), errorList(questionErrors));
  } else {
    body.append(el('p', { class: 'muted' }, 'Ngày này chưa có câu hỏi.'));
  }
  return el('section', { class: 'lesson-section', id: 'luyen-tap' }, el('h2', {}, 'Luyện tập'), body);
}

const errorList = (errors) => el('ul', { class: 'error' }, errors.map((e) => el('li', {}, e)));

function plainPage(...children) {
  const page = el('div', { class: 'wrap intro-plain' }, ...children);
  main.replaceChildren(page);
  return page;
}

function renderUnavailable({ status, errors }) {
  const page = plainPage(el('h1', {}, `Ngày ${day}`));
  if (status === 'invalid') {
    page.append(el('p', {}, 'Dữ liệu bài này đang có lỗi nên chưa mở được:'), errorList(errors));
  } else {
    page.append(el('p', {}, 'Ngày này chưa có bài. Bài sẽ mở khi có lesson.json và glossary.json của ngày.'));
  }
}

// Cỡ chữ của lời giảng, nhớ theo trình duyệt.
const SIZES = [16, 17, 18, 19, 20, 22, 24];
function sizeControl() {
  let size = Number(localStorage.getItem('readingSize'));
  if (!SIZES.includes(size)) size = 18;
  const step = (by, label, text) => el('button', {
    type: 'button', 'aria-label': label, title: label,
    onclick: () => apply(SIZES[SIZES.indexOf(size) + by]),
  }, text);
  const smaller = step(-1, 'Giảm cỡ chữ', 'A−');
  const larger = step(1, 'Tăng cỡ chữ', 'A+');
  function apply(next) {
    size = next;
    localStorage.setItem('readingSize', size);
    document.documentElement.style.setProperty('--read', `${size / 16}rem`);
    smaller.disabled = size === SIZES[0];
    larger.disabled = size === SIZES.at(-1);
  }
  apply(size);
  return el('div', { class: 'sizes', role: 'group', 'aria-label': 'Cỡ chữ' }, smaller, larger);
}

/** Nút luôn thấy trên đầu trang: mở slide của đoạn đang đọc. */
function topSlideButton() {
  const button = el('button', { type: 'button', class: 'primary' }, 'Slide gốc');
  button.addEventListener('click', async () => {
    if (slides.open) return slides.close();
    await matchStops();
    const { section, page } = readingStop();
    openSlides(section.id, page ?? section.sourcePages[0], button);
  });
  return button;
}

async function showSlideWindow() {
  document.title = `Slide Ngày ${day}`;
  document.body.classList.add('slide-window');
  const solo = createViewer({ day, sections: lesson.sections });
  main.replaceChildren(solo.node);
  const follow = () => {
    const at = new URLSearchParams(location.hash.slice(1));
    solo.show(at.get('muc'), Number(at.get('trang')) || 1);
  };
  addEventListener('hashchange', follow);
  follow();
  solo.focus();
}

async function showDay(number, slidesOnly) {
  day = number;
  const data = await api(`/api/days/${day}`);
  lesson = data.lesson;
  document.title = lesson ? `Ngày ${day}: ${lesson.title}` : `Ngày ${day}`;
  if (!lesson) return renderUnavailable(data);

  terms = new Map(data.terms.map((t) => [t.id, t]));
  hasPdf = data.status === 'ready';
  if (slidesOnly) {
    if (hasPdf) return showSlideWindow();
    return plainPage(el('p', { class: 'error' }, `Chưa có tệp PDF nguồn: ${lesson.sourcePdf}`));
  }
  // Có ghi chú rồi mới dựng bài, để thuật ngữ bấm ngay lập tức vẫn thấy cách hiểu đã lưu.
  let notesError = null;
  try {
    ({ notes } = await api(`/api/days/${day}/notes`));
  } catch (e) {
    notesError = e;
  }
  const links = [
    ...lesson.sections.map((s, i) => [`muc-${s.id}`, `${i + 1}. ${s.title}`]),
    ['luyen-tap', 'Luyện tập'],
    ['ghi-chu', 'Ghi chú của tôi'],
  ];
  const mini = el('nav', { class: 'mini', 'aria-label': 'Chọn ngày học' });
  const rail = el('div', { class: 'rail' }, el('details', { open: innerWidth >= 1100 },
    el('summary', {}, 'Lịch và mục lục'),
    mini,
    el('p', { class: 'rail-title' }, 'Trong bài này'),
    el('nav', { 'aria-label': 'Trong bài này' },
      el('ol', {}, links.map(([id, text]) => el('li', {}, el('a', { href: `#${id}` }, text)))))));
  const body = el('div', { class: 'article' },
    el('header', { class: 'intro' },
      el('p', { class: 'day-label' }, `Ngày ${day}`),
      el('h1', {}, lesson.title),
      el('p', { class: 'note-text overview' }, lesson.overview),
      el('section', { class: 'objectives' },
        el('h2', {}, 'Học xong bài này, bạn có thể'),
        el('ul', {}, lesson.objectives.map((o) => el('li', {}, o)))),
      hasPdf
        ? el('p', { class: 'pages' }, el('a', { href: `/api/days/${day}/pdf`, target: '_blank', rel: 'noopener' }, 'Mở PDF nguồn'))
        : el('p', { class: 'error' }, `Chưa có tệp PDF nguồn: ${lesson.sourcePdf}`)),
    lesson.sections.map(renderSection),
    renderPractice(data),
    el('section', { class: 'lesson-section', id: 'ghi-chu' },
      el('h2', {}, 'Ghi chú của tôi'),
      el('ul', { class: 'saved-notes', id: 'saved-notes' })));
  main.replaceChildren(scene(), el('div', { class: 'wrap lesson' }, rail, body));
  tools.replaceChildren(sizeControl(), ...(hasPdf ? [topSlideButton()] : []));
  followReading(rail, body);
  if (hasPdf) collectStops();
  const paint = (data) => paintHeat(rail, data);
  trackReading(day, [...body.querySelectorAll('.block')], paint);
  // Lịch và màu chỉ là phần phụ, lỗi ở đây không chặn việc đọc bài.
  miniCalendar(mini).then(() => api(`/api/days/${day}/reading`)).then(paint).catch(console.error);
  if (notesError) {
    main.querySelector('#saved-notes').replaceChildren(
      el('li', { class: 'error' }, `Chưa tải được ghi chú: ${notesError.message} Hãy tải lại trang trước khi sửa ghi chú.`));
  } else refreshNotes();
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}

/** Đánh dấu trong mục lục phần đang đọc. */
function followReading(rail, body) {
  const observer = new IntersectionObserver((entries) => {
    const current = entries.find((e) => e.isIntersecting);
    if (!current) return;
    for (const link of rail.querySelectorAll('a')) {
      const here = link.getAttribute('href') === `#${current.target.id}`;
      if (here) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }, { rootMargin: '-20% 0px -79% 0px' });
  for (const section of body.querySelectorAll('.lesson-section')) observer.observe(section);
}

const isDone = ({ progress }) => progress.questions > 0 && progress.graded === progress.questions;

const href = (d) => `/ngay/${d.day}`;

/** Một ngày trên lịch: ô màu theo mức đọc, tựa bài nằm dưới. */
function dayCell(d) {
  if (!d.title) {
    return el('li', {}, el('a', { class: 'cell empty', href: href(d) },
      el('span', { class: 'tile' }, String(d.day)), el('span', { class: 'cell-title' }, STATUS[d.status])));
  }
  const done = isDone(d);
  return el('li', {}, el('a', {
    class: 'cell', href: href(d), style: heatStyle(d.heat),
    'aria-label': `Ngày ${d.day}: ${d.title}. ${heatWord(d.heat)}${done ? ', đã làm hết câu luyện tập' : ''}`,
  },
    el('span', { class: 'tile' }, String(d.day), done && el('span', { class: 'tick', title: 'Đã làm hết câu luyện tập' }, '✓'),
      d.keyTerms?.length > 0 && el('span', { class: 'key-terms' }, d.keyTerms.map((t) => el('span', {}, t)))),
    el('span', { class: 'cell-title' }, d.title)));
}

const weeksOf = (days) => [0, 1, 2, 3].map((w) => days.slice(w * 7, w * 7 + 7));

async function showHome() {
  document.body.classList.add('home');
  const { days } = await api('/api/days');
  const open = days.filter((d) => d.title);
  const next = open.find((d) => !isDone(d)) ?? open.at(-1);
  const intro = [
    el('div', { class: 'brand' }, logo(),
      el('div', {}, el('h1', {}, 'Deleanr'), el('p', {}, 'Cháy hết mình đi'))),
    el('div', { class: 'next' },
      document.querySelector('#theme'),
      next ? [
          el('p', {}, `${isDone(next) ? 'Xem lại' : 'Học tiếp'}: ${next.title}`),
          el('a', { class: 'button primary', href: href(next) }, `Mở Ngày ${next.day}`),
        ]
        : el('p', {}, 'Chưa có ngày nào mở được. Bài sẽ hiện ở đây khi thư mục content/ có dữ liệu.')),
  ];
  main.replaceChildren(
    scene('ambient'),
    el('header', { class: 'hero' }, scene(), el('div', { class: 'wrap' }, intro)),
    el('div', { class: 'wrap calendar' },
      el('p', { class: 'legend' }, 'Mới lướt qua', el('span', { class: 'ramp', 'aria-hidden': 'true' },
        LEGEND.map((h) => el('i', { style: heatStyle(h) }))), 'Đọc lâu, đọc kỹ'),
      weeksOf(days).map((week, i) => el('section', { class: 'week' },
        el('h2', {}, `Tuần ${i + 1}`),
        el('ol', { class: 'cells' }, week.map(dayCell))))));
}

/** Lịch nhỏ trong bài để đổi ngày. Ngày chưa có bài là ô rỗng. */
async function miniCalendar(box) {
  const { days } = await api('/api/days');
  box.replaceChildren(...days.map((d) => el('a', {
    href: href(d), class: d.title ? 'tile' : 'tile empty', title: d.title ?? STATUS[d.status],
    style: d.title && heatStyle(d.heat), 'aria-current': d.day === day && 'page',
    'aria-label': `Ngày ${d.day}${d.title ? `: ${d.title}. ${heatWord(d.heat)}` : `. ${STATUS[d.status]}`}`,
  }, String(d.day))));
}

/** Tô màu ô của ngày và từng mục theo thời gian đọc vừa ghi nhận. */
function paintHeat(rail, { heat, sections }) {
  rail.querySelector('.mini [aria-current]')?.setAttribute('style', heatStyle(heat));
  for (const [id, value] of Object.entries(sections)) {
    rail.querySelector(`a[href="#muc-${id}"]`)?.setAttribute('style', heatStyle(value));
  }
}

const match = location.pathname.match(/^\/ngay\/(\d+)(\/slide)?$/);
(match ? showDay(Number(match[1]), Boolean(match[2])) : showHome()).catch((e) =>
  plainPage(el('p', { class: 'error' }, e.message)));
