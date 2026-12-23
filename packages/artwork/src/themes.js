const TH = {
  gulmohar: {
    stone: '#e9b79c',
    ink: '#7a3428',
    gold: '#d8a03c',
    leaf: ['#7d9a5a', '#3f6a4a'],
    leaf2: '#a8b86a',
    reach: 215,
    flowers: [
      ['hibiscus', ['#f0694a', '#b8202c'], 62, 2],
      ['rose', ['#f7b59a', '#d9604f'], 58, 2],
      ['marigold', ['#f7b13a', '#d86a14'], 36, 3],
      ['jasmine', ['#fffaf0', '#f0dcb0'], 24, 7],
    ],
    bg(x, W, H) {
      sky(x, W, H * 0.72, ['#f6c9a8', '#fbe0c4', '#fdf0dc', '#fbdcbc']);
      clouds(x, W, 60, 560, 9, '#ffffff', 0.2);
      clouds(x, W, 300, 760, 6, '#f3a58a', 0.12);
      const s = x.createRadialGradient(560, 660, 10, 560, 660, 230);
      s.addColorStop(0, 'rgba(255,246,214,1)');
      s.addColorStop(0.2, 'rgba(255,226,160,.75)');
      s.addColorStop(1, 'rgba(255,214,150,0)');
      x.fillStyle = s;
      x.fillRect(0, 300, W, 700);
      ridge(x, W, 850, 70, '#d99a8c', 1010);
      ridge(x, W, 910, 45, '#b98a7c', 1010);
      haveli(x, W / 2 - 10, 1010, 205, '#ef9f86', '#7a2f2c', '#ffcf7a');
      for (const [a, s] of [
        [90, 130],
        [160, 100],
        [640, 120],
        [710, 150],
      ])
        tree(x, a, 1020, s, '#9aa85a', '#4a6a44');
      garden(x, W, H, 1005, '#a9b46a', '#5f8450', '#f3d6b0');
    },
  },
  kamal: {
    stone: '#f2dcd2',
    ink: '#8a5a5c',
    gold: '#cda256',
    leaf: ['#9db89a', '#5c8a74'],
    leaf2: '#c3cfa8',
    reach: 215,
    flowers: [
      ['peony', ['#fbd9dc', '#e58ea0'], 72, 2],
      ['rose', ['#fff3ea', '#f0b6a8'], 52, 2],
      ['lotus', ['#fde3e6', '#e27f9c'], 58, 1],
      ['jasmine', ['#ffffff', '#e8e2c0'], 23, 7],
    ],
    bg(x, W, H) {
      sky(x, W, H * 0.75, ['#cfe0dc', '#e9ece2', '#fdeee6', '#fbd8d2']);
      clouds(x, W, 60, 700, 11, '#ffffff', 0.22);
      ridge(x, W, 840, 85, '#b5c8c4', 1010);
      ridge(x, W, 900, 50, '#93b0a2', 1010);
      for (let i = 0; i < 13; i++) tree(x, i * 66 + r(-15, 15), 975, r(60, 110), '#a7bf9a', '#638a74');
      chhatriBig(x, W / 2 + 10, 985, '#f6e6da', '#8a5a5c');
      water(x, W, 975, H, '#d3e6e0', '#7faea8');
      reflect(x, W, 975, 190);
      ripples(x, W, 980, H, '#ffffff', '#4a7a78', 190);
      lotuses(x, W, H, 1030, ['#fbd5dc', '#e27f9c'], ['#8fb58c', '#4f8068']);
    },
  },
};
function garden(x, W, H, y, c, d, path) {
  const g = x.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, c);
  g.addColorStop(1, d);
  x.fillStyle = g;
  x.fillRect(0, y, W, H - y);
  const p = new Path2D();
  p.moveTo(W / 2 - 34, y);
  p.lineTo(W / 2 + 34, y);
  p.lineTo(W * 0.86, H);
  p.lineTo(W * 0.14, H);
  const q = x.createLinearGradient(0, y, 0, H);
  q.addColorStop(0, path);
  q.addColorStop(1, mx(path, '#b06a4a', 0.3));
  x.fillStyle = q;
  x.fill(p);
  x.save();
  x.clip(p);
  x.strokeStyle = 'rgba(120,60,40,.28)';
  for (let i = 0; i < 12; i++) {
    const yy = y + (H - y) * (i / 12) ** 1.7;
    x.beginPath();
    x.moveTo(0, yy);
    x.lineTo(W, yy);
    x.stroke();
  }
  for (let i = -6; i < 7; i++) {
    x.beginPath();
    x.moveTo(W / 2 + i * 6, y);
    x.lineTo(W / 2 + i * 62, H);
    x.stroke();
  }
  x.restore();
  for (let i = 0; i < 2600; i++) {
    const t = R() ** 0.7,
      yy = y + t * (H - y),
      e = 34 + (W * 0.36 - 34) * t,
      s = R() < 0.5 ? -1 : 1,
      xx = W / 2 + s * (e + r(0, W * 0.5));
    x.strokeStyle = al(mx(c, d, r(0, 1)), 0.6);
    x.lineWidth = 1 + t * 1.5;
    x.beginPath();
    x.moveTo(xx, yy);
    x.lineTo(xx + r(-5, 5), yy - r(5, 20) * (t + 0.3));
    x.stroke();
    if (i % 4 == 0) {
      x.fillStyle = ['#fff6e4', '#f26a4a', '#f7b13a'][i % 3];
      x.beginPath();
      x.arc(xx, yy - 12 * t, 1.5 + 3.5 * t, 0, TAU);
      x.fill();
    }
  }
  for (let k = 1; k < 6; k++) {
    const t = (k / 5.5) ** 1.8;
    for (const s of [-1, 1])
      cypress(x, W / 2 + s * (60 + W * 0.38 * t), y + (H - y) * t + 8, 70 + 230 * t, '#8fae62', '#33594a');
  }
}
function chhatriBig(x, cx, by, c, ink) {
  const s = 250;
  box(x, cx - s * 0.62, by - 26, s * 1.24, 34, c, ink);
  box(x, cx - s * 0.54, by - 46, s * 1.08, 22, c, ink);
  for (const k of [-0.46, -0.17, 0.17, 0.46]) box(x, cx + k * s - 9, by - 190, 18, 146, c, ink);
  for (const k of [-0.315, 0, 0.315]) {
    const w = k ? s * 0.27 : s * 0.3;
    x.save();
    const q = new Path2D();
    q.rect(cx + k * s - w / 2 - 2, by - 215, w + 4, 60);
    q.addPath(archP(cx + k * s, by - 140, w * 0.92, 62));
    x.fillStyle = mx(c, '#caa090', 0.18);
    x.fill(q, 'evenodd');
    x.strokeStyle = al(ink, 0.4);
    x.stroke(archP(cx + k * s, by - 140, w * 0.92, 62));
    x.restore();
  }
  x.fillStyle = mx(c, '#a86a60', 0.25);
  x.beginPath();
  x.moveTo(cx - s * 0.66, by - 206);
  x.lineTo(cx + s * 0.66, by - 206);
  x.lineTo(cx + s * 0.54, by - 232);
  x.lineTo(cx - s * 0.54, by - 232);
  x.fill();
  x.stroke();
  dome(x, cx, by - 232, s * 0.72, c, ink);
  chhatri(x, cx - s * 0.45, by - 232, 46, c, ink);
  chhatri(x, cx + s * 0.45, by - 232, 46, c, ink);
}
function reflect(x, W, y, h) {
  const c = cv(W, h),
    k = c.getContext('2d');
  k.translate(0, h);
  k.scale(1, -1);
  k.drawImage(x.canvas, 0, y - h * 1.3, W, h * 1.3, 0, 0, W, h);
  const m = k.createLinearGradient(0, 0, 0, h);
  k.globalCompositeOperation = 'destination-in';
  m.addColorStop(1, 'rgba(0,0,0,.6)');
  m.addColorStop(0, 'rgba(0,0,0,0)');
  k.fillStyle = m;
  k.fillRect(0, 0, W, h);
  x.save();
  x.filter = 'blur(2.500px)';
  x.drawImage(c, 0, y);
  x.restore();
}
function lotuses(x, W, H, y, f, l) {
  const a = [];
  for (let i = 0; i < 46; i++) {
    const t = R();
    a.push([r(0, W), y + t * (H - y), t]);
  }
  a.sort((p, q) => p[1] - q[1]);
  a.forEach(([px, py, t], i) => {
    const s = 18 + 62 * t;
    x.save();
    x.translate(px, py);
    x.scale(1, 0.36);
    const g = x.createRadialGradient(0, 0, 2, 0, 0, s);
    g.addColorStop(0, mx(l[0], '#ffffff', 0.3));
    g.addColorStop(1, l[1]);
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, s, 0.25, TAU - 0.1);
    x.fill();
    x.strokeStyle = 'rgba(240,255,235,.4)';
    for (let k = 0; k < 10; k++) {
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(Math.cos(k * 0.6 + 0.3) * s * 0.9, Math.sin(k * 0.6 + 0.3) * s * 0.9);
      x.stroke();
    }
    x.restore();
    if (i % 3 == 0) at(x, px, py, r(-0.1, 0.1), 1, () => F.lotus(x, s * 0.8, f));
  });
}
Object.assign(TH, {
  chinar: {
    stone: '#c98d62',
    ink: '#5a2c18',
    gold: '#e0b04a',
    leaf: ['#c9813a', '#8a3f1e'],
    leaf2: '#b7a14a',
    reach: 215,
    flowers: [
      ['chinar', ['#f2913a', '#b8321e'], 78, 4],
      ['chinar', ['#f6c04a', '#d4641e'], 58, 3],
      ['rose', ['#fbe3c4', '#d9825a'], 46, 2],
      ['jasmine', ['#fff8ea', '#ecd29a'], 20, 4],
    ],
    bg(x, W, H) {
      sky(x, W, H * 0.7, ['#8fb9c4', '#c9dbd4', '#fbe6c8', '#f9cfa0']);
      clouds(x, W, 60, 560, 10, '#ffffff', 0.24);
      peaks(x, W, 800, 230, '#a9bcc9', '#6f8b9f');
      ridge(x, W, 890, 60, '#7f9a94', 1010);
      for (let i = 0; i < 16; i++)
        tree(x, i * 54 + r(-14, 14), 985, r(80, 150), ['#f0a040', '#d8622a', '#e8bf4e'][i % 3], '#8a3a1e');
      water(x, W, 980, H, '#b9d3cf', '#3f7f8a');
      reflect(x, W, 980, 230);
      ripples(x, W, 985, H, '#ffffff', '#1f4f5a', 230);
      shikara(x, W * 0.5, 1190, 1);
    },
  },
  raatrani: {
    stone: '#5a5a9a',
    ink: '#15153f',
    gold: '#f0c766',
    dark: 1,
    leaf: ['#4f8a86', '#1d4a5a'],
    leaf2: '#7aa58c',
    reach: 215,
    flowers: [
      ['peony', ['#cdbdf0', '#7a5cb8'], 60, 2],
      ['frangi', ['#fffdf4', '#f6cf6a'], 48, 4],
      ['jasmine', ['#ffffff', '#d8dcf0'], 26, 10],
    ],
    bg(x, W, H) {
      sky(x, W, H * 0.72, ['#14143f', '#26276a', '#4d478f', '#a3789f']);
      for (let i = 0; i < 260; i++) {
        x.fillStyle = al('#fff6da', r(0.25, 1));
        x.beginPath();
        x.arc(r(0, W), r(0, 820) * r(0.3, 1), r(0.7, 2.6), 0, TAU);
        x.fill();
      }
      const g = x.createRadialGradient(610, 640, 20, 610, 640, 210);
      g.addColorStop(0, 'rgba(255,244,208,.7)');
      g.addColorStop(1, 'rgba(255,240,200,0)');
      x.fillStyle = g;
      x.fillRect(300, 400, W, 480);
      x.fillStyle = '#fff3cf';
      x.beginPath();
      x.arc(610, 640, 44, 0, TAU);
      x.fill();
      x.fillStyle = 'rgba(214,190,150,.35)';
      for (const [a, b, c] of [
        [598, 630, 10],
        [622, 652, 13],
        [616, 622, 6],
      ]) {
        x.beginPath();
        x.arc(a, b, c, 0, TAU);
        x.fill();
      }
      ridge(x, W, 850, 70, '#4a4a8c', 1010);
      ridge(x, W, 915, 40, '#33366f', 1010, { fade: 0.6 });
      haveli(x, W / 2 - 10, 1000, 190, '#8f86c4', '#23205a', '#ffd27a');
      water(x, W, 1000, H, '#5a5a9a', '#17194a');
      reflect(x, W, 1000, 330);
      ripples(x, W, 1005, H, '#ffe3a6', '#0d0e33', 210);
      diyas(x, W, H, 1080);
    },
  },
  kolam: {
    stone: '#d9a066',
    ink: '#5a1f1a',
    gold: '#f3c04a',
    leaf: ['#6fa553', '#2a6340'],
    leaf2: '#9cc05e',
    reach: 210,
    banana: 1,
    toran: 1,
    flowers: [
      ['marigold', ['#ffc23a', '#e2761a'], 44, 4],
      ['jasmine', ['#ffffff', '#efe6c0'], 26, 9],
      ['rose', ['#e8485a', '#8e1230'], 50, 2],
    ],
    bg(x, W, H) {
      sky(x, W, H * 0.72, ['#fbd9a0', '#fdeac6', '#fdf2dc', '#f9d4ae']);
      clouds(x, W, 60, 700, 10, '#ffffff', 0.24);
      ridge(x, W, 890, 60, '#c9b48c', 1010);
      for (const [a, s] of [
        [70, 300],
        [165, 230],
        [705, 310],
        [620, 220],
      ])
        palm(x, a, 1000, s, '#8fb45a', '#3a7048', a < 390 ? -0.1 : 0.1);
      gopuram(x, W / 2, 1000, 212, '#e8b27a', '#6a2820', ['#c8443a', '#3a8a86', '#e8a23a', '#8a4a86']);
      courtyard(x, W, H, 1000, '#f0cfa0', '#c9835a');
      kolam(x, W / 2, 1240);
    },
  },
  samundar: {
    stone: '#fbf1e0',
    ink: '#a8794a',
    gold: '#d9a03f',
    frame: 'paper',
    leaf: ['#6fae8a', '#2c7468'],
    leaf2: '#a6c47c',
    reach: 215,
    flowers: [
      ['hibiscus', ['#ff9d86', '#e24f5a'], 64, 3],
      ['frangi', ['#fffdf2', '#f9c552'], 46, 5],
      ['boug', ['#f492b4', '#c93a78'], 34, 5],
    ],
    bg(x, W, H) {
      sky(x, W, 930, ['#8fd0d6', '#cfe9e0', '#fdeccb', '#fdc79a']);
      clouds(x, W, 60, 700, 12, '#ffffff', 0.26);
      const s = x.createRadialGradient(390, 850, 10, 390, 850, 260);
      s.addColorStop(0, 'rgba(255,250,220,1)');
      s.addColorStop(0.18, 'rgba(255,226,150,.8)');
      s.addColorStop(1, 'rgba(255,200,140,0)');
      x.fillStyle = s;
      x.fillRect(0, 500, W, 460);
      water(x, W, 900, H, '#9ed4ce', '#2f9aa4');
      ripples(x, W, 905, 1200, '#fff7dc', '#1f7480', 200);
      beach(x, W, H, 1130);
      palm(x, 95, 1210, 560, '#86b45c', '#2f7050', 0.16);
      palm(x, 705, 1190, 480, '#86b45c', '#2f7050', -0.14);
      mandap(x, W / 2, 1235, 150);
    },
  },
  noor: {
    stone: '#f3ead8',
    ink: '#7d6a4a',
    gold: '#c99a3c',
    leaf: ['#8fae90', '#3f7466'],
    leaf2: '#bccb9a',
    reach: 210,
    flowers: [
      ['rose', ['#fffaf0', '#ecd3b0'], 60, 3],
      ['peony', ['#fdf3e4', '#e9bfa2'], 58, 2],
      ['jasmine', ['#ffffff', '#e6e2bc'], 24, 9],
    ],
    bg(x, W, H) {
      sky(x, W, H * 0.72, ['#a9cfcb', '#d5e6dc', '#f8f0dc', '#fbe0c0']);
      clouds(x, W, 60, 680, 11, '#ffffff', 0.26);
      ridge(x, W, 900, 50, '#b5c9b8', 1010);
      marble(x, W / 2, 1000, 175);
      for (const a of [60, 130, 650, 720]) cypress(x, a, 1010, r(190, 260), '#8fae86', '#3f6a5a');
      pool(x, W, H, 1000);
    },
  },
  sarson: {
    stone: '#e8b84e',
    ink: '#7a4414',
    gold: '#c8322e',
    frame: 'paper',
    leaf: ['#8fae4a', '#4a7434'],
    leaf2: '#c0c458',
    reach: 210,
    toran: 1,
    flowers: [
      ['marigold', ['#ffd23f', '#ee8a1a'], 46, 5],
      ['rose', ['#ff7a9c', '#c21e56'], 52, 2],
      ['jasmine', ['#fffbe6', '#f3dc80'], 24, 8],
    ],
    bg(x, W, H) {
      sky(x, W, H * 0.68, ['#8cc4dc', '#c8e2e0', '#fdf0cc', '#fcdf98']);
      clouds(x, W, 60, 640, 13, '#ffffff', 0.28);
      ridge(x, W, 900, 30, '#b8c890', 1010);
      for (let i = 0; i < 10; i++) tree(x, i * 88 + r(-25, 25), 975, r(70, 140), '#9ab45c', '#4a7440');
      haveliSmall(x);
      sarson(x, W, H, 975);
    },
  },
});
function peaks(x, W, y, h, c, d) {
  for (const [k, dx, s] of [
    [0, 0, 1],
    [1, 60, 0.72],
  ]) {
    const p = new Path2D(),
      pts = [];
    p.moveTo(0, 1000);
    for (let i = 0; i <= 10; i++) {
      const px = (i / 10) * W + (i % 10 ? r(-24, 24) : 0),
        py = y - (i % 2 ? h * r(0.35, 1) : h * r(0.1, 0.3)) * s + k * 70;
      pts.push([px, py]);
      p.lineTo(px, py);
    }
    p.lineTo(W, 1000);
    const g = x.createLinearGradient(0, y - h, 0, 1000);
    g.addColorStop(0, k ? mx(c, d, 0.5) : '#eef4f6');
    g.addColorStop(0.45, k ? d : c);
    g.addColorStop(1, al(c, 0.15));
    x.fillStyle = g;
    x.fill(p);
    x.save();
    x.clip(p);
    pts.forEach(([a, b], i) => {
      if (i % 2) {
        x.fillStyle = al(d, 0.35);
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a + 70, b + 170);
        x.lineTo(a + 18, b + 150);
        x.lineTo(a + 22, b + 80);
        x.fill();
        if (!k) {
          x.fillStyle = 'rgba(255,255,255,.85)';
          x.beginPath();
          x.moveTo(a, b - 2);
          x.lineTo(a - 34, b + 62);
          x.lineTo(a - 14, b + 50);
          x.lineTo(a - 4, b + 78);
          x.lineTo(a + 4, b + 44);
          x.fill();
        }
      }
    });
    x.restore();
  }
}
function shikara(x, cx, y, s) {
  x.save();
  x.translate(cx, y);
  x.scale(s, s);
  x.filter = 'blur(5px)';
  x.fillStyle = 'rgba(20,50,60,.4)';
  x.beginPath();
  x.ellipse(0, 26, 170, 16, 0, 0, TAU);
  x.fill();
  x.filter = 'none';
  const p = new Path2D();
  p.moveTo(-185, -22);
  p.quadraticCurveTo(-110, 34, 0, 32);
  p.quadraticCurveTo(110, 34, 195, -34);
  p.quadraticCurveTo(110, 8, 0, 8);
  p.quadraticCurveTo(-110, 8, -185, -22);
  const g = x.createLinearGradient(0, -10, 0, 34);
  g.addColorStop(0, '#c98a50');
  g.addColorStop(1, '#6a3418');
  x.fillStyle = g;
  x.fill(p);
  x.strokeStyle = '#4a2010';
  x.stroke(p);
  for (const k of [-66, -24, 24, 66]) {
    x.fillStyle = '#8a4a22';
    x.fillRect(k - 3, -68, 6, 78);
  }
  const q = new Path2D();
  q.moveTo(-88, -64);
  q.quadraticCurveTo(0, -112, 88, -64);
  q.lineTo(82, -54);
  q.lineTo(-82, -54);
  x.fillStyle = '#c4342e';
  x.fill(q);
  x.stroke(q);
  for (let i = 0; i < 13; i++) {
    x.fillStyle = i % 2 ? '#f3c04a' : '#c4342e';
    x.beginPath();
    x.moveTo(-82 + i * 12.6, -54);
    x.lineTo(-70 + i * 12.6, -54);
    x.lineTo(-76 + i * 12.6, -40);
    x.fill();
  }
  x.fillStyle = '#e8b04a';
  x.fillRect(-58, -14, 116, 16);
  x.fillStyle = '#c4342e';
  x.fillRect(-58, -30, 20, 20);
  x.fillRect(38, -30, 20, 20);
  for (const k of [-125, 130])
    for (let i = 0; i < 4; i++)
      at(x, k + r(-12, 12), -2 + r(-5, 5), 0, 1, () => F.marigold(x, 10, ['#ffc23a', '#e2761a']));
  x.restore();
}
function diyas(x, W, H, y) {
  for (let i = 0; i < 24; i++) {
    const t = (i / 24) ** 1.3,
      py = y + t * (H - y - 90),
      px = r(90, W - 90),
      s = 0.5 + t * 1.2;
    const g = x.createRadialGradient(px, py - 14 * s, 1, px, py - 14 * s, 64 * s);
    g.addColorStop(0, 'rgba(255,214,120,.85)');
    g.addColorStop(1, 'rgba(255,180,70,0)');
    x.fillStyle = g;
    x.fillRect(px - 70 * s, py - 80 * s, 140 * s, 140 * s);
    x.fillStyle = '#b8542a';
    x.beginPath();
    x.moveTo(px - 17 * s, py - 6 * s);
    x.quadraticCurveTo(px, py + 17 * s, px + 17 * s, py - 6 * s);
    x.fill();
    x.fillStyle = '#7a3218';
    x.beginPath();
    x.ellipse(px, py - 6 * s, 17 * s, 4 * s, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#fff0b0';
    x.beginPath();
    x.moveTo(px, py - 32 * s);
    x.quadraticCurveTo(px + 8 * s, py - 14 * s, px, py - 6 * s);
    x.quadraticCurveTo(px - 8 * s, py - 14 * s, px, py - 32 * s);
    x.fill();
  }
}
function courtyard(x, W, H, y, c, d) {
  const g = x.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, c);
  g.addColorStop(1, d);
  x.fillStyle = g;
  x.fillRect(0, y, W, H - y);
  x.strokeStyle = al(d, 0.4);
  for (let i = 0; i < 13; i++) {
    const yy = y + (H - y) * (i / 13) ** 1.7;
    x.beginPath();
    x.moveTo(0, yy);
    x.lineTo(W, yy);
    x.stroke();
  }
  for (let i = -9; i < 10; i++) {
    x.beginPath();
    x.moveTo(W / 2 + i * 40, y);
    x.lineTo(W / 2 + i * 120, H);
    x.stroke();
  }
}
function kolam(x, cx, cy) {
  x.save();
  x.translate(cx, cy);
  x.scale(1, 0.42);
  x.strokeStyle = 'rgba(255,252,240,.95)';
  x.lineWidth = 5;
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 8; i++) {
      x.save();
      x.rotate((i / 8) * TAU + k * 0.39);
      const l = [90, 165, 235][k],
        w = [26, 38, 40][k];
      x.beginPath();
      x.moveTo(0, -l * 0.3);
      x.bezierCurveTo(-w * 1.4, -l * 0.6, -w * 0.5, -l * 0.95, 0, -l);
      x.bezierCurveTo(w * 0.5, -l * 0.95, w * 1.4, -l * 0.6, 0, -l * 0.3);
      x.stroke();
      x.fillStyle = ['rgba(220,60,70,.6)', 'rgba(245,180,50,.7)', 'rgba(60,140,120,.5)'][k];
      x.fill();
      x.fillStyle = '#fffdf4';
      x.beginPath();
      x.arc(0, -l - 16, 6, 0, TAU);
      x.fill();
      x.restore();
    }
  for (const q of [34, 262]) {
    x.beginPath();
    x.arc(0, 0, q, 0, TAU);
    x.stroke();
  }
  x.restore();
  for (const k of [-1, 1]) {
    const px = cx + k * 215,
      py = cy + 40;
    lampBrass(x, px, py, 1);
  }
}
function lampBrass(x, px, py, s) {
  const g = x.createLinearGradient(px - 26 * s, 0, px + 26 * s, 0);
  g.addColorStop(0, '#f8dc8a');
  g.addColorStop(0.5, '#cf9330');
  g.addColorStop(1, '#7a4a14');
  x.fillStyle = g;
  x.strokeStyle = 'rgba(80,40,10,.6)';
  const e = (y, w, h) => {
    x.beginPath();
    x.ellipse(px, py + y * s, w * s, h * s, 0, 0, TAU);
    x.fill();
    x.stroke();
  };
  e(0, 34, 10);
  e(-8, 24, 8);
  x.fillRect(px - 5 * s, py - 150 * s, 10 * s, 146 * s);
  for (const y of [-40, -80, -118]) e(y, 11, 7);
  e(-152, 32, 9);
  for (const k of [-22, 0, 22]) {
    const f = x.createRadialGradient(px + k * s, py - 172 * s, 1, px + k * s, py - 172 * s, 30 * s);
    f.addColorStop(0, 'rgba(255,220,130,.9)');
    f.addColorStop(1, 'rgba(255,190,80,0)');
    x.fillStyle = f;
    x.fillRect(px + (k - 32) * s, py - 204 * s, 64 * s, 64 * s);
    x.fillStyle = '#fff3b8';
    x.beginPath();
    x.moveTo(px + k * s, py - 190 * s);
    x.quadraticCurveTo(px + (k + 7) * s, py - 166 * s, px + k * s, py - 158 * s);
    x.quadraticCurveTo(px + (k - 7) * s, py - 166 * s, px + k * s, py - 190 * s);
    x.fill();
  }
}
function beach(x, W, H, y) {
  const p = new Path2D();
  p.moveTo(0, y + 40);
  p.bezierCurveTo(W * 0.3, y - 30, W * 0.6, y + 70, W, y);
  p.lineTo(W, H);
  p.lineTo(0, H);
  x.save();
  x.strokeStyle = 'rgba(255,255,255,.75)';
  x.lineWidth = 26;
  x.stroke(p);
  x.restore();
  const g = x.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, '#f3d7a4');
  g.addColorStop(0.3, '#f8e3bb');
  g.addColorStop(1, '#e2b884');
  x.fillStyle = g;
  x.fill(p);
  for (let i = 0; i < 500; i++) {
    x.fillStyle = al('#a87a4a', r(0.08, 0.3));
    x.fillRect(r(0, W), r(y + 50, H), r(1, 4), 1.3);
  }
}
function mandap(x, cx, by, s) {
  x.fillStyle = 'rgba(120,70,40,.25)';
  x.beginPath();
  x.ellipse(cx, by, s * 1.05, s * 0.12, 0, 0, TAU);
  x.fill();
  for (const k of [-0.85, -0.5, 0.5, 0.85]) {
    x.fillStyle = '#fff6ea';
    x.fillRect(cx + k * s - 5, by - s * 1.7, 10, s * 1.7);
    x.strokeStyle = 'rgba(150,100,70,.5)';
    x.strokeRect(cx + k * s - 5, by - s * 1.7, 10, s * 1.7);
  }
  for (const k of [-1, 1]) {
    const p = new Path2D();
    p.moveTo(cx, by - s * 1.86);
    p.quadraticCurveTo(cx + k * s * 0.5, by - s * 1.35, cx + k * s * 0.92, by - s * 1.7);
    p.quadraticCurveTo(cx + k * s * 0.8, by - s * 0.8, cx + k * s * 1.02, by - s * 0.04);
    p.lineTo(cx + k * s * 0.72, by - s * 0.04);
    p.quadraticCurveTo(cx + k * s * 0.76, by - s * 0.9, cx, by - s * 1.62);
    const g = x.createLinearGradient(cx, 0, cx + k * s, 0);
    g.addColorStop(0, '#fff8ee');
    g.addColorStop(0.6, '#fbd0c4');
    g.addColorStop(1, '#fff3e8');
    x.fillStyle = g;
    x.fill(p);
    x.strokeStyle = 'rgba(190,110,90,.5)';
    x.stroke(p);
  }
  for (let i = 0; i < 40; i++) {
    const t = i / 39,
      px = cx - s * 0.95 + t * s * 1.9,
      py = by - s * 1.72 - Math.sin(t * Math.PI) * s * 0.16 + r(-7, 7);
    at(x, px, py, r(0, 6), 1, () =>
      R() < 0.5
        ? F.rose(x, r(9, 15), ['#ffc2b0', '#e25a62'])
        : F.jasmine(x, r(8, 12), ['#ffffff', '#f6e2b0']),
    );
  }
  for (const k of [-0.34, 0.34]) {
    x.fillStyle = '#f2a08c';
    x.fillRect(cx + k * s - 20, by - 44, 40, 38);
    x.fillStyle = '#fff3e4';
    x.fillRect(cx + k * s - 22, by - 78, 44, 36);
  }
}
function marble(x, cx, by, s) {
  const c = '#fbf4e6',
    ink = '#8a7458';
  for (const k of [-1.75, 1.75]) {
    for (let i = 0; i < 4; i++) {
      box(
        x,
        cx + k * s - s * (0.085 - 0.01 * i),
        by - s * (0.62 * (i + 1)),
        s * (0.17 - 0.02 * i),
        s * 0.62,
        c,
        ink,
      );
      x.fillStyle = '#fffdf6';
      x.fillRect(cx + k * s - s * 0.12, by - s * 0.62 * (i + 1) - 3, s * 0.24, 7);
      x.strokeRect(cx + k * s - s * 0.12, by - s * 0.62 * (i + 1) - 3, s * 0.24, 7);
    }
    dome(x, cx + k * s, by - s * 2.5, s * 0.2, c, ink);
  }
  box(x, cx - s * 1.3, by - s * 1.02, s * 2.6, s * 1.02, c, ink);
  for (const k of [-1.02, -0.66, 0.66, 1.02])
    for (const j of [0, 0.48]) {
      x.fillStyle = '#e9dcc4';
      x.fill(archP(cx + k * s, by - s * (j + 0.03), s * 0.27, s * 0.42));
      x.strokeStyle = al(ink, 0.5);
      x.stroke(archP(cx + k * s, by - s * (j + 0.03), s * 0.27, s * 0.42));
      x.fillStyle = '#a9a48c';
      x.fill(archP(cx + k * s, by - s * (j + 0.03), s * 0.16, s * 0.3));
    }
  box(x, cx - s * 0.43, by - s * 1.14, s * 0.86, s * 1.14, c, ink);
  x.fillStyle = '#e6d6ba';
  x.fill(archP(cx, by, s * 0.66, s * 1.02));
  x.stroke(archP(cx, by, s * 0.66, s * 1.02));
  const g = x.createLinearGradient(0, by - s, 0, by);
  g.addColorStop(0, '#5a7a72');
  g.addColorStop(1, '#f6d79a');
  x.fillStyle = g;
  x.fill(archP(cx, by, s * 0.36, s * 0.72));
  for (const k of [-0.84, 0.84]) chhatri(x, cx + k * s, by - s * 1.02, s * 0.4, c, ink);
  box(x, cx - s * 0.36, by - s * 1.36, s * 0.72, s * 0.24, c, ink);
  dome(x, cx, by - s * 1.36, s * 0.92, c, ink);
}
function pool(x, W, H, y) {
  const g = x.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, '#b5cc92');
  g.addColorStop(1, '#6a9a6c');
  x.fillStyle = g;
  x.fillRect(0, y, W, H - y);
  const P = (a, b) => {
    const p = new Path2D();
    p.moveTo(W / 2 - a, y);
    p.lineTo(W / 2 + a, y);
    p.lineTo(W / 2 + b, H);
    p.lineTo(W / 2 - b, H);
    p.closePath();
    return p;
  };
  x.fillStyle = '#efe2c8';
  x.fill(P(105, 400));
  x.fillStyle = '#fffaf0';
  x.fill(P(62, 250));
  const w = P(54, 226),
    q = x.createLinearGradient(0, y, 0, H);
  q.addColorStop(0, '#d9e9dc');
  q.addColorStop(1, '#5fa09e');
  x.fillStyle = q;
  x.fill(w);
  x.save();
  x.clip(w);
  reflect(x, W, y, 430);
  ripples(x, W, y + 10, H, '#ffffff', '#3f7a78', 170);
  for (let i = 0; i < 70; i++) {
    const t = R();
    x.fillStyle = al(['#f2a9a4', '#fff3e4', '#e58a8a'][i % 3], 0.9);
    x.beginPath();
    x.ellipse(W / 2 + r(-1, 1) * (54 + 172 * t), y + t * (H - y), 3 + 5 * t, 1.5 + 2.5 * t, r(0, 3), 0, TAU);
    x.fill();
  }
  x.restore();
  for (let i = 0; i < 1500; i++) {
    const t = R() ** 0.8,
      e = 112 + 300 * t,
      s = R() < 0.5 ? -1 : 1,
      px = W / 2 + s * (e + r(0, 300)),
      py = y + t * (H - y);
    x.fillStyle = al(['#4f8460', '#8fb47c', '#fffaf0', '#f0b0a0'][i % 7 > 3 ? i % 2 : i % 4], 0.75);
    x.beginPath();
    x.arc(px, py, 1.5 + 3 * t, 0, TAU);
    x.fill();
  }
  for (let i = 1; i < 6; i++) {
    const t = (i / 5.5) ** 1.7;
    for (const s of [-1, 1])
      at(x, W / 2 + s * (84 + 245 * t), y + t * (H - y), 0, 1, () => {
        x.fillStyle = '#fffaf0';
        x.beginPath();
        x.arc(0, -6, 8 + 16 * t, 0, Math.PI);
        x.fill();
        for (let k = 0; k < 7; k++)
          at(x, r(-9, 9) * (1 + t), -10 - r(0, 16) * (t + 0.4), r(0, 6), 1, () =>
            F.rose(x, 7 + 9 * t, ['#fff3e8', '#e9a89c']),
          );
      });
  }
}
function haveliSmall(x) {
  const c = '#f0c9a0',
    ink = '#7a3a22',
    s = 95;
  x.save();
  x.translate(0, 0);
  haveli(x, 395, 985, 120, c, ink, '#ffdf9a');
  x.restore();
}
function sarson(x, W, H, y) {
  const g = x.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, '#e8cf52');
  g.addColorStop(0.4, '#dcb92c');
  g.addColorStop(1, '#8f9a34');
  x.fillStyle = g;
  x.fillRect(0, y, W, H - y);
  const p = new Path2D();
  p.moveTo(W / 2 - 10, y);
  p.lineTo(W / 2 + 22, y);
  p.bezierCurveTo(W / 2 + 90, y + 150, W / 2 + 40, y + 250, W / 2 + 230, H);
  p.lineTo(W / 2 - 170, H);
  p.bezierCurveTo(W / 2 - 110, y + 260, W / 2 + 10, y + 150, W / 2 - 10, y);
  x.fillStyle = '#d9ac78';
  x.fill(p);
  const a = [];
  for (let i = 0; i < 5200; i++) {
    const t = R() ** 0.75;
    a.push([r(-10, W + 10), y + t * (H - y), t]);
  }
  a.sort((q, w) => q[1] - w[1]);
  const k = x.canvas.getContext('2d');
  for (const [px, py, t] of a) {
    if (x.isPointInPath(p, px, py)) continue;
    const s = 0.35 + t * 1.5;
    x.strokeStyle = al('#5f8434', 0.7);
    x.lineWidth = 0.6 + s * 0.7;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + r(-3, 3) * s, py - 18 * s);
    x.stroke();
    for (let j = 0; j < 4; j++) {
      x.fillStyle = ['#ffe14a', '#f7c81e', '#fff08a', '#eab010'][j];
      x.beginPath();
      x.arc(px + r(-5, 5) * s, py - r(12, 26) * s, r(1.5, 2.8) * s, 0, TAU);
      x.fill();
    }
  }
}
// ---- a soft paper frame with a gold line arch ----
function paperFrame(W, H, T) {
  const c = cv(W, H),
    x = c.getContext('2d');
  seed(8);
  const A = (d) => {
    const p = new Path2D(),
      w = W / 2 - 72 - d,
      t = 150 + d;
    p.moveTo(W / 2 - w, H + 30);
    p.lineTo(W / 2 - w, t + 330);
    p.bezierCurveTo(W / 2 - w, t + 80, W / 2 - w * 0.55, t + 70, W / 2, t);
    p.bezierCurveTo(W / 2 + w * 0.55, t + 70, W / 2 + w, t + 80, W / 2 + w, t + 330);
    p.lineTo(W / 2 + w, H + 30);
    p.closePath();
    return p;
  };
  const op = A(0),
    wall = new Path2D();
  wall.rect(0, 0, W, H);
  wall.addPath(op);
  const pc = T.frame == 'paper' && T.ink == '#7a4414' ? '#fdeebf' : '#fdf3e2';
  x.fillStyle = pc;
  x.fill(wall, 'evenodd');
  x.save();
  x.clip(wall, 'evenodd');
  for (let k = 0; k < 60; k++) {
    x.save();
    x.filter = 'blur(18px)';
    x.fillStyle = al(mx(T.stone, T.flowers[0][1][0], r(0, 0.5)), 0.1);
    x.beginPath();
    x.ellipse(r(0, W), r(0, H), r(30, 110), r(30, 110), 0, 0, TAU);
    x.fill();
    x.restore();
  }
  x.restore();
  for (const [d, w] of [
    [-10, 5],
    [-24, 1.8],
  ]) {
    x.strokeStyle = T.gold;
    x.lineWidth = w;
    x.stroke(A(d));
  }
  for (let i = 0; i < 34; i++)
    for (const s of [-1, 1]) {
      const yy = 560 + i * 30;
      at(x, W / 2 + s * (W / 2 - 38), yy, s * 0.9, 1, () => leaf(x, 22, 6, T.leaf[0], T.leaf[1]));
    }
  return { c, op };
}
function toran(x, W, T) {
  seed(4);
  const n = 5,
    w = W / n;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k <= 13; k++) {
      const t = k / 13,
        px = i * w + t * w,
        py = 26 + Math.sin(t * Math.PI) * 74;
      at(x, px, py, r(0, 6), 1, () =>
        F.marigold(x, 15, k % 4 == 2 ? ['#fff6d8', '#f3c66a'] : ['#ffc23a', '#e2701a']),
      );
    }
  }
  for (let i = 0; i <= n; i++) {
    const px = Math.min(W - 14, Math.max(14, i * w));
    for (let k = 0; k < (i % 2 ? 7 : 10); k++)
      at(x, px + r(-1, 1), 40 + k * 21, r(0, 6), 1, () =>
        k % 3 == 2 ? F.jasmine(x, 14, ['#ffffff', '#efe6c0']) : F.marigold(x, 14, ['#ffb52a', '#de661a']),
      );
    at(x, px, 40 + (i % 2 ? 7 : 10) * 21 - 4, Math.PI, 1, () => leaf(x, 56, 14, '#8fb45a', '#2f6a40'));
  }
}
function bananaL(x, l, a, b) {
  leaf(x, l, l * 0.17, a, b);
  x.strokeStyle = 'rgba(245,255,215,.55)';
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(0, -l * 0.97);
  x.stroke();
}
// ---- one leaf of the opening door (the other is mirrored) ----
function door(T) {
  const W = 390,
    H = 1500,
    c = cv(W, H),
    x = c.getContext('2d'),
    d = T.door || mx(T.stone, '#8a4a24', 0.42),
    ink = mx(T.ink, '#200a06', 0.3),
    g = x.createLinearGradient(0, 0, W, 0);
  seed(12);
  g.addColorStop(0, mx(d, '#ffffff', 0.2));
  g.addColorStop(0.6, d);
  g.addColorStop(1, mx(d, ink, 0.35));
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) {
    const px = r(0, W);
    x.strokeStyle = al(i % 2 ? ink : '#fff0d8', 0.09);
    x.lineWidth = r(1, 3);
    x.beginPath();
    x.moveTo(px, 0);
    x.bezierCurveTo(px + r(-9, 9), 500, px + r(-9, 9), 1000, px + r(-6, 6), H);
    x.stroke();
  }
  const bev = (p, w = 7) => {
    x.strokeStyle = al(ink, 0.55);
    x.lineWidth = w;
    x.stroke(p);
    x.save();
    x.translate(-1.5, -1.5);
    x.strokeStyle = mx(d, '#fff0d0', 0.45);
    x.lineWidth = w * 0.45;
    x.stroke(p);
    x.restore();
  };
  const rc = (a, b, w, h) => {
    const p = new Path2D();
    p.rect(a, b, w, h);
    return p;
  };
  bev(rc(16, 16, W - 32, H - 32), 12);
  bev(rc(34, 34, W - 68, H - 68), 4);
  const Y = [
    [60, 300, 1],
    [400, 300, 0],
    [740, 300, 0],
    [1080, 360, 0],
  ];
  for (const [y, h, top] of Y) {
    const w = W - 120,
      p = top ? cusp(W / 2, y, w, 130, y + h, 7) : rc(60, y, w, h);
    x.save();
    const q = x.createLinearGradient(60, y, 60 + w, y + h);
    q.addColorStop(0, mx(d, ink, 0.42));
    q.addColorStop(1, mx(d, '#fff0d0', 0.18));
    x.fillStyle = q;
    x.fill(p);
    x.clip(p);
    const cx = W / 2,
      cy = y + h * (top ? 0.62 : 0.52);
    // painted flower vase panel
    for (let k = 0; k < 9; k++) {
      const a = (k - 4) * 0.33;
      at(x, cx, cy + h * 0.3, a, 1, () =>
        sprig(x, h * (0.62 - 0.05 * Math.abs(k - 4)), 6, T.leaf[0], T.leaf[1], 0.17),
      );
    }
    const fl = T.flowers.filter((f) => f[0] != 'lotus');
    for (let k = 0; k < 7; k++) {
      const a = (k - 3) * 0.42,
        l = h * (k % 2 ? 0.36 : 0.56),
        f = fl[k % fl.length];
      at(x, cx + Math.sin(a) * l * 0.95, cy + h * 0.3 - Math.cos(a) * l, a, 1, () =>
        F[f[0]](x, k == 3 ? 36 : 25, f[1]),
      );
    }
    x.fillStyle = T.gold;
    x.beginPath();
    x.moveTo(cx - 24, cy + h * 0.27);
    x.quadraticCurveTo(cx - 40, cy + h * 0.42, cx - 12, cy + h * 0.45);
    x.lineTo(cx + 12, cy + h * 0.45);
    x.quadraticCurveTo(cx + 40, cy + h * 0.42, cx + 24, cy + h * 0.27);
    x.fill();
    x.restore();
    bev(p, 9);
    x.strokeStyle = T.gold;
    x.lineWidth = 2.5;
    x.stroke(top ? cusp(W / 2, y + 12, w - 24, 122, y + h - 12, 7) : rc(72, y + 12, w - 24, h - 24));
  }
  for (const y of [380, 720, 1060, 1460])
    for (let i = 0; i < 8; i++) {
      const px = 52 + i * 41,
        s = x.createRadialGradient(px - 3, y - 4, 1, px, y, 12);
      s.addColorStop(0, '#fff3c4');
      s.addColorStop(0.5, T.gold);
      s.addColorStop(1, mx(T.gold, '#4a2408', 0.6));
      x.shadowColor = 'rgba(30,10,0,.5)';
      x.shadowBlur = 6;
      x.shadowOffsetY = 3;
      x.fillStyle = s;
      x.beginPath();
      x.arc(px, y, 10.5, 0, TAU);
      x.fill();
      x.shadowColor = '#0000';
    }
  x.lineWidth = 9;
  x.strokeStyle = mx(T.gold, '#6a3a10', 0.3);
  x.beginPath();
  x.arc(W - 52, 800, 32, 0, TAU);
  x.stroke();
  x.lineWidth = 3;
  x.strokeStyle = '#fff0c0';
  x.beginPath();
  x.arc(W - 53, 798, 32, 2.5, 5);
  x.stroke();
  x.fillStyle = T.gold;
  x.beginPath();
  x.arc(W - 52, 766, 14, 0, TAU);
  x.fill();
  x.fillStyle = mx(T.gold, '#5a2a08', 0.5);
  x.fillRect(W - 7, 0, 7, H);
  return c;
}
const W = 780,
  H = 1500;
function render(n) {
  const T = TH[n],
    b0 = cv(W, H),
    bg = cv(W, H);
  seed(5);
  T.bg(b0.getContext('2d'), W, H);
  {
    const q = bg.getContext('2d');
    q.drawImage(b0, 0, 0, W, 6, 0, 0, W, 136);
    q.drawImage(b0, 0, 130);
  }
  const fr = (T.frame == 'paper' ? paperFrame : frame)(W, H, T),
    sh = cv(W, H),
    s = sh.getContext('2d');
  s.filter = 'blur(16px)';
  s.globalAlpha = 0.4;
  s.drawImage(fr.c, 6, 14);
  const f2 = cv(W, H),
    y = f2.getContext('2d');
  y.save();
  y.clip(fr.op);
  y.filter = 'brightness(.25)';
  y.drawImage(sh, 0, 0);
  y.restore();
  y.drawImage(finish(fr.c, 0.9, 1), 0, 0);
  const fl = cv(W, H),
    z = fl.getContext('2d');
  if (T.toran) toran(z, W, T);
  const C = (a, b, sx, sy, k, q) => {
    z.save();
    z.translate(a, b);
    z.scale(sx, sy);
    if (T.banana && sy < 0)
      for (let i = 0; i < 6; i++)
        at(z, 10, 10, 2.95 - i * 0.27, 1, () => bananaL(z, 440 - i * 26, '#86b850', '#2f6e3c'));
    bunch(z, T, k, q);
    z.restore();
  };
  C(T.toran ? -30 : 8, T.toran ? -30 : 8, 1, 1, T.toran ? 0.72 : 1, 21);
  C(W + (T.toran ? 30 : -6), T.toran ? -30 : 4, -1, 1, T.toran ? 0.68 : 0.88, 34);
  C(0, H - 6, 1, -1, 0.92, 55);
  C(W, H, -1, -1, 1.05, 89);
  const co = cv(420, 420),
    k = co.getContext('2d');
  k.scale(0.95, 0.95);
  bunch(k, T, 0.92, 144);
  const th = cv(390, 750),
    q = th.getContext('2d'),
    A = finish(bg),
    B = finish(f2, 0, 1),
    D = finish(fl, 0.8);
  for (const m of [A, B, D]) q.drawImage(m, 0, 0, 390, 750);
  return {
    bg: [A, 0.82],
    frame: [f2, 0.84],
    flowers: [D, 0.84],
    corner: [finish(co, 0.8), 0.82],
    door: [finish(door(T), 1, 1), 0.8],
    thumb: [th, 0.8],
  };
}
