// Painted pictures for the functions. Shared by every design. Canvas 480 x 440, transparent.
const EV = {};
{
  const W = 480,
    H = 440,
    cx = 240;
  const shadow = (x, px, py, w) => {
    x.save();
    x.filter = 'blur(9px)';
    x.fillStyle = 'rgba(80,40,30,.28)';
    x.beginPath();
    x.ellipse(px, py, w, w * 0.13, 0, 0, TAU);
    x.fill();
    x.restore();
  };
  const halo = (x, c) => {
    x.save();
    x.filter = 'blur(26px)';
    for (let i = 0; i < 9; i++) {
      x.fillStyle = al(c, 0.16);
      x.beginPath();
      x.ellipse(cx + r(-70, 70), 215 + r(-50, 50), r(90, 150), r(80, 130), 0, 0, TAU);
      x.fill();
    }
    x.restore();
  };
  const metal = (x, l, rr, a = '#fbe39a', b = '#d09a34', c = '#7c4a14') => {
    const g = x.createLinearGradient(l, 0, rr, 0);
    g.addColorStop(0, b);
    g.addColorStop(0.28, a);
    g.addColorStop(0.62, b);
    g.addColorStop(1, c);
    return g;
  };
  const flame = (x, px, py, s) => {
    const g = x.createRadialGradient(px, py - s * 0.5, 1, px, py - s * 0.5, s * 1.5);
    g.addColorStop(0, 'rgba(255,214,110,.75)');
    g.addColorStop(1, 'rgba(255,180,70,0)');
    x.fillStyle = g;
    x.fillRect(px - s * 1.6, py - s * 2.1, s * 3.2, s * 3.2);
    for (const [k, c] of [
      [1, '#f0742a'],
      [0.72, '#f9ae35'],
      [0.42, '#fff2b8'],
    ]) {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(px, py - s * 1.25 * k);
      x.bezierCurveTo(px + s * 0.55 * k, py - s * 0.5 * k, px + s * 0.34 * k, py, px, py);
      x.bezierCurveTo(px - s * 0.34 * k, py, px - s * 0.55 * k, py - s * 0.5 * k, px, py - s * 1.25 * k);
      x.fill();
    }
  };
  const line = (x, p, c = 'rgba(70,30,20,.55)', w = 1.6) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.stroke(p);
  };
  const fls = (x, l) => l.forEach(([f, px, py, s, c]) => at(x, px, py, r(0, 6), 1, () => F[f](x, s, c)));
  const MG = ['#ffc23a', '#e2761a'],
    RD = ['#f28a8a', '#b8203a'],
    PK = ['#fbd0d6', '#dd7a92'],
    JS = ['#ffffff', '#efe2b8'],
    WH = ['#fffaf0', '#ecd3b0'];
  const lv = (x, px, py, a, l = 50) => at(x, px, py, a, 1, () => leaf(x, l, l * 0.28, '#86a862', '#3c6a48'));
  const urn = (x, px, py, s) => {
    const p = new Path2D();
    p.moveTo(px - s * 0.5, py - s * 1.02);
    p.quadraticCurveTo(px - s * 0.3, py - s * 0.9, px - s * 0.36, py - s * 0.8);
    p.bezierCurveTo(px - s * 0.95, py - s * 0.55, px - s * 0.7, py, px - s * 0.26, py);
    p.lineTo(px + s * 0.26, py);
    p.bezierCurveTo(px + s * 0.7, py, px + s * 0.95, py - s * 0.55, px + s * 0.36, py - s * 0.8);
    p.quadraticCurveTo(px + s * 0.3, py - s * 0.9, px + s * 0.5, py - s * 1.02);
    p.closePath();
    x.fillStyle = metal(x, px - s * 0.75, px + s * 0.75);
    x.fill(p);
    line(x, p);
    x.strokeStyle = 'rgba(180,40,40,.8)';
    x.lineWidth = s * 0.05;
    x.beginPath();
    x.moveTo(px - s * 0.68, py - s * 0.5);
    x.quadraticCurveTo(px, py - s * 0.32, px + s * 0.68, py - s * 0.5);
    x.stroke();
  };
  const pole = (x, px, t, b, w = 13) => {
    x.fillStyle = metal(x, px - w / 2, px + w / 2);
    x.fillRect(px - w / 2, t, w, b - t);
    for (let y = t + 16; y < b; y += 26)
      at(x, px, y, r(0, 6), 1, () => F.marigold(x, 11, y % 3 < 1 ? JS : MG));
  };
  const cloth = (x, p, a, b, x0, x1) => {
    const g = x.createLinearGradient(x0, 0, x1, 0);
    for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, i % 2 ? b : a);
    x.fillStyle = g;
    x.fill(p);
    line(x, p, 'rgba(90,20,30,.45)');
  };
  const canopy = (x, a, b) => {
    const p = new Path2D();
    p.moveTo(74, 150);
    p.quadraticCurveTo(150, 120, cx, 52);
    p.quadraticCurveTo(330, 120, 406, 150);
    for (let i = 0; i < 8; i++) {
      const u = 406 - i * 41.5;
      p.quadraticCurveTo(u - 20, 190, u - 41.5, 150);
    }
    p.closePath();
    cloth(x, p, a, b, 74, 406);
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      at(x, 80 + t * 320, 148 + Math.sin(t * 8 * Math.PI) ** 2 * 17, r(0, 6), 1, () =>
        F.marigold(x, 12, i % 3 ? MG : JS),
      );
    }
    at(x, cx, 48, 0, 1, () => F.marigold(x, 19, MG));
  };
  const person = (x, px, py, s, o) => {
    // simple standing figure
    const p = new Path2D();
    if (o.f) {
      p.moveTo(px - s * 0.14, py - s * 0.62);
      p.quadraticCurveTo(px - s * 0.2, py - s * 0.3, px - s * 0.36, py);
      p.quadraticCurveTo(px, py + s * 0.06, px + s * 0.36, py);
      p.quadraticCurveTo(px + s * 0.2, py - s * 0.3, px + s * 0.14, py - s * 0.62);
    } else {
      p.moveTo(px - s * 0.18, py - s * 0.64);
      p.lineTo(px - s * 0.2, py - s * 0.16);
      p.lineTo(px - s * 0.13, py);
      p.lineTo(px + s * 0.13, py);
      p.lineTo(px + s * 0.2, py - s * 0.16);
      p.lineTo(px + s * 0.18, py - s * 0.64);
    }
    p.closePath();
    cloth(x, p, o.c, mx(o.c, '#3a0a18', 0.16), px - s * 0.3, px + s * 0.3);
    x.strokeStyle = '#e8b84a';
    x.lineWidth = s * 0.035;
    x.beginPath();
    x.moveTo(px - s * (o.f ? 0.3 : 0.17), py - s * (o.f ? 0.05 : 0.17));
    x.quadraticCurveTo(
      px,
      py - s * (o.f ? -0.01 : 0.13),
      px + s * (o.f ? 0.3 : 0.17),
      py - s * (o.f ? 0.05 : 0.17),
    );
    x.stroke();
    x.lineCap = 'round';
    x.strokeStyle = o.c;
    x.lineWidth = s * 0.09;
    for (const [a, b, c, d] of o.arms) {
      x.strokeStyle = o.c;
      x.lineWidth = s * 0.09;
      x.beginPath();
      x.moveTo(px + a * s * 0.14, py - s * 0.6);
      x.quadraticCurveTo(px + b * s * 0.6, py - s * c, px + b * s, py - s * d);
      x.stroke();
      x.fillStyle = '#c98d62';
      x.beginPath();
      x.arc(px + b * s, py - s * d, s * 0.045, 0, TAU);
      x.fill();
    }
    x.fillStyle = '#c98d62';
    x.fillRect(px - s * 0.04, py - s * 0.72, s * 0.08, s * 0.1);
    x.beginPath();
    x.ellipse(px, py - s * 0.8, s * 0.1, s * 0.12, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#2a1612';
    x.beginPath();
    x.ellipse(px, py - s * 0.85, s * 0.112, s * 0.1, 0, Math.PI, TAU);
    x.fill();
    if (o.f) {
      x.beginPath();
      x.arc(px + s * 0.09, py - s * 0.9, s * 0.06, 0, TAU);
      x.fill();
      const v = new Path2D();
      v.moveTo(px - s * 0.13, py - s * 0.62);
      v.quadraticCurveTo(px + s * 0.1, py - s * 0.4, px + s * 0.26, py - s * 0.1);
      v.lineTo(px + s * 0.34, py - s * 0.13);
      v.quadraticCurveTo(px + s * 0.2, py - s * 0.45, px - s * 0.04, py - s * 0.65);
      v.closePath();
      x.fillStyle = o.d;
      x.fill(v);
      line(x, v, 'rgba(70,20,20,.35)', 1);
    } else {
      x.fillStyle = o.d;
      x.beginPath();
      x.ellipse(px, py - s * 0.9, s * 0.135, s * 0.075, 0, 0, TAU);
      x.fill();
      x.beginPath();
      x.ellipse(px + s * 0.02, py - s * 0.95, s * 0.09, s * 0.06, 0.2, 0, TAU);
      x.fill();
    }
  };
  Object.assign(EV, {
    haldi(x) {
      halo(x, '#ffd75a');
      shadow(x, cx, 352, 150);
      const p = new Path2D();
      p.moveTo(110, 226);
      p.bezierCurveTo(120, 330, 180, 348, cx, 348);
      p.bezierCurveTo(300, 348, 360, 330, 370, 226);
      p.closePath();
      x.fillStyle = metal(x, 110, 370);
      x.fill(p);
      line(x, p);
      x.fillStyle = '#a8711f';
      x.beginPath();
      x.ellipse(cx, 226, 131, 34, 0, 0, TAU);
      x.fill();
      const g = x.createRadialGradient(215, 212, 8, cx, 222, 120);
      g.addColorStop(0, '#ffe75a');
      g.addColorStop(1, '#e8a510');
      x.fillStyle = g;
      x.beginPath();
      x.ellipse(cx, 223, 119, 28, 0, 0, TAU);
      x.fill();
      for (let i = 0; i < 7; i++) {
        x.strokeStyle = al('#fff6a8', 0.5);
        x.lineWidth = 3;
        x.beginPath();
        x.ellipse(228 + i * 4, 220 + i, 86 - i * 12, 18 - i * 2.4, 0, 0.4, 4.6);
        x.stroke();
      }
      lv(x, 330, 214, 0.9, 110);
      lv(x, 326, 216, 0.5, 120);
      fls(x, [
        ['marigold', 116, 336, 36, MG],
        ['marigold', 372, 340, 32, MG],
        ['jasmine', 160, 364, 22, JS],
        ['jasmine', 334, 366, 20, JS],
        ['marigold', 78, 364, 24, MG],
      ]);
      x.strokeStyle = '#d98a2a';
      x.lineCap = 'round';
      for (const [a, b, l] of [
        [296, 374, 34],
        [276, 384, 26],
      ]) {
        x.lineWidth = 17;
        x.beginPath();
        x.moveTo(a - 60, b);
        x.lineTo(a - 60 + l, b - 9);
        x.stroke();
      }
    },
    mehndi(x) {
      halo(x, '#a8c88a');
      const p = new Path2D(),
        sk = '#e0a67c';
      p.moveTo(186, 420);
      p.quadraticCurveTo(196, 350, 168, 292);
      p.quadraticCurveTo(142, 250, 112, 214);
      p.quadraticCurveTo(104, 190, 126, 190);
      p.quadraticCurveTo(160, 206, 186, 238);
      p.quadraticCurveTo(184, 150, 172, 84);
      p.quadraticCurveTo(174, 62, 191, 68);
      p.quadraticCurveTo(208, 120, 214, 190);
      p.quadraticCurveTo(214, 110, 220, 46);
      p.quadraticCurveTo(232, 28, 244, 46);
      p.quadraticCurveTo(252, 120, 250, 190);
      p.quadraticCurveTo(260, 120, 274, 62);
      p.quadraticCurveTo(290, 50, 298, 68);
      p.quadraticCurveTo(296, 140, 284, 204);
      p.quadraticCurveTo(300, 160, 322, 118);
      p.quadraticCurveTo(338, 110, 342, 128);
      p.quadraticCurveTo(334, 200, 312, 262);
      p.quadraticCurveTo(296, 340, 304, 420);
      p.closePath();
      const g = x.createLinearGradient(110, 0, 340, 0);
      g.addColorStop(0, mx(sk, '#ffffff', 0.25));
      g.addColorStop(1, mx(sk, '#8a4020', 0.25));
      x.fillStyle = g;
      x.fill(p);
      line(x, p);
      x.save();
      x.clip(p);
      x.strokeStyle = '#8a2c14';
      x.fillStyle = '#8a2c14';
      x.lineWidth = 3;
      for (const q of [34, 25, 10]) {
        x.beginPath();
        x.arc(246, 262, q, 0, TAU);
        x.stroke();
      }
      for (let i = 0; i < 12; i++)
        at(x, 246, 262, (i / 12) * TAU, 1, () => {
          x.beginPath();
          x.moveTo(-6, -36);
          x.quadraticCurveTo(0, -54, 6, -36);
          x.stroke();
          x.beginPath();
          x.arc(0, -58, 2.6, 0, TAU);
          x.fill();
        });
      for (const [a, b, c, d] of [
        [183, 84, 204, 176],
        [232, 50, 234, 176],
        [286, 74, 268, 184],
        [332, 128, 306, 216],
        [122, 200, 168, 246],
      ])
        for (let i = 0; i < 9; i++) {
          const t = i / 8,
            u = a + (c - a) * t,
            v = b + (d - b) * t;
          x.beginPath();
          i % 3 == 0 ? x.ellipse(u, v, 9, 3, 0, 0, TAU) : x.arc(u, v, i % 3 == 1 ? 5 : 3, 0, TAU);
          i % 2 ? x.fill() : x.stroke();
        }
      for (const y of [346, 358, 392, 404]) {
        x.beginPath();
        x.moveTo(160, y);
        x.quadraticCurveTo(246, y + 14, 330, y);
        x.stroke();
      }
      for (let i = 0; i < 9; i++) {
        x.beginPath();
        x.arc(194 + i * 14, 379 + Math.sin((i / 8) * Math.PI) * 6, 5, 0, TAU);
        x.stroke();
      }
      x.restore();
      fls(x, [
        ['rose', 116, 372, 36, PK],
        ['jasmine', 158, 398, 22, JS],
        ['rose', 370, 366, 32, RD],
        ['jasmine', 334, 398, 20, JS],
      ]);
      lv(x, 84, 392, -1.2, 64);
      lv(x, 398, 390, 1.1, 64);
    },
    sangeet(x) {
      halo(x, '#f7b07a');
      shadow(x, cx, 362, 165);
      x.save();
      x.translate(cx, 220);
      x.rotate(-0.2);
      const p = new Path2D();
      p.moveTo(-138, -66);
      p.quadraticCurveTo(0, -124, 138, -74);
      p.lineTo(138, 74);
      p.quadraticCurveTo(0, 124, -138, 66);
      p.closePath();
      const g = x.createLinearGradient(0, -110, 0, 110);
      g.addColorStop(0, '#f0a060');
      g.addColorStop(0.35, '#c4522c');
      g.addColorStop(1, '#6e2114');
      x.fillStyle = g;
      x.fill(p);
      line(x, p);
      x.strokeStyle = '#ffe6a8';
      x.lineWidth = 5;
      x.beginPath();
      for (let i = 0; i < 9; i++) {
        const u = -138 + i * 34.5;
        x[i ? 'lineTo' : 'moveTo'](u, i % 2 ? 88 : -88);
      }
      x.stroke();
      x.lineWidth = 3;
      x.strokeStyle = '#fff6da';
      x.beginPath();
      for (let i = 0; i < 9; i++) {
        const u = -138 + i * 34.5;
        x[i ? 'lineTo' : 'moveTo'](u, i % 2 ? -88 : 88);
      }
      x.stroke();
      for (const [u, w, h] of [
        [138, 26, 76],
        [-138, 24, 68],
      ]) {
        x.fillStyle = '#e0a83a';
        x.beginPath();
        x.ellipse(u, 0, w + 7, h + 7, 0, 0, TAU);
        x.fill();
        x.fillStyle = '#fff2dc';
        x.beginPath();
        x.ellipse(u, 0, w, h, 0, 0, TAU);
        x.fill();
        x.fillStyle = 'rgba(70,30,20,.75)';
        x.beginPath();
        x.ellipse(u, 0, w * 0.45, h * 0.42, 0, 0, TAU);
        x.fill();
      }
      x.restore();
      x.strokeStyle = '#8a4a22';
      x.lineCap = 'round';
      x.lineWidth = 11;
      x.beginPath();
      x.moveTo(74, 376);
      x.lineTo(196, 342);
      x.stroke();
      x.beginPath();
      x.moveTo(406, 384);
      x.quadraticCurveTo(330, 372, 300, 336);
      x.stroke();
      for (let i = 0; i < 11; i++)
        at(x, 126 + i * 22, 122 - Math.sin((i / 10) * Math.PI) * 46 + i * -3.4, r(0, 6), 1, () =>
          F.marigold(x, 14, i % 3 ? MG : JS),
        );
      fls(x, [
        ['marigold', 98, 346, 26, MG],
        ['rose', 388, 346, 30, RD],
        ['jasmine', 360, 384, 20, JS],
      ]);
    },
    wedding(x) {
      halo(x, '#ffc67a');
      shadow(x, cx, 392, 180);
      for (const u of [96, 384]) pole(x, u, 150, 386);
      canopy(x, '#d8344a', '#a5162c');
      for (const k of [-1, 1]) {
        const p = new Path2D();
        p.moveTo(cx + k * 140, 156);
        p.quadraticCurveTo(cx + k * 60, 190, cx + k * 124, 270);
        p.quadraticCurveTo(cx + k * 142, 330, cx + k * 134, 384);
        p.lineTo(cx + k * 158, 384);
        p.lineTo(cx + k * 150, 156);
        p.closePath();
        cloth(x, p, '#f7c25a', '#e89a2a', cx + k * 60, cx + k * 160);
      }
      const p = new Path2D();
      p.moveTo(176, 320);
      p.lineTo(304, 320);
      p.lineTo(286, 384);
      p.lineTo(194, 384);
      p.closePath();
      x.fillStyle = '#b4502e';
      x.fill(p);
      line(x, p);
      x.strokeStyle = 'rgba(255,220,180,.5)';
      x.lineWidth = 2;
      for (const y of [336, 352, 368]) {
        x.beginPath();
        x.moveTo(180, y);
        x.lineTo(300, y);
        x.stroke();
      }
      x.strokeStyle = '#6a3a1c';
      x.lineWidth = 11;
      x.lineCap = 'round';
      for (const [a, b] of [
        [190, 290],
        [290, 190],
      ]) {
        x.beginPath();
        x.moveTo(a, 318);
        x.lineTo(b, 302);
        x.stroke();
      }
      flame(x, 222, 312, 62);
      flame(x, 262, 312, 70);
      flame(x, 240, 314, 98);
      fls(x, [
        ['marigold', 160, 386, 22, MG],
        ['marigold', 322, 386, 22, MG],
        ['rose', 134, 396, 20, RD],
        ['rose', 348, 396, 20, RD],
      ]);
    },
    nikah(x) {
      halo(x, '#a8d0c0');
      shadow(x, cx, 376, 150);
      const g = x.createLinearGradient(100, 0, 380, 0);
      g.addColorStop(0, '#2f8a78');
      g.addColorStop(1, '#14544a');
      const q = new Path2D();
      q.moveTo(92, 356);
      q.lineTo(150, 120);
      q.lineTo(330, 120);
      q.lineTo(388, 356);
      q.closePath();
      x.fillStyle = '#fff6e2';
      x.fill(q);
      line(x, q);
      x.lineWidth = 5;
      x.strokeStyle = '#c99a3c';
      const q2 = new Path2D();
      q2.moveTo(116, 340);
      q2.lineTo(164, 136);
      q2.lineTo(316, 136);
      q2.lineTo(364, 340);
      q2.closePath();
      x.stroke(q2);
      x.fillStyle = g;
      x.fill(archP(cx, 218, 74, 84));
      x.strokeStyle = '#e8c46a';
      x.lineWidth = 3;
      x.stroke(archP(cx, 218, 74, 84));
      x.fillStyle = '#f4d98a';
      x.beginPath();
      x.arc(236, 182, 16, 0, TAU);
      x.arc(243, 177, 14, 0, TAU, true);
      x.fill('evenodd');
      for (let i = 0; i < 6; i++) {
        x.strokeStyle = 'rgba(60,90,80,.6)';
        x.lineWidth = 3;
        const y = 240 + i * 16,
          w = 72 + i * 5;
        x.beginPath();
        x.moveTo(cx - w, y);
        for (let k = 1; k < 9; k++) x.lineTo(cx - w + (k * w) / 4, y + (k % 2 ? 3 : -2));
        x.stroke();
      }
      x.save();
      x.translate(330, 318);
      x.rotate(0.65);
      const n = x.createLinearGradient(-8, 0, 8, 0);
      n.addColorStop(0, '#f7dd92');
      n.addColorStop(1, '#a06a1e');
      x.fillStyle = n;
      x.beginPath();
      x.moveTo(-8, -150);
      x.lineTo(8, -150);
      x.lineTo(8, -12);
      x.lineTo(0, 14);
      x.lineTo(-8, -12);
      x.fill();
      x.fillStyle = '#14544a';
      x.fillRect(-9, -120, 18, 56);
      x.restore();
      fls(x, [
        ['rose', 104, 356, 40, WH],
        ['rose', 150, 378, 30, PK],
        ['jasmine', 76, 322, 20, JS],
        ['jasmine', 186, 392, 18, JS],
      ]);
      lv(x, 70, 376, -1.1, 66);
      lv(x, 128, 320, 0.1, 56);
    },
    reception(x) {
      halo(x, '#f4c9a0');
      shadow(x, cx, 398, 180);
      const p = new Path2D();
      p.moveTo(82, 392);
      p.lineTo(82, 190);
      p.quadraticCurveTo(90, 64, cx, 56);
      p.quadraticCurveTo(390, 64, 398, 190);
      p.lineTo(398, 392);
      x.strokeStyle = '#d9a64a';
      x.lineWidth = 9;
      x.stroke(p);
      for (let i = 0; i < 34; i++) {
        const t = i / 33,
          a = Math.PI * (1 - t),
          u = cx + Math.cos(a) * 158,
          v = t < 0.12 || t > 0.88 ? 0 : 0;
        at(x, u + r(-6, 6), 204 - Math.sin(a) * 146 + r(-6, 6), r(0, 6), 1, () =>
          i % 3 ? F.rose(x, r(15, 24), i % 2 ? PK : WH) : F.jasmine(x, 16, JS),
        );
        if (i % 4 == 1) lv(x, u, 204 - Math.sin(a) * 146, a + 1.6, 40);
      }
      const s = new Path2D();
      s.moveTo(140, 330);
      s.quadraticCurveTo(128, 232, 178, 236);
      s.quadraticCurveTo(210, 206, cx, 206);
      s.quadraticCurveTo(270, 206, 302, 236);
      s.quadraticCurveTo(352, 232, 340, 330);
      s.closePath();
      const g = x.createLinearGradient(0, 206, 0, 330);
      g.addColorStop(0, '#e58a98');
      g.addColorStop(1, '#a83a56');
      x.fillStyle = g;
      x.fill(s);
      x.strokeStyle = '#dba84a';
      x.lineWidth = 6;
      x.stroke(s);
      for (let i = 0; i < 9; i++) {
        x.fillStyle = 'rgba(110,20,50,.5)';
        x.beginPath();
        x.arc(176 + i * 16, 256 + (i % 2) * 22, 3.2, 0, TAU);
        x.fill();
      }
      x.fillStyle = '#c65a72';
      x.fillRect(134, 308, 212, 48);
      x.strokeStyle = '#dba84a';
      x.strokeRect(134, 308, 212, 48);
      for (const u of [150, 330]) {
        x.fillStyle = '#b98432';
        x.fillRect(u - 5, 356, 10, 34);
      }
      for (const u of [172, 308]) {
        x.save();
        x.translate(u, 300);
        x.rotate(u < cx ? 0.2 : -0.2);
        x.fillStyle = '#fff0dc';
        x.fillRect(-19, -19, 38, 38);
        x.restore();
      }
      fls(x, [
        ['rose', 86, 380, 30, PK],
        ['rose', 392, 380, 30, PK],
        ['rose', 120, 392, 20, WH],
        ['rose', 360, 392, 20, WH],
      ]);
    },
    engagement(x) {
      halo(x, '#f7c6c0');
      shadow(x, cx, 356, 130);
      const ring = (u, v, R0, t, gem) => {
        x.save();
        x.translate(u, v);
        x.rotate(t);
        x.lineWidth = 19;
        const g = x.createLinearGradient(-R0, -R0, R0, R0);
        g.addColorStop(0, '#fff0b4');
        g.addColorStop(0.45, '#dca53c');
        g.addColorStop(1, '#8a5618');
        x.strokeStyle = g;
        x.beginPath();
        x.ellipse(0, 0, R0, R0 * 0.96, 0, 0, TAU);
        x.stroke();
        x.lineWidth = 2;
        x.strokeStyle = 'rgba(110,60,20,.6)';
        for (const q of [R0 - 10, R0 + 10]) {
          x.beginPath();
          x.ellipse(0, 0, q, q * 0.96, 0, 0, TAU);
          x.stroke();
        }
        if (gem) {
          const y = -R0 - 30;
          [
            ['#eaf8ff', -32, 0, 0],
            ['#bfe0f0', 0, 32, 0],
            ['#8fc0da', -32, 32, 1],
          ].forEach(([c, a, b, k]) => {
            x.fillStyle = c;
            x.beginPath();
            if (k) {
              x.moveTo(a, y);
              x.lineTo(b, y);
              x.lineTo(0, y + 38);
            } else {
              x.moveTo(a, y);
              x.lineTo(a * 0.5 - (b ? -8 : 8), y - 20);
              x.lineTo(b || 0, y - (b ? 0 : 20));
              x.lineTo(0, y + 38);
            }
            x.fill();
          });
          x.strokeStyle = 'rgba(60,100,130,.7)';
          x.beginPath();
          x.moveTo(-32, y);
          x.lineTo(-16, y - 20);
          x.lineTo(16, y - 20);
          x.lineTo(32, y);
          x.lineTo(0, y + 38);
          x.closePath();
          x.moveTo(-32, y);
          x.lineTo(32, y);
          x.moveTo(-10, y);
          x.lineTo(0, y + 38);
          x.lineTo(10, y);
          x.stroke();
        }
        x.restore();
      };
      ring(286, 240, 74, 0.35, 0);
      ring(192, 226, 82, -0.3, 1);
      x.save();
      x.beginPath();
      x.rect(236, 240, 60, 80);
      x.clip();
      ring(286, 240, 74, 0.35, 0);
      x.restore();
      fls(x, [
        ['rose', 150, 340, 46, RD],
        ['rose', 222, 356, 38, PK],
        ['rose', 306, 350, 42, WH],
        ['rose', 360, 330, 30, RD],
        ['jasmine', 112, 362, 20, JS],
        ['jasmine', 268, 378, 20, JS],
        ['jasmine', 348, 374, 18, JS],
      ]);
      lv(x, 104, 330, -1, 66);
      lv(x, 390, 340, 1.1, 66);
    },
    tilak(x) {
      halo(x, '#f5b48a');
      shadow(x, cx, 350, 165);
      const e = (a, b, c) => {
        x.fillStyle = c;
        x.beginPath();
        x.ellipse(cx, 284, a, b, 0, 0, TAU);
        x.fill();
      };
      x.fillStyle = '#8a5618';
      x.beginPath();
      x.ellipse(cx, 296, 176, 62, 0, 0, TAU);
      x.fill();
      e(176, 62, metal(x, 64, 416));
      e(150, 48, metal(x, 80, 420, '#ffeeb4', '#e0ae4a', '#a8701f'));
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU;
        x.fillStyle = 'rgba(120,70,20,.5)';
        x.beginPath();
        x.arc(cx + Math.cos(a) * 163, 284 + Math.sin(a) * 55, 3, 0, TAU);
        x.fill();
      }
      const bowl = (u, v, c) => {
        x.fillStyle = metal(x, u - 34, u + 34);
        x.beginPath();
        x.ellipse(u, v, 34, 26, 0, 0, Math.PI);
        x.fill();
        x.fillStyle = c;
        x.beginPath();
        x.ellipse(u, v, 34, 11, 0, 0, TAU);
        x.fill();
        x.strokeStyle = '#8a5618';
        x.lineWidth = 2;
        x.stroke();
      };
      bowl(158, 268, '#c4182c');
      bowl(228, 302, '#fff4da');
      for (let i = 0; i < 22; i++) {
        x.fillStyle = '#e9d9b0';
        x.beginPath();
        x.ellipse(228 + r(-26, 26), 301 + r(-7, 7), 4, 1.8, r(0, 3), 0, TAU);
        x.fill();
      }
      const n = x.createRadialGradient(306, 214, 6, 320, 238, 60);
      n.addColorStop(0, '#c08a58');
      n.addColorStop(1, '#5a3218');
      x.fillStyle = n;
      x.beginPath();
      x.ellipse(322, 240, 50, 46, 0, 0, TAU);
      x.fill();
      x.strokeStyle = 'rgba(240,200,150,.35)';
      for (let i = 0; i < 14; i++) {
        x.beginPath();
        x.moveTo(322 + r(-10, 10), 196);
        x.quadraticCurveTo(322 + (i - 7) * 8, 240, 322 + r(-20, 20), 284);
        x.stroke();
      }
      x.strokeStyle = '#d8203a';
      x.lineWidth = 6;
      x.beginPath();
      x.ellipse(322, 240, 51, 13, 0, 0, Math.PI);
      x.stroke();
      x.fillStyle = '#b8542a';
      x.beginPath();
      x.moveTo(204, 240);
      x.quadraticCurveTo(238, 284, 272, 240);
      x.fill();
      flame(x, 238, 240, 48);
      fls(x, [
        ['marigold', 130, 322, 24, MG],
        ['marigold', 352, 316, 24, MG],
        ['rose', 292, 326, 20, RD],
        ['jasmine', 176, 334, 16, JS],
      ]);
    },
    puja(x) {
      halo(x, '#ffcf8a');
      shadow(x, cx, 388, 130);
      urn(x, cx, 384, 132);
      for (const a of [-1.1, -0.62, -0.2, 0.2, 0.62, 1.1])
        at(x, cx, 252, a, 1, () => leaf(x, 112, 24, '#7fae58', '#2f6a40'));
      const n = x.createRadialGradient(222, 166, 6, cx, 194, 64);
      n.addColorStop(0, '#c8925c');
      n.addColorStop(1, '#6a3a1c');
      x.fillStyle = n;
      x.beginPath();
      x.moveTo(cx, 112);
      x.bezierCurveTo(300, 150, 300, 240, cx, 248);
      x.bezierCurveTo(180, 240, 180, 150, cx, 112);
      x.fill();
      x.strokeStyle = '#d8203a';
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(188, 206);
      x.quadraticCurveTo(cx, 226, 292, 206);
      x.stroke();
      x.fillStyle = '#c4182c';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        x.beginPath();
        x.ellipse(cx + Math.cos(a) * 22, 326 + Math.sin(a) * 22, 9, 5, a, 0, TAU);
        x.fill();
      }
      x.beginPath();
      x.arc(cx, 326, 8, 0, TAU);
      x.fill();
      for (const u of [104, 376]) {
        x.fillStyle = '#b8542a';
        x.beginPath();
        x.moveTo(u - 34, 360);
        x.quadraticCurveTo(u, 404, u + 34, 360);
        x.fill();
        flame(x, u, 362, 42);
      }
      fls(x, [
        ['marigold', 156, 388, 24, MG],
        ['marigold', 324, 388, 24, MG],
        ['jasmine', 190, 400, 17, JS],
        ['jasmine', 292, 400, 17, JS],
      ]);
    },
    baraat(x) {
      halo(x, '#f7c37a');
      shadow(x, cx, 392, 165);
      const b = '#fdf6ea',
        d = '#d9c6ae';
      x.strokeStyle = b;
      x.lineCap = 'round';
      x.lineJoin = 'round';
      for (const [l, c] of [
        [
          [
            [158, 270],
            [142, 322],
            [160, 384],
          ],
          d,
        ],
        [
          [
            [318, 270],
            [352, 306],
            [330, 344],
          ],
          d,
        ],
        [
          [
            [184, 276],
            [186, 330],
            [178, 388],
          ],
          b,
        ],
        [
          [
            [296, 276],
            [306, 330],
            [298, 388],
          ],
          b,
        ],
      ]) {
        x.strokeStyle = c;
        x.lineWidth = 21;
        x.beginPath();
        l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p));
        x.stroke();
        x.fillStyle = '#6a4a34';
        x.fillRect(l[2][0] - 12, l[2][1] - 2, 24, 11);
      }
      x.strokeStyle = '#e8d8c0';
      x.lineWidth = 24;
      x.beginPath();
      x.moveTo(140, 236);
      x.quadraticCurveTo(92, 250, 96, 330);
      x.stroke();
      const p = new Path2D();
      p.moveTo(136, 238);
      p.quadraticCurveTo(160, 204, 250, 220);
      p.quadraticCurveTo(300, 206, 322, 130);
      p.quadraticCurveTo(330, 96, 360, 84);
      p.lineTo(366, 66);
      p.lineTo(376, 88);
      p.quadraticCurveTo(396, 112, 420, 150);
      p.quadraticCurveTo(416, 172, 394, 164);
      p.quadraticCurveTo(374, 152, 366, 158);
      p.quadraticCurveTo(356, 230, 330, 272);
      p.quadraticCurveTo(300, 306, 220, 292);
      p.quadraticCurveTo(140, 300, 136, 238);
      const g = x.createLinearGradient(0, 90, 0, 300);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#dfcdb4');
      x.fillStyle = g;
      x.fill(p);
      line(x, p);
      x.fillStyle = '#3a2018';
      x.beginPath();
      x.arc(381, 114, 5, 0, TAU);
      x.fill();
      x.strokeStyle = '#c4182c';
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(400, 132);
      x.lineTo(392, 162);
      x.moveTo(360, 92);
      x.lineTo(396, 150);
      x.stroke();
      const s = new Path2D();
      s.moveTo(172, 214);
      s.quadraticCurveTo(230, 200, 286, 214);
      s.lineTo(296, 300);
      s.quadraticCurveTo(230, 318, 166, 300);
      s.closePath();
      cloth(x, s, '#d8304a', '#a5162c', 166, 296);
      x.strokeStyle = '#f0bf4a';
      x.lineWidth = 7;
      x.beginPath();
      x.moveTo(166, 298);
      x.quadraticCurveTo(230, 316, 296, 298);
      x.stroke();
      const t = new Path2D();
      t.moveTo(202, 224);
      t.quadraticCurveTo(196, 140, 214, 128);
      t.lineTo(252, 128);
      t.quadraticCurveTo(272, 150, 262, 224);
      t.closePath();
      cloth(x, t, '#fff0cc', '#ecd3a0', 200, 266);
      x.strokeStyle = '#f6e2b4';
      x.lineWidth = 17;
      x.beginPath();
      x.moveTo(250, 142);
      x.quadraticCurveTo(290, 170, 320, 176);
      x.stroke();
      x.beginPath();
      x.moveTo(228, 222);
      x.quadraticCurveTo(262, 244, 250, 296);
      x.stroke();
      x.fillStyle = '#c98d62';
      x.fillRect(224, 112, 18, 20);
      x.beginPath();
      x.ellipse(235, 98, 19, 23, 0, 0, TAU);
      x.fill();
      x.fillStyle = '#c4182c';
      x.beginPath();
      x.ellipse(233, 80, 28, 16, -0.1, 0, TAU);
      x.fill();
      x.beginPath();
      x.ellipse(230, 68, 18, 12, 0.2, 0, TAU);
      x.fill();
      x.strokeStyle = '#f0bf4a';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(236, 62);
      x.quadraticCurveTo(240, 36, 256, 34);
      x.stroke();
      for (let i = 0; i < 10; i++)
        at(x, 318 + i * 4, 146 + Math.sin((i / 9) * Math.PI) * -4 + i * 11, r(0, 6), 1, () =>
          F.marigold(x, 10, i % 3 ? MG : JS),
        );
      fls(x, [
        ['marigold', 116, 390, 20, MG],
        ['marigold', 378, 390, 20, MG],
        ['rose', 400, 378, 16, RD],
      ]);
    },
    anand(x) {
      halo(x, '#ffd27a');
      shadow(x, cx, 392, 170);
      for (const u of [96, 384]) pole(x, u, 150, 386);
      canopy(x, '#f7c03a', '#e2861e');
      x.fillStyle = '#fffaf0';
      const p = new Path2D();
      p.moveTo(136, 384);
      p.lineTo(136, 300);
      p.quadraticCurveTo(cx, 280, 344, 300);
      p.lineTo(344, 384);
      p.closePath();
      x.fill(p);
      line(x, p);
      const q = new Path2D();
      q.moveTo(150, 306);
      q.quadraticCurveTo(170, 250, cx, 246);
      q.quadraticCurveTo(310, 250, 330, 306);
      q.quadraticCurveTo(cx, 326, 150, 306);
      cloth(x, q, '#2f5fae', '#1f3f80', 150, 330);
      x.strokeStyle = '#f0c04a';
      x.lineWidth = 7;
      x.beginPath();
      x.moveTo(150, 306);
      x.quadraticCurveTo(cx, 326, 330, 306);
      x.stroke();
      for (let i = 0; i < 7; i++)
        at(x, 178 + i * 21, 282 + Math.sin((i / 6) * Math.PI) * 7, 0, 1, () => {
          x.fillStyle = '#f4c95a';
          for (let k = 0; k < 6; k++) {
            x.beginPath();
            x.arc(Math.cos(k * 1.047) * 5, Math.sin(k * 1.047) * 5, 3, 0, TAU);
            x.fill();
          }
        });
      x.strokeStyle = '#d9a64a';
      x.lineWidth = 7;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(332, 270);
      x.lineTo(296, 206);
      x.stroke();
      x.strokeStyle = '#ffffff';
      for (let i = 0; i < 26; i++) {
        x.lineWidth = 2.4;
        x.beginPath();
        x.moveTo(296, 206);
        x.quadraticCurveTo(270 + r(-14, 14), 170, 232 + r(-22, 28), 190 + r(-18, 34));
        x.stroke();
      }
      fls(x, [
        ['marigold', 150, 382, 24, MG],
        ['marigold', 196, 390, 20, MG],
        ['rose', cx, 388, 24, WH],
        ['marigold', 286, 390, 20, MG],
        ['marigold', 332, 382, 24, MG],
      ]);
    },
  });
  EV.walima = (x) => {
    halo(x, '#e8c99a');
    shadow(x, cx, 384, 170);
    x.fillStyle = metal(x, 80, 400);
    x.beginPath();
    x.ellipse(cx, 350, 166, 36, 0, 0, TAU);
    x.fill();
    x.strokeStyle = '#8a5618';
    x.lineWidth = 2;
    x.stroke();
    const g = x.createRadialGradient(210, 240, 10, cx, 300, 170);
    g.addColorStop(0, '#fff0c4');
    g.addColorStop(1, '#d99a3a');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(108, 344);
    x.quadraticCurveTo(150, 226, cx, 214);
    x.quadraticCurveTo(330, 226, 372, 344);
    x.quadraticCurveTo(cx, 372, 108, 344);
    x.fill();
    for (let i = 0; i < 520; i++) {
      const t = Math.sqrt(R()),
        a = r(Math.PI, TAU),
        u = cx + Math.cos(a) * 126 * t,
        v = 346 + Math.sin(a) * 124 * t;
      x.strokeStyle = ['#fffaf0', '#f7d27a', '#e8963a', '#fff3d0'][i % 4];
      x.lineWidth = 3.4;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(u, v);
      const q = r(0, 3);
      x.lineTo(u + Math.cos(q) * 11, v + Math.sin(q) * 6);
      x.stroke();
    }
    for (let i = 0; i < 9; i++) lv(x, cx + r(-80, 80), 300 + r(-40, 36), r(0, 6), 24);
    for (let i = 0; i < 14; i++) {
      x.fillStyle = i % 2 ? '#b8202c' : '#7a4a24';
      x.beginPath();
      x.ellipse(cx + r(-90, 90), 306 + r(-44, 30), 7, 5, r(0, 3), 0, TAU);
      x.fill();
    }
    for (const k of [-22, 8, 34]) {
      x.strokeStyle = 'rgba(255,255,255,.75)';
      x.lineWidth = 9;
      x.save();
      x.filter = 'blur(5px)';
      x.beginPath();
      x.moveTo(cx + k, 196);
      x.bezierCurveTo(cx + k - 30, 160, cx + k + 30, 130, cx + k - 4, 84);
      x.stroke();
      x.restore();
    }
    fls(x, [
      ['rose', 92, 372, 28, WH],
      ['rose', 388, 372, 28, PK],
      ['jasmine', 126, 388, 18, JS],
      ['jasmine', 354, 388, 18, JS],
    ]);
  };
}
function renderEvents() {
  const o = {};
  Object.keys(EV).forEach((k, i) => {
    const c = cv(480, 440),
      x = c.getContext('2d');
    seed(i + 40);
    EV[k](x);
    o[k] = [finish(c, 0.9, 1), 0.84];
  });
  return o;
}
