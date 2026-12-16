// Ba giao diện Thủy, Hỏa, Mộc. Màu nằm trong style.css và theme.css theo html[data-theme],
// tệp này giữ ô chuyển và các cảnh minh họa.
import { el } from './common.js';

const ICON = {
  thuy: '<path d="M12 2c3 5 8 9 8 13a8 8 0 0 1-16 0c0-4 5-8 8-13z"/>',
  hoa: '<path d="M13 1c0 5 7 8 7 14a8 8 0 0 1-16 0c0-3 2-5 3-8 2 1 2 2 3 4 2-2 3-6 3-10z"/>',
  moc: '<path d="M21 3C10 3 4 8 4 15c0 1 0 2 .5 3L3 21h3l1-1.5C16 21 21 14 21 3zM8 16c2-4 5-6 9-8-3 3-6 5-7.5 8z"/>',
};

const THEMES = {
  thuy: { name: 'Thủy', hint: 'Đại dương', logo: '/logo-thuy.svg', scene: sea, particle: 'bubble' },
  hoa: { name: 'Hỏa', hint: 'Lửa chiến đấu', logo: '/logo.svg', scene: fire, particle: 'ember' },
  moc: { name: 'Mộc', hint: 'Rừng xanh', logo: '/logo-moc.svg', scene: forest, particle: 'leaf' },
};

const current = () => THEMES[document.documentElement.dataset.theme] ?? THEMES.hoa;

export const logo = () => el('img', { src: current().logo, alt: '', 'data-logo': true });

/** Hạt bay lệch vị trí, cỡ và nhịp nhưng cố định, nên mỗi lần mở trang cảnh vẫn như cũ. */
const particles = (kind, n) => Array.from({ length: n }, (_, i) => {
  const left = ((i * 61.8 + 4) % 100).toFixed(1);
  return `<i class="${kind}" style="left:${left}%;--size:${8 + (i * 7) % 15}px;--time:${7 + (i * 5) % 8}s;--delay:-${((i * 3.7) % 15).toFixed(1)}s"></i>`;
}).join('');
const ground = (body) => `<svg class="ground" viewBox="0 0 1440 130" preserveAspectRatio="xMidYMax slice">${body}</svg>`;
/** Đặt một hình có gốc ở chân vào cảnh. */
const put = (x, y, body, { move = '', scale = 1 } = {}) => `<g transform="translate(${x} ${y}) scale(${scale})"><g class="${move}">${body}</g></g>`;

// ---------- Thủy: mặt nước, bong bóng, san hô và hải sản ----------

function sea() {
  const weed = (c) => `<path fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" d="M0 0c-12-18 12-30 0-50s8-24 2-36M16 0c10-14-8-24 2-42M-16 0c-8-12 6-20-2-34"/>`;
  const coral = (c) => `<path fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="M0 0v-58M0-18c-18 0-24-10-24-28M0-28c18 0 24-10 24-30M-24-32l-11-12M24-42l11-12"/>`;
  const star = '<path fill="#ff8a4c" stroke="#ff8a4c" stroke-width="6" stroke-linejoin="round" d="M0-15L4-5 15-4 7 4 9 15 0 9-9 15-7 4-15-4-4-5z"/><g fill="#ffd9b0"><circle r="1.8"/><circle cy="-8" r="1.5"/><circle cx="8" cy="-1" r="1.5"/><circle cx="-8" cy="-1" r="1.5"/></g>';
  const shell = '<path fill="#ffb7c8" d="M0 0c-18-2-24-14-18-24S-6-34 0-34s12 0 18 10S18-2 0 0z"/><path fill="none" stroke="#f0839d" stroke-width="2" stroke-linecap="round" d="M0-3v-26M-5-4l-8-20M5-4l8-20"/>';
  const crab = `<path fill="none" stroke="#e8452c" stroke-width="4" stroke-linecap="round" d="M-20-10l-12 2-4 8M-19-6l-9 5-2 6M20-10l12 2 4 8M19-6l9 5 2 6M-18-18l-12-8M18-18l12-8M-7-24v-8M7-24v-8"/>
    <path fill="#e8452c" d="M-34-24c-8-6-6-16 2-18l0 8 8-5c3 8-2 15-10 15zM34-24c8-6 6-16-2-18l0 8-8-5c-3 8 2 15 10 15z"/>
    <ellipse cy="-12" rx="22" ry="14" fill="#ff6a45"/><g fill="#fff"><circle cx="-7" cy="-33" r="4"/><circle cx="7" cy="-33" r="4"/></g><g fill="#1b2b3a"><circle cx="-6" cy="-33" r="2"/><circle cx="8" cy="-33" r="2"/></g>
    <path d="M-6-9q6 5 12 0" fill="none" stroke="#8e1f10" stroke-width="2" stroke-linecap="round"/>`;
  const octopus = `<path fill="none" stroke="#b25ad0" stroke-width="9" stroke-linecap="round" d="M-14-14c-4 12-18 4-24 14M-6-12c0 12-8 8-10 13M6-12c0 12 8 8 10 13M14-14c4 12 18 4 24 14"/>
    <path fill="#c873e4" d="M-22-16c-10-22 2-46 22-46s32 24 22 46c-4 8-40 8-44 0z"/><g fill="#fff"><circle cx="-8" cy="-28" r="5.5"/><circle cx="8" cy="-28" r="5.5"/></g><g fill="#2a1440"><circle cx="-7" cy="-27" r="2.8"/><circle cx="9" cy="-27" r="2.8"/></g>
    <path d="M-4-17q4 4 8 0" fill="none" stroke="#6b2588" stroke-width="2" stroke-linecap="round"/>`;
  const fish = (body, stripe, fin) => `<svg viewBox="0 0 76 44"><path fill="${fin}" d="M18 22L2 8v28zM34 8q8-10 18-5l-4 8zM36 35q4 9 13 7l-2-9z"/><ellipse cx="42" cy="22" rx="28" ry="15" fill="${body}"/><path fill="${stripe}" d="M35 8q-6 14 0 28l8 1q-7-15 0-30zM52 9q-5 13 0 26l5-3q-4-10 0-20z"/><circle cx="62" cy="18" r="4" fill="#fff"/><circle cx="63" cy="18" r="2.2" fill="#13283a"/></svg>`;
  const shrimp = '<svg viewBox="0 0 80 50"><path fill="none" stroke="#f2614b" stroke-width="2" stroke-linecap="round" d="M62 15q12-14 17-9M62 17q14-6 17 2M30 30l-3 10M38 32l-1 10M46 32l2 9M54 29l5 8"/><path fill="none" stroke="#ff8f75" stroke-width="15" stroke-linecap="round" d="M60 19Q36 12 20 30"/><path fill="none" stroke="#f2614b" stroke-width="2.5" d="M49 10l-3 15M39 11l0 15M29 15l5 13"/><path fill="#f2614b" d="M18 28L2 34l8 4 0 9q10-4 14-14z"/><circle cx="62" cy="16" r="2.5" fill="#3a1010"/></svg>';
  const jelly = '<svg viewBox="0 0 50 74"><path fill="none" stroke="#ff9fc9" stroke-width="3" stroke-linecap="round" d="M12 28q-6 12 0 22t-2 20M21 30q5 12 0 22t2 18M30 30q-5 12 0 22t-2 20M39 28q6 12 0 22t2 16"/><path fill="#ffc6df" d="M4 30C2 12 12 3 25 3s23 9 21 27q-5 5-10 0-5 5-11 0-6 5-11 0-5 5-10 0z"/><path d="M13 17q3-7 9-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
  const swim = (way, bottom, width, time, delay, body) => `<div class="swim ${way}" style="bottom:${bottom}px;width:${width}px;--time:${time}s;--delay:-${delay}s">${body}</div>`;
  const plants = [
    put(96, 106, weed('#2fb583'), { move: 'sway' }), put(190, 108, coral('#ff6f91')), put(258, 114, shell),
    put(390, 106, coral('#ffa13d'), { scale: 0.75 }), put(480, 116, star), put(600, 106, weed('#5cc46a'), { move: 'sway', scale: 0.8 }),
    put(680, 116, crab, { move: 'scuttle' }), put(800, 108, coral('#a66be0'), { scale: 0.85 }), put(868, 118, shell, { scale: 0.7 }),
    put(960, 110, octopus, { move: 'bob' }), put(1070, 106, weed('#2fb583'), { move: 'sway' }), put(1150, 116, star, { scale: 0.8 }),
    put(1230, 106, coral('#ff6f91'), { scale: 1.1 }), put(1330, 108, weed('#5cc46a'), { move: 'sway' }),
  ];
  return `<div class="water"></div>${particles('bubble', 18)}
    ${swim('', 72, 62, 38, 9, fish('#ff8b2b', '#fff3dc', '#f26a12'))}${swim('back', 52, 50, 46, 29, fish('#ffd83d', '#2377c9', '#f3b51b'))}
    ${swim('', 40, 34, 30, 19, fish('#f95f8b', '#ffd2df', '#dd3d6d'))}${swim('back', 84, 58, 54, 14, shrimp)}
    <div class="jelly">${jelly}</div>
    ${ground(`<path fill="#ffe6a8" d="M0 96q180-26 380-6t400 2 380-8 280 10v36H0z"/><path fill="#ffd783" d="M0 114q220-18 460-4t480-2 500 2v20H0z"/>${plants.join('')}`)}`;
}

// ---------- Hỏa: lửa, tàn lửa, cờ trận, trống và khiên kiếm ----------

function fire() {
  const flag = (c, edge) => `<path stroke="#7a3b12" stroke-width="5" stroke-linecap="round" d="M0 0v-112"/><path fill="#fff0c9" d="M-5-110l5-14 5 14-5 6z"/>
    <g class="flutter"><path fill="${c}" stroke="${edge}" stroke-width="4" stroke-linejoin="round" d="M3-104q20-9 40 0t42-2L66-84l19 20q-22 8-42 0t-40 1z"/><path fill="${edge}" d="M38-98c1 6 9 8 9 16a9 9 0 0 1-18 0c0-4 2-6 3-9 2 1 3 3 3 4 3-3 4-7 3-11z"/></g>`;
  const studs = [[-26, -46], [-9, -43], [9, -43], [26, -46], [-26, -20], [-9, -16], [9, -16], [26, -20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('');
  const drum = `<path stroke="#7a3b12" stroke-width="6" stroke-linecap="round" d="M-30 0l10-22M30 0L20-22"/><path fill="#d3301a" d="M-36-64q-10 22 0 46 36 14 72 0 10-24 0-46z"/><ellipse cy="-64" rx="36" ry="11" fill="#fff0c9" stroke="#f2a413" stroke-width="5"/><g fill="#ffd45c">${studs}</g>
    <g class="beat"><path stroke="#7a3b12" stroke-width="5" stroke-linecap="round" d="M8-68L34-98"/><circle cx="7" cy="-68" r="6" fill="#fff0c9"/></g>`;
  const sword = '<path fill="#f7fbff" stroke="#b9c6d3" stroke-width="2" d="M-5-34L0-112 5-34z"/><path stroke="#f2a413" stroke-width="7" stroke-linecap="round" d="M-15-32h30"/><path stroke="#7a3b12" stroke-width="7" stroke-linecap="round" d="M0-28v18"/><circle cy="-6" r="5" fill="#f2a413"/>';
  const arms = `<g transform="translate(-46 2) rotate(46)">${sword}</g><g transform="translate(46 2) rotate(-46)">${sword}</g><g transform="translate(0 -6) scale(.82)"><path fill="#d3301a" stroke="#ffd45c" stroke-width="6" stroke-linejoin="round" d="M0-82q16 9 32 8 2 44-32 62-34-18-32-62 16 1 32-8z"/><path fill="#ffd45c" d="M3-66c1 9 13 12 13 24a15 15 0 0 1-31 0c0-6 4-9 5-14 3 2 4 4 4 7 5-4 8-9 9-17z"/></g>`;
  const red = flag('#d3301a', '#ffd45c');
  const cream = flag('#fff0c9', '#d3301a');
  const camp = [
    put(110, 124, red), put(250, 126, cream, { scale: 0.8 }), put(420, 122, drum), put(590, 124, red, { scale: 0.9 }), put(740, 122, arms),
    put(850, 124, cream, { scale: 0.85 }), put(1040, 122, drum, { scale: 0.85 }), put(1150, 124, red), put(1310, 126, cream, { scale: 0.8 }),
  ];
  return `<div class="flames far"></div><div class="flames mid"></div>${particles('ember', 22)}${ground(camp.join(''))}<div class="flames near"></div>`;
}

// ---------- Mộc: đồi, thông, mầm non, lá rơi và bướm ----------

function forest() {
  const pine = (a, b) => `<path fill="#9a6236" d="M-5-32H5V0H-5z"/><path fill="${a}" d="M0-104l22 34H10l20 28H14l24 26h-76l24-26h-16l20-28h-12z"/><path fill="${b}" d="M0-104l22 34H10l20 28H14l24 26H0z"/>`;
  const tree = (a, b) => `<path fill="#9a6236" d="M-5 0l2-40h6l2 40z"/><g class="sway"><g fill="${a}"><circle cy="-62" r="28"/><circle cx="-20" cy="-46" r="19"/></g><g fill="${b}"><circle cx="20" cy="-46" r="20"/><circle cx="8" cy="-70" r="14"/></g></g>`;
  const sprout = '<path fill="none" stroke="#3f9a35" stroke-width="4" stroke-linecap="round" d="M0 0q-2-14 0-26"/><path fill="#57b53a" d="M0-24q-20 2-22-16 20-2 22 16z"/><path fill="#3f9a35" d="M0-24q18 0 20-18-20 0-20 18z"/>';
  const flower = (c) => `<path stroke="#3f9a35" stroke-width="3" stroke-linecap="round" d="M0 0v-18"/><g fill="${c}"><circle cy="-29" r="5"/><circle cx="6" cy="-24" r="5"/><circle cx="4" cy="-17" r="5"/><circle cx="-4" cy="-17" r="5"/><circle cx="-6" cy="-24" r="5"/></g><circle cy="-22" r="4" fill="#ffd45c"/>`;
  const butterfly = (c) => `<svg viewBox="0 0 40 32"><g class="flap"><path fill="${c}" d="M19 16Q4-4 2 9t17 9zM19 16Q4 18 8 27t11-9zM21 16Q36-4 38 9t-17 9zM21 16q15 2 11 11t-11-9z"/></g><path stroke="#5a4030" stroke-width="2.5" stroke-linecap="round" d="M20 11v13"/></svg>`;
  const cloud = '<svg viewBox="0 0 120 46"><path fill="#fff" d="M26 44a17 17 0 0 1 0-34 26 26 0 0 1 47-3 20 20 0 0 1 24 12 13 13 0 0 1-2 25z"/></svg>';
  const [dark, light] = [pine('#3fa564', '#2f9157'), pine('#57b877', '#45a668')];
  const wood = [
    put(70, 108, dark), put(140, 112, light, { scale: 0.75 }), put(330, 104, tree('#8fd14f', '#76c043'), { scale: 0.9 }), put(530, 102, light, { scale: 0.7 }),
    put(585, 104, dark, { scale: 0.95 }), put(850, 104, tree('#a4da5a', '#86c945')), put(940, 106, light, { scale: 0.75 }), put(1160, 106, dark),
    put(1220, 108, light, { scale: 0.7 }), put(1350, 106, tree('#8fd14f', '#76c043')),
  ];
  const meadow = [
    put(230, 118, sprout, { move: 'sprout' }), put(268, 122, sprout, { move: 'sprout', scale: 0.7 }), put(440, 118, flower('#ff8fb1')), put(470, 122, flower('#fff'), { scale: 0.8 }),
    put(680, 118, sprout, { move: 'sprout', scale: 1.2 }), put(725, 122, sprout, { move: 'sprout', scale: 0.8 }), put(770, 120, flower('#ffb04a')),
    put(1030, 118, sprout, { move: 'sprout' }), put(1080, 122, flower('#ff8fb1'), { scale: 0.9 }), put(1280, 120, sprout, { move: 'sprout' }),
  ];
  return `<div class="sun"></div><div class="cloud" style="top:14%;width:120px;--time:90s;--delay:-40s">${cloud}</div><div class="cloud" style="top:6px;width:80px;--time:70s;--delay:-12s">${cloud}</div>
    ${ground(`<path fill="#c9eca0" d="M0 78q200-56 430-16t430-20 580 22v66H0z"/>${wood.join('')}<path fill="#a9e06e" d="M0 108q240-26 500-8t480-4 460 6v28H0z"/>${meadow.join('')}`)}
    ${particles('leaf', 14)}
    <div class="flit" style="left:40%;bottom:74px;width:30px">${butterfly('#ff9d3d')}</div><div class="flit" style="left:66%;bottom:88px;width:24px;--delay:-4s">${butterfly('#6cb8f0')}</div>`;
}

// ---------- Áp dụng và chuyển ----------

/** Cảnh là hằng trong tệp này, không lẫn dữ liệu bài, nên gán thẳng vào innerHTML được. */
function draw(node) {
  node.innerHTML = node.dataset.scene === 'ambient' ? particles(current().particle, 10) : current().scene();
}

/** Cảnh ở đầu trang. 'ambient' là vài hạt bay nhẹ phía sau lịch. */
export function scene(kind = 'scene') {
  const node = el('div', { class: kind, 'data-scene': kind, 'aria-hidden': 'true' });
  draw(node);
  return node;
}

const picker = document.querySelector('#theme');

function apply(id) {
  document.documentElement.dataset.theme = Object.hasOwn(THEMES, id ?? '') ? id : 'hoa';
  document.querySelector('link[rel="icon"]').href = current().logo;
  for (const img of document.querySelectorAll('[data-logo]')) img.src = current().logo;
  for (const node of document.querySelectorAll('[data-scene]')) draw(node);
  for (const input of picker.querySelectorAll('input')) input.checked = THEMES[input.value] === current();
}

function choose(id, from) {
  localStorage.setItem('theme', id);
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply(id);
  // Giao diện mới loang ra từ nút vừa bấm.
  const r = from.getBoundingClientRect();
  document.documentElement.style.setProperty('--from', `${r.left + r.width / 2}px ${r.top + r.height / 2}px`);
  document.startViewTransition(() => apply(id));
}

picker.append(...Object.entries(THEMES).map(([id, { name, hint }]) => {
  const label = el('label', { title: `${name}: ${hint}` },
    el('input', { type: 'radio', name: 'theme', value: id, 'aria-label': `${name}: ${hint}`, onchange: () => choose(id, label) }),
    el('span', { class: 'theme-name' }, name));
  label.lastChild.insertAdjacentHTML('beforebegin', `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg>`);
  return label;
}));
apply(document.documentElement.dataset.theme);
// Cửa sổ slide và các thẻ khác đổi theo.
addEventListener('storage', (e) => e.key === 'theme' && apply(e.newValue));
