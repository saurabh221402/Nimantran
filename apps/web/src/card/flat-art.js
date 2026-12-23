// Flat pictures drawn as SVG and coloured by the CSS variables from lib/color.ts.
// They return trusted markup: only colours and option ids from the card go in, never typed text.

const R = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const arch = (x, y, w, h, f) =>
  `<path d="M${x - w / 2} ${y}V${y - h * 0.6}Q${x - w / 2} ${y - h * 0.86} ${x} ${y - h}Q${x + w / 2} ${y - h * 0.86} ${x + w / 2} ${y - h * 0.6}V${y}Z" fill="${f}"/>`;
const dome = (x, y, w, f, l) =>
  `<path d="M${x - w / 2} ${y}C${x - w * 0.62} ${y - w * 0.5} ${x - w * 0.12} ${y - w * 0.62} ${x} ${y - w * 0.95}C${x + w * 0.12} ${y - w * 0.62} ${x + w * 0.62} ${y - w * 0.5} ${x + w / 2} ${y}Z" fill="${f}"/><path d="M${x + w * 0.1} ${y}C${x + w * 0.3} ${y - w * 0.4} ${x + w * 0.1} ${y - w * 0.6} ${x} ${y - w * 0.95}C${x + w * 0.12} ${y - w * 0.62} ${x + w * 0.62} ${y - w * 0.5} ${x + w / 2} ${y}Z" fill="#000" opacity=".12"/><path d="M${x} ${y - w * 0.9}v${-w * 0.2}" stroke="${l}" stroke-width="4"/><circle cx="${x}" cy="${y - w * 1.1}" r="5" fill="${l}"/>`;
const tower = (x, y, w, h, f, l) =>
  `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${f}"/><rect x="${x + w * 0.2}" y="${y - h}" width="${w * 0.3}" height="${h}" fill="#000" opacity=".1"/>${arch(x, y - h * 0.35, w * 0.4, h * 0.4, 'var(--sky)')}<rect x="${x - w * 0.6}" y="${y - h - 8}" width="${w * 1.2}" height="12" rx="3" fill="${l}"/>${dome(x, y - h - 8, w * 0.96, f, l)}`;
const flower = (x, y, r, n, a, b) =>
  `<g transform="translate(${x} ${y})">${R(n, (i) => `<path d="M0 0q${-r * 0.36} ${-r * 0.55} 0 ${-r}q${r * 0.36} ${r * 0.45} 0 ${r}" fill="${a}" transform="rotate(${(i * 360) / n})"/>`)}<circle r="${r * 0.22}" fill="${b}"/></g>`;
const diya = (x, y, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><circle cy="-14" r="30" fill="var(--gold)" opacity=".18"/><path class="flame" d="M0-34q14 19 0 27q-14-8 0-27" fill="#fff3c4"/><path d="M-19-4h38q-4 19-19 19t-19-19" fill="var(--gold)"/><path d="M4-4h15q-4 19-19 19q9-6 4-19" fill="#000" opacity=".15"/></g>`;
const sun = (y, r) =>
  `<circle cx="260" cy="${y}" r="${r * 1.36}" fill="var(--far)" opacity=".7"/><circle cx="260" cy="${y}" r="${r}" fill="var(--orb)"/>`;
const stars = () =>
  `<g class="stars">${R(46, (i) => `<circle cx="${(i * 97) % 520}" cy="${(i * 61) % 430}" r="${1 + (i % 3) * 0.7}" fill="#fff" style="animation-delay:${-i * 0.37}s"/>`)}</g>`;
const ground = (f, g = '') => `<path d="M-40 806Q260 772 560 806V920H-40Z" fill="${f}"/>${g}`;
const palm = (x, y, h, k) =>
  `<path d="M${x} ${y}Q${x + 18 * k} ${y - h * 0.55} ${x + 42 * k} ${y - h}" stroke="var(--deep)" stroke-width="11" fill="none" stroke-linecap="round"/><g class="sway" style="transform-origin:${x + 42 * k}px ${y - h}px">${[-165, -140, -100, -65, -28, 0, 22].map((a) => `<path d="M0 0q46-30 104 14q-54-10-104-14" fill="var(--leaf)" transform="translate(${x + 42 * k} ${y - h}) rotate(${a})"/>`).join('')}</g>`;
const banana = (x, y, k) =>
  `<g transform="translate(${x} ${y}) scale(${k} 1)"><path d="M0 0Q4-90-4-190" stroke="var(--leaf)" stroke-width="17" fill="none"/><g class="sway">${[
    [-62, 150],
    [-28, 175],
    [8, 185],
    [40, 160],
    [72, 120],
  ]
    .map(
      ([a, l]) =>
        `<g transform="translate(-4 -180) rotate(${a})"><path d="M0 0Q-34 ${-l * 0.5} 0 ${-l}Q34 ${-l * 0.5} 0 0" fill="var(--leaf)"/><path d="M0 0V${-l}" stroke="#fff" opacity=".35" stroke-width="2"/></g>`,
    )
    .join('')}</g></g>`;
const cypress = (x, y, h) =>
  `<path d="M${x} ${y - h}q${h * 0.2} ${h * 0.6} 0 ${h}q${-h * 0.2} ${-h * 0.4} 0 ${-h}" fill="var(--leaf)"/>`;
const mandap = (y) =>
  `<path d="M96 ${y}V${y - 265}M424 ${y}V${y - 265}" stroke="var(--cream)" stroke-width="15"/><path d="M80 ${y - 262}Q260 ${y - 390} 440 ${y - 262}Q260 ${y - 318} 80 ${y - 262}" fill="var(--cream)"/><g class="sway2"><path d="M88 ${y - 262}Q150 ${y - 190} 104 ${y - 60}Q80 ${y - 140} 88 ${y - 262}" fill="var(--main2)"/><path d="M432 ${y - 262}Q370 ${y - 190} 416 ${y - 60}Q440 ${y - 140} 432 ${y - 262}" fill="var(--main2)"/></g>${R(
    17,
    (i) => {
      const t = i / 16,
        X = 88 + 344 * t;
      return `<circle cx="${X}" cy="${y - 262 + 34 * 4 * t * (1 - t) * 0.6}" r="10" fill="${i % 2 ? 'var(--gold)' : 'var(--main2)'}"/>`;
    },
  )}${[96, 424].map((x) => R(11, (i) => `<circle cx="${x + (i % 2 ? 5 : -5)}" cy="${y - 30 - i * 22}" r="9" fill="${i % 3 ? 'var(--gold)' : 'var(--leaf)'}"/>`)).join('')}`;
// Each scene is [sky, far, near, ground]; layers move by different amounts to give depth.
const scenes = {
  palace: () => [
    sun(560, 150),
    tower(48, 770, 78, 210, 'var(--far)', 'var(--cream)') +
      tower(472, 770, 78, 210, 'var(--far)', 'var(--cream)') +
      `<rect x="10" y="680" width="500" height="200" fill="var(--far)"/>`,
    tower(135, 770, 88, 160, 'var(--cream)', 'var(--gold)') +
      tower(385, 770, 88, 160, 'var(--cream)', 'var(--gold)') +
      `<rect x="84" y="668" width="352" height="200" fill="var(--cream)"/><rect x="84" y="668" width="352" height="14" fill="var(--gold)"/><rect x="188" y="612" width="144" height="60" fill="var(--cream)"/><rect x="178" y="604" width="164" height="12" rx="3" fill="var(--gold)"/>${dome(260, 604, 146, 'var(--cream)', 'var(--gold)')}${[118, 164, 356, 402].map((x) => arch(x, 785, 32, 74, 'var(--main)')).join('')}${arch(260, 840, 130, 160, 'var(--deep)')}${[222, 260, 298].map((x) => arch(x, 656, 20, 32, 'var(--main)')).join('')}`,
    ground('var(--deep)', [28, 86, 434, 492].map((x, i) => diya(x, 834 + (i % 2) * 8)).join('')),
  ],
  temple: () => [
    sun(540, 160),
    [70, 450]
      .map(
        (x) =>
          `<g opacity=".9">${R(5, (i) => `<path d="M${x - 62 + i * 9} ${780 - i * 38}h${124 - i * 18}l-6-34h${-112 + i * 18}z" fill="var(--far)"/>`)}</g>`,
      )
      .join(''),
    `${R(7, (i) => {
      const w = 300 - i * 33,
        y = 770 - i * 45;
      return `<path d="M${260 - w / 2} ${y}h${w}l-10-40h${-(w - 20)}z" fill="${i % 2 ? 'var(--cream)' : 'var(--far)'}"/><path d="M${260 + w * 0.22} ${y}h${w * 0.28}l-10-40h${-w * 0.22}z" fill="#000" opacity=".1"/>${R(
        7 - i > 2 ? 7 - i : 3,
        (k) => {
          const n = 7 - i > 2 ? 7 - i : 3,
            X = 260 + (k - (n - 1) / 2) * ((w * 0.72) / n);
          return arch(X, y - 3, (w * 0.42) / n, 30, i % 2 ? 'var(--main)' : 'var(--deep)');
        },
      )}`;
    })}<path d="M214 455Q214 412 260 408Q306 412 306 455Z" fill="var(--cream)"/><path d="M196 455h128v10H196z" fill="var(--gold)"/>${[232, 260, 288].map((x) => `<path d="M${x} 412v-18" stroke="var(--cream)" stroke-width="4"/><circle cx="${x}" cy="392" r="6" fill="var(--cream)"/>`).join('')}<rect x="96" y="768" width="328" height="60" fill="var(--cream)"/>`,
    banana(34, 850, 1) +
      banana(486, 850, -1) +
      ground(
        'var(--deep)',
        `<g transform="translate(260 862) scale(1 .3)" fill="none" stroke="var(--cream)" stroke-width="4" opacity=".85">${R(12, (i) => `<path d="M0-30q34-46 0-104q-34 58 0 104" transform="rotate(${i * 30})"/>`)}<circle r="146"/><circle r="26"/></g>`,
      ) +
      [70, 450].map((x) => diya(x, 838)).join(''),
  ],
  mughal: () => [
    sun(500, 140) + `<path d="M286 400a52 52 0 1 0 30 80a42 42 0 1 1-30-80" fill="var(--cream)"/>`,
    [92, 428]
      .map(
        (x) =>
          `<rect x="${x - 14}" y="480" width="28" height="330" fill="var(--far)"/><rect x="${x - 20}" y="560" width="40" height="9" fill="var(--gold)"/><rect x="${x - 20}" y="670" width="40" height="9" fill="var(--gold)"/>${dome(x, 480, 40, 'var(--far)', 'var(--gold)')}`,
      )
      .join('') + `<rect y="720" x="-10" width="540" height="120" fill="var(--far)"/>`,
    `${dome(260, 600, 190, 'var(--cream)', 'var(--gold)')}${dome(150, 664, 70, 'var(--cream)', 'var(--gold)')}${dome(370, 664, 70, 'var(--cream)', 'var(--gold)')}<rect x="112" y="660" width="296" height="170" fill="var(--cream)"/><rect x="182" y="600" width="156" height="230" fill="var(--cream)"/><rect x="190" y="608" width="140" height="222" fill="none" stroke="var(--gold)" stroke-width="5"/>${arch(260, 830, 116, 186, 'var(--deep)')}${[140, 380].map((x) => arch(x, 735, 36, 58, 'var(--main)') + arch(x, 820, 36, 62, 'var(--main)')).join('')}${[40, 72, 448, 480].map((x, i) => cypress(x, 830, i % 3 ? 150 : 190)).join('')}`,
    ground(
      'var(--deep)',
      `<path d="M206 920L238 800H282L314 920Z" fill="var(--far)"/><path d="M246 806h28M238 838h44M228 872h64" stroke="var(--cream)" stroke-width="3" opacity=".7"/>`,
    ) + [60, 140, 380, 460].map((x) => diya(x, 842, 0.8)).join(''),
  ],
  beach: () => [
    sun(560, 140),
    `<rect x="-40" y="600" width="600" height="230" fill="var(--sea)"/>${R(7, (i) => `<path class="wave" style="animation-delay:${-i * 0.8}s" d="M${-60 + (i % 2) * 40} ${622 + i * 24}q30-10 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0" fill="none" stroke="#fff" stroke-width="3" opacity="${0.2 + i * 0.07}"/>`)}<path d="M230 604h60l-14 0z" fill="var(--orb)"/><g class="boat"><path d="M392 628h64l-13 18h-40z" fill="var(--deep)"/><path d="M424 626v-60q34 30 32 56z" fill="var(--cream)"/></g>`,
    mandap(842),
    palm(-6, 880, 430, 1) +
      palm(526, 880, 370, -1) +
      `<path d="M-40 816Q130 786 260 812T560 806V920H-40Z" fill="var(--sand)"/>` +
      [96, 424].map((x) => diya(x, 858, 0.8)).join(''),
  ],
  mandala: () => [
    `<g class="spin" style="transform-origin:260px 610px">${flower(260, 610, 330, 24, 'var(--far)', 'var(--main)')}</g><g class="spin rev" style="transform-origin:260px 610px">${flower(260, 610, 250, 16, 'var(--gold)', 'var(--main)')}${R(16, (i) => `<circle cx="260" cy="372" r="8" fill="var(--cream)" transform="rotate(${i * 22.5} 260 610)"/>`)}</g>`,
    `<g class="spin" style="transform-origin:260px 610px">${flower(260, 610, 186, 12, 'var(--deep)', 'var(--gold)')}${flower(260, 610, 132, 12, 'var(--cream)', 'var(--gold)')}</g>`,
    '',
    ground(
      'var(--deep)',
      R(
        9,
        (i) =>
          `<path d="M${20 + i * 60} 838l22 22l-22 22l-22-22z" fill="${i % 2 ? 'var(--gold)' : 'var(--far)'}"/><path d="M${20 + i * 60} 849l11 11l-11 11l-11-11z" fill="var(--cream)"/>`,
      ),
    ),
  ],
  hills: () => [
    sun(520, 130),
    `<path d="M-40 760L70 520L140 610L250 450L350 600L430 510L560 720V860H-40Z" fill="var(--far)"/><path d="M250 450l-46 67l30-10l18 18l20-20l22 12zM70 520l-30 65l28-14l18 14l12-28zM430 510l-34 42l30-4l20 14l12-18z" fill="#fff" opacity=".9"/>`,
    `<path d="M-40 750Q90 650 230 736T560 700V880H-40Z" fill="var(--leaf)"/>${[20, 66, 112, 408, 454, 500].map((x, i) => R(4, (k) => `<path d="M${x} ${650 + k * 32 - (i % 2) * 24}l${22 + k * 7} 46h${-44 - k * 14}z" fill="var(--deep)"/>`)).join('')}${mandap(848)}`,
    ground('var(--deep)', [40, 150, 370, 480].map((x) => diya(x, 846, 0.8)).join('')),
  ],
};
const gar = (x1, y1, x2, y2, sag, n, c) =>
  R(n + 1, (i) => {
    const t = i / n;
    return `<g transform="translate(${x1 + (x2 - x1) * t} ${y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)})"><circle r="11" fill="${c(i)}"/><circle r="6" fill="#fff" opacity=".35"/><circle r="3" fill="var(--deep)" opacity=".5"/></g>`;
  });
const strand = (x, n) =>
  `<g class="swing" style="transform-origin:${x}px 0">${R(n, (i) => `<circle cx="${x}" cy="${10 + i * 19}" r="10" fill="${i % 4 === 3 ? 'var(--cream)' : 'var(--gold)'}"/>`)}<path d="M${x} ${n * 19}q-15 18 0 38q15-20 0-38" fill="var(--leaf)"/></g>`;
const tops = {
  none: () => '',
  marigold: () =>
    gar(-10, 2, 175, 2, 44, 11, () => 'var(--gold)') +
    gar(175, 2, 345, 2, 36, 10, () => 'var(--gold)') +
    gar(345, 2, 530, 2, 44, 11, () => 'var(--gold)') +
    strand(18, 11) +
    strand(502, 11) +
    strand(46, 6) +
    strand(474, 6),
  mango: () =>
    `<path d="M-5 8H525" stroke="var(--gold)" stroke-width="9"/>` +
    R(
      18,
      (i) =>
        `<g class="swing" style="transform-origin:${i * 31}px 8px;animation-delay:${-i * 0.3}s"><path d="M${i * 31} 10q-17 28 0 ${i % 2 ? 66 : 54}q17-30 0-${i % 2 ? 66 : 54}" fill="var(--leaf)"/><path d="M${i * 31} 12v40" stroke="#fff" opacity=".4" stroke-width="1.5"/></g>${i % 3 === 1 ? `<circle cx="${i * 31 + 15}" cy="14" r="10" fill="var(--gold)"/>` : ''}`,
    ),
  lanterns: () =>
    [
      [36, 120],
      [104, 56],
      [176, 26],
      [344, 26],
      [416, 56],
      [484, 120],
    ]
      .map(
        ([x, l], i) =>
          `<g class="swing" style="transform-origin:${x}px 0;animation-delay:${-i * 0.7}s"><path d="M${x} 0V${l}" stroke="var(--gold)" stroke-width="2.5"/><circle cx="${x}" cy="${l + 24}" r="34" fill="var(--gold)" opacity=".16"/><path d="M${x - 9} ${l}h18l8 14v22l-9 13h-16l-9-13v-22z" fill="var(--gold)"/><path d="M${x} ${l + 11}q11 15 0 27q-11-12 0-27" fill="#fff6cf"/></g>`,
      )
      .join(''),
  bulbs: () =>
    [
      [-10, 250, 58],
      [250, 530, 58],
      [-10, 140, 24],
      [140, 390, 30],
      [390, 530, 24],
    ]
      .map(
        ([a, b, s], k) =>
          `<path d="M${a} 0Q${(a + b) / 2} ${s * 2} ${b} 0" fill="none" stroke="var(--deep)" stroke-width="2"/>` +
          R(9, (i) => {
            const t = (i + 0.5) / 9;
            return `<circle class="bulb" style="animation-delay:${-(i + k) * 0.4}s" cx="${a + (b - a) * t}" cy="${s * 4 * t * (1 - t) + 5}" r="5.5" fill="#fff0b3"/>`;
          }),
      )
      .join(''),
};
// The couple. Box is 260 x 300, feet at y=290.
const couple = (o) => {
  const g = o.groom,
    b = o.bride,
    hair = '#22130f',
    ga = 'var(--gold)';
  const face = (x, y, k) =>
    `<path d="M${x - 9 * k} ${y}q3.5 3.5 7 0M${x + 2 * k} ${y}q3.5 3.5 7 0" fill="none" stroke="#2a1410" stroke-width="1.7" stroke-linecap="round"/><path d="M${x - 4} ${y + 11}q4 4 8 0" fill="none" stroke="#9c2f33" stroke-width="2" stroke-linecap="round"/>`;
  const mala = (x, y, w, h) =>
    R(15, (i) => {
      const a = Math.PI * (i / 14);
      return `<circle cx="${x - Math.cos(a) * w}" cy="${y + Math.sin(a) * h}" r="4.6" fill="${i % 3 === 1 ? '#fff' : ga}"/>`;
    });
  const low =
    g.outfit === 'veshti'
      ? `<path d="M58 196h48l5 84q-29 7-58 0z" fill="#fffaf0"/><path d="M80 200l-3 82M92 200l6 80" stroke="#000" opacity=".12" stroke-width="2"/><path d="M53 274q29 7 58 0v6q-29 7-58 0z" fill="${ga}"/>`
      : `<path d="M64 220h15v64h-15zM85 220h15v64h-15z" fill="${g.outfit === 'suit' ? g.outfitColor : '#fff4df'}"/>`;
  const shoes = `<path d="M60 290q-1-9 10-9h10v9zM84 290v-9h10q11 0 10 9z" fill="${g.outfit === 'suit' ? '#1b1214' : ga}"/>`;
  const top =
    g.outfit === 'sherwani'
      ? `<path d="M54 126Q82 108 110 126L116 236Q82 245 48 236Z" fill="${g.outfitColor}"/><path d="M82 116V240" stroke="${ga}" stroke-width="3"/>${R(6, (i) => `<circle cx="88" cy="${130 + i * 14}" r="2" fill="${ga}"/>`)}<path d="M49 228Q82 237 115 228V236Q82 245 48 236Z" fill="${ga}"/><path d="M100 122L116 236L98 240Z" fill="#000" opacity=".12"/><path d="M58 122Q52 170 60 226l13 1Q62 170 74 116Z" fill="${b.outfitColor}"/><path d="M60 219l13 1v8l-13-1z" fill="${ga}"/>`
      : g.outfit === 'suit'
        ? `<path d="M54 126Q82 108 110 126L112 214Q82 220 52 214Z" fill="${g.outfitColor}"/><path d="M74 114L82 160L90 114Z" fill="#fff"/><path d="M82 122l5 7l-5 28l-5-28z" fill="${b.outfitColor}"/><path d="M74 114L60 134L82 172L104 134L90 114L82 160Z" fill="#000" opacity=".25"/>${flower(98, 142, 8, 6, ga, '#fff')}`
        : `<path d="M54 126Q82 108 110 126L108 200H56Z" fill="${g.outfitColor}"/><path d="M58 120Q54 160 62 204h12Q64 160 74 114Z" fill="#fffaf0"/><path d="M70 118Q62 160 70 204" stroke="${ga}" stroke-width="4" fill="none"/>`;
  const gh = {
    turban: `<path d="M61 78Q52 44 83 40Q114 44 103 78Q82 62 61 78Z" fill="${g.headwearColor}"/><path d="M62 70Q84 44 104 62M66 56Q88 38 104 54M61 77Q74 56 98 45" fill="none" stroke="#000" opacity=".16" stroke-width="3"/><path d="M60 74q-14 20-9 46l11-3q-5-22 6-40z" fill="${g.headwearColor}"/><circle cx="83" cy="58" r="6" fill="${ga}"/><circle cx="83" cy="58" r="2.6" fill="#fff"/><path d="M83 52q-7-19 7-29q7 14-7 29" fill="#fff"/>`,
    topor: `<path d="M63 84Q61 66 82 64Q103 66 101 84Q99 74 95 70H69Q65 74 63 84Z" fill="${hair}"/><path d="M63 72Q82 62 101 72L82 12Z" fill="#fffdf6"/><path d="M63 72Q82 62 101 72l-3-9Q82 54 66 63Z" fill="${ga}"/><path d="M70 48q12-6 24 0M74 34q8-4 16 0" stroke="${ga}" stroke-width="3" fill="none"/><circle cx="82" cy="12" r="5" fill="${ga}"/>`,
    cap: `<path d="M63 84Q61 66 82 64Q103 66 101 84Q99 74 95 70H69Q65 74 63 84Z" fill="${hair}"/><path d="M63 73Q62 50 82 49Q102 50 101 73Q82 64 63 73Z" fill="#fffaf0"/><path d="M63 73Q82 64 101 73" stroke="${ga}" stroke-width="3" fill="none"/>`,
    none: `<path d="M62 82Q58 54 82 54Q106 54 102 82Q100 68 92 67Q76 70 66 68Q63 74 62 82Z" fill="${hair}"/>`,
  }[g.headwear];
  const G = `<ellipse cx="82" cy="291" rx="42" ry="6" fill="#000" opacity=".18"/>${low}${shoes}<path d="M58 130Q46 164 55 200" stroke="${g.outfit === 'veshti' ? g.skin : g.outfitColor}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="56" cy="205" r="7.5" fill="${g.skin}"/><path d="M74 96h16v22q-8 7-16 0z" fill="${g.skin}"/>${top}<ellipse cx="82" cy="84" rx="18" ry="22" fill="${g.skin}"/>${g.beard ? `<path d="M64 86Q64 110 82 110Q100 110 100 86Q97 96 90 95Q82 91 74 95Q67 96 64 86Z" fill="${hair}"/><path d="M77 100q5 4 10 0" stroke="#d98a80" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M73 83q3.500 3.500 7 0M84 83q3.500 3.500 7 0" fill="none" stroke="#2a1410" stroke-width="1.700" stroke-linecap="round"/>` : face(82, 84, 1)}${gh}${mala(82, 118, 17, 62)}`;
  const sk =
    b.outfit === 'saree'
      ? `<path d="M152 164Q172 156 192 164Q204 220 208 286Q172 297 136 286Q140 220 152 164Z" fill="${b.outfitColor}"/><path d="M137 272Q172 283 207 272L208 286Q172 297 136 286Z" fill="${ga}"/>${R(5, (i) => `<path d="M${164 + i * 4} 172L${156 + i * 8} 280" stroke="#000" opacity=".13" stroke-width="2"/>`)}`
      : b.outfit === 'gown'
        ? `<path d="M154 160Q172 154 190 160Q210 230 236 288Q172 299 112 288Q136 230 154 160Z" fill="#fffaf3"/><path d="M190 160Q210 230 236 288L204 293Q196 220 180 158Z" fill="#000" opacity=".07"/>${R(7, (i) => `<path d="M${124 + i * 16} 284q8-12 16 0" stroke="${ga}" stroke-width="2.500" fill="none"/>`)}`
        : `<path d="M153 160Q172 153 191 160Q216 222 232 284Q172 299 114 284Q130 222 153 160Z" fill="${b.outfitColor}"/><path d="M191 160Q216 222 232 284L204 290Q198 220 181 157Z" fill="#000" opacity=".12"/><path d="M118 268Q172 283 228 268L232 284Q172 299 114 284Z" fill="${ga}"/><path d="M126 246Q172 260 220 246" stroke="${ga}" stroke-width="4" fill="none"/>${[
            [136, 232],
            [160, 237],
            [184, 237],
            [208, 232],
            [150, 208],
            [172, 211],
            [194, 208],
            [172, 184],
          ]
            .map(([x, y]) => flower(x, y, 8, 6, ga, '#fff'))
            .join('')}`;
  const veil = b.outfit === 'gown' ? '#ffffffcc' : b.accentColor;
  const back = b.veil
    ? `<path d="M150 98Q146 60 172 57Q199 60 195 98Q212 160 214 244Q202 254 190 246L184 130H158L152 150Q146 130 150 98Z" fill="${veil}"/><path d="M214 244Q202 254 190 246v-7q12 7 24-2z" fill="${ga}"/>`
    : `<path d="M151 92Q148 62 172 61Q197 62 193 92Q198 130 186 140H158Q147 130 151 92Z" fill="${hair}"/>`;
  const front = b.veil
    ? `<path d="M151 100Q146 58 172 56Q199 58 193 100Q194 74 172 68Q151 74 151 100Z" fill="${veil}"/><path d="M151 100Q151 74 172 68Q194 74 193 100" stroke="${ga}" stroke-width="2.600" fill="none"/>`
    : R(
        7,
        (i) =>
          `<circle cx="${153 + i * 6.4}" cy="${68 - Math.sin((i / 6) * Math.PI) * 8}" r="4" fill="#fff"/>`,
      );
  const pallu =
    b.outfit === 'saree'
      ? `<path d="M184 120Q176 142 152 162L160 172Q186 152 196 126Z" fill="${b.outfitColor}"/><path d="M184 120Q176 142 152 162" stroke="${ga}" stroke-width="3" fill="none"/>`
      : b.outfit === 'lehenga'
        ? `<path d="M190 122Q206 172 200 226l12 2Q216 164 196 120Z" fill="${b.accentColor}"/>`
        : '';
  const B = `<ellipse cx="172" cy="292" rx="60" ry="7" fill="#000" opacity=".18"/>${back}<path d="M164 100h16v20h-16z" fill="${b.skin}"/>${sk}<path d="M154 126Q172 114 190 126L190 166Q172 172 154 166Z" fill="${b.outfit === 'gown' ? '#fffaf3' : b.accentColor}"/><path d="M190 130Q204 156 186 180" stroke="${b.skin}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M190 130q5 8 5 15" stroke="${b.outfit === 'gown' ? '#fffaf3' : b.accentColor}" stroke-width="14" fill="none" stroke-linecap="round"/>${pallu}<ellipse cx="172" cy="90" rx="16.500" ry="20.500" fill="${b.skin}"/><path d="M155 88Q156 68 172 68Q188 68 189 88Q184 76 172 73Q160 76 155 88Z" fill="${hair}"/>${face(172, 91, 0.95)}<circle cx="172" cy="82" r="2.400" fill="#b3122f"/>${b.outfit === 'gown' ? '' : `<path d="M172 68v8" stroke="${ga}" stroke-width="2"/><circle cx="172" cy="77" r="2.600" fill="${ga}"/><circle cx="168" cy="98" r="2.400" fill="none" stroke="${ga}" stroke-width="1.300"/>`}<path d="M156 98v8M188 98v8" stroke="${ga}" stroke-width="4" stroke-linecap="round"/><path d="M163 116q9 9 18 0" stroke="${ga}" stroke-width="4" fill="none"/>${front}${mala(172, 120, 15, 52)}`;
  const arms = `<path d="M106 130Q122 150 126 172" stroke="${g.outfit === 'veshti' ? g.skin : g.outfitColor}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M154 130Q144 152 133 172" stroke="${b.skin}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M154 130q-3 9-6 14" stroke="${b.outfit === 'gown' ? '#fffaf3' : b.accentColor}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M136 160l8 5M133 165l8 5" stroke="#d1203d" stroke-width="3"/><circle cx="127" cy="177" r="7.500" fill="${g.skin}"/><circle cx="133" cy="176" r="6.500" fill="${b.skin}"/>`;
  return `<g class="gm">${G}</g><g class="bd">${B}</g>${arms}`;
};
const doorPanel = `<rect width="260" height="900" fill="var(--deep)"/><rect x="16" y="16" width="228" height="868" fill="var(--main)"/><rect x="28" y="28" width="204" height="844" fill="none" stroke="var(--gold)" stroke-width="3"/>${[265, 560, 855].map((y, k) => arch(130, y, 168, k === 1 ? 262 : 210, 'var(--deep)') + arch(130, y - 10, 142, k === 1 ? 236 : 184, 'var(--far)') + flower(130, y - 84, k === 1 ? 58 : 48, 12, 'var(--gold)', 'var(--cream)') + (k === 1 ? flower(130, y - 84, 32, 8, 'var(--cream)', 'var(--gold)') : '')).join('')}${R(15, (i) => `<circle cx="249" cy="${32 + i * 60}" r="5.500" fill="var(--gold)"/>`)}`;
const paisley = (x, y, k) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 30Q-26 20-18-8Q-8-32 14-30Q4-20 12-6Q22 20 0 30Z" fill="none" stroke="var(--gold)" stroke-width="4"/><circle cx="-2" cy="6" r="6" fill="var(--gold)"/></g>`;
const envelope = `<rect width="520" height="900" fill="var(--main)"/>${R(40, (i) => paisley(40 + (i % 5) * 110, 50 + Math.floor(i / 5) * 118, 0.8)).replace(/<g /g, '<g opacity=".28" ')}`;
const icons = {
  haldi: `<path d="M14 72h64q-4 26-32 26T14 72" fill="var(--main2)"/><ellipse cx="46" cy="72" rx="32" ry="9" fill="var(--gold)"/><path d="M58 66L74 34" stroke="var(--leaf)" stroke-width="6" stroke-linecap="round"/><circle cx="34" cy="52" r="8" fill="var(--gold)"/>`,
  mehndi: `<path d="M32 98V64L24 48q0-6 6-4l7 11V30q4-6 8 0v18V26q4-6 8 0v24V32q4-5 7 1v32l-6 33z" fill="#d99a6c"/>${flower(47, 72, 12, 8, 'var(--main2)', 'var(--gold)')}`,
  sangeet: `<g class="swing" style="transform-origin:46px 66px"><ellipse cx="46" cy="66" rx="32" ry="21" fill="var(--main2)"/><ellipse cx="17" cy="66" rx="8" ry="20" fill="var(--cream)" stroke="var(--deep)" stroke-width="3"/><ellipse cx="75" cy="66" rx="8" ry="20" fill="var(--cream)" stroke="var(--deep)" stroke-width="3"/><path d="M24 50L68 84M24 82L68 48" stroke="var(--gold)" stroke-width="3"/></g>`,
  wedding: `<path d="M20 92h52l-7-14H27z" fill="var(--deep)"/><g class="flame"><path d="M46 26q32 34 0 52q-32-18 0-52" fill="var(--main2)"/><path d="M46 46q18 20 0 32q-18-12 0-32" fill="var(--gold)"/></g>`,
  engagement: `<circle cx="36" cy="72" r="19" fill="none" stroke="var(--gold)" stroke-width="7"/><circle cx="57" cy="72" r="19" fill="none" stroke="var(--deep)" stroke-width="6"/><path d="M26 42l10-10l10 10l-10 11z" fill="var(--main2)"/>`,
  tilak: `<ellipse cx="46" cy="78" rx="34" ry="14" fill="var(--gold)"/><ellipse cx="46" cy="74" rx="26" ry="9" fill="var(--cream)"/><circle cx="36" cy="72" r="6" fill="var(--main2)"/><g class="flame"><path d="M56 48q11 15 0 24q-11-9 0-24" fill="var(--main2)"/></g>`,
  baraat: `<path d="M26 98V72q-9-2-9-13q1-13 20-13l14-14l3-11l7 9q12 7 14 20l-12 5l-6 9v34h-8V76H36v22z" fill="var(--deep)"/><path d="M36 46h19v16H36z" fill="var(--main2)"/><path d="M36 60h19v4H36z" fill="var(--gold)"/>`,
  nikah: `<path d="M56 34a28 28 0 1 0 16 46a23 23 0 1 1-16-46" fill="var(--gold)"/>${flower(63, 57, 13, 5, 'var(--main2)', 'var(--gold)')}`,
  reception: `<path d="M46 20v16M18 60q28-46 56 0z" stroke="var(--deep)" stroke-width="4" fill="var(--main2)"/>${R(5, (i) => `<path d="M${24 + i * 11} 60v${12 + (i % 2) * 10}" stroke="var(--deep)" stroke-width="2"/><circle class="bulb" style="animation-delay:${-i * 0.5}s" cx="${24 + i * 11}" cy="${77 + (i % 2) * 10}" r="6" fill="var(--gold)"/>`)}`,
  puja: `<path d="M26 66h40q0 32-20 32T26 66" fill="var(--gold)"/><path d="M28 64q-10-18 4-26q2 12 10 14q0-18 4-26q5 8 5 26q8-2 10-14q13 8 4 26z" fill="var(--leaf)"/><circle cx="46" cy="54" r="13" fill="var(--main2)"/>`,
};
const icon = (t) =>
  `<svg viewBox="0 0 92 112" aria-hidden="true">${arch(46, 110, 88, 106, 'var(--gold)')}${arch(46, 106, 76, 94, 'var(--pale)')}${icons[t] || icons.puja}</svg>`;
const thumb = (k) =>
  `<svg viewBox="0 330 520 570" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect y="330" width="520" height="570" fill="var(--sky)"/>${scenes[k]().join('')}</svg>`;
export { couple, diya, doorPanel, envelope, flower, icon, scenes, stars, thumb, tops };
