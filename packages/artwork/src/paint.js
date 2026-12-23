// Original painted artwork, drawn by code. Each painter returns a canvas.
let sd = 1;
const R = () => {
    sd = (sd * 16807) % 2147483647;
    return sd / 2147483647;
  },
  r = (a, b) => a + R() * (b - a),
  seed = (n) => {
    sd = n * 7919 + 13;
    R();
    R();
  };
const h2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
  mx = (a, b, t) => {
    const x = h2(a),
      y = h2(b);
    return (
      '#' +
      x
        .map((v, i) =>
          Math.round(v + (y[i] - v) * t)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  },
  al = (c, a) => {
    const x = h2(c);
    return `rgba(${x},${a})`;
  };
const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const TAU = Math.PI * 2;
// ---- paper and pigment texture ----
function noise(w, h, cell, oct, sdv) {
  seed(sdv);
  const c = cv(w, h),
    x = c.getContext('2d');
  x.fillStyle = '#808080';
  x.fillRect(0, 0, w, h);
  for (let o = 0; o < oct; o++) {
    const s = cell / 2 ** o,
      n = cv(Math.ceil(w / s) + 2, Math.ceil(h / s) + 2),
      y = n.getContext('2d'),
      d = y.createImageData(n.width, n.height);
    for (let i = 0; i < d.data.length; i += 4) {
      d.data[i] = d.data[i + 1] = d.data[i + 2] = R() * 255;
      d.data[i + 3] = 255;
    }
    y.putImageData(d, 0, 0);
    x.globalAlpha = 0.55 / (o * 0.5 + 1);
    x.imageSmoothingQuality = 'high';
    x.drawImage(n, -s / 2, -s / 2, n.width * s, n.height * s);
  }
  return c;
}
let N1, N2;
function finish(c, amt = 1, fine) {
  N1 = N1 || noise(900, 1700, 130, 4, 3);
  N2 = N2 || noise(900, 1700, 3, 2, 9);
  const o = cv(c.width, c.height),
    x = o.getContext('2d');
  x.filter = fine ? 'url(#fin)' : 'url(#wob)';
  x.drawImage(c, 0, 0);
  x.filter = 'none';
  const t = cv(c.width, c.height),
    y = t.getContext('2d');
  for (const [n, m, a] of [
    [N1, 'soft-light', 0.6],
    [N2, 'soft-light', 0.34],
  ]) {
    y.globalCompositeOperation = 'source-over';
    y.clearRect(0, 0, t.width, t.height);
    y.drawImage(n, 0, 0, c.width, c.height);
    y.globalCompositeOperation = 'destination-in';
    y.drawImage(o, 0, 0);
    x.globalCompositeOperation = m;
    x.globalAlpha = a * amt;
    x.drawImage(t, 0, 0);
  }
  x.globalCompositeOperation = 'source-over';
  x.globalAlpha = 1;
  return o;
}
// ---- flowers ----
function petal(x, l, w, a, b, { rag = 0.06, v = 6, rim = 0.5, tip = 0 } = {}) {
  // base at 0,0 pointing up
  const g = x.createRadialGradient(0, 0, l * 0.05, 0, -l * 0.25, l * 1.02);
  g.addColorStop(0, b);
  g.addColorStop(0.45, mx(b, a, 0.55));
  g.addColorStop(0.85, a);
  g.addColorStop(1, mx(a, '#ffffff', 0.3));
  const p = new Path2D(),
    j = () => r(1 - rag, 1 + rag),
    wl = w * j(),
    wr = w * j();
  p.moveTo(0, 0);
  p.bezierCurveTo(-wl * 0.55, -l * 0.18, -wl * 1.05, -l * 0.72 * j(), -wl * 0.42, -l * 0.96 * j());
  p.quadraticCurveTo(-w * 0.16, -l * (1.04 + tip) * j(), r(-0.05, 0.05) * w, -l * (0.98 + tip));
  p.quadraticCurveTo(w * 0.2, -l * (1.05 + tip) * j(), wr * 0.46, -l * 0.94 * j());
  p.bezierCurveTo(wr * 1.05, -l * 0.7 * j(), wr * 0.55, -l * 0.18, 0, 0);
  x.fillStyle = g;
  x.fill(p);
  x.save();
  x.clip(p);
  x.lineWidth = l * 0.012 + 0.3;
  for (let i = 0; i < v; i++) {
    const k = (i / (v - 1) - 0.5) * 1.5;
    x.strokeStyle = al(mx(b, '#3a0a18', 0.25), r(0.1, 0.28));
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(k * w * 0.7, -l * 0.45, k * w * 0.75, -l * r(0.62, 0.9));
    x.stroke();
  }
  x.strokeStyle = al(mx(a, '#ffffff', 0.75), rim);
  x.lineWidth = l * 0.07;
  x.stroke(p);
  x.restore();
  x.strokeStyle = al(mx(b, '#30101a', 0.45), 0.42);
  x.lineWidth = 0.8;
  x.stroke(p);
}
const at = (x, px, py, a, s, f) => {
  x.save();
  x.translate(px, py);
  x.rotate(a);
  x.scale(s, s);
  f(x);
  x.restore();
};
const F = {
  rose(x, R0, [a, b]) {
    const rings = [
      [9, 1, 0.62],
      [8, 0.84, 0.56],
      [7, 0.68, 0.5],
      [6, 0.52, 0.42],
      [5, 0.37, 0.32],
      [4, 0.24, 0.22],
    ];
    rings.forEach(([n, l, w], k) => {
      const o = r(0, 6);
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate(o + (i / n) * TAU + r(-0.12, 0.12));
        x.shadowColor = al(mx(b, '#3a0a18', 0.5), 0.55);
        x.shadowBlur = R0 * 0.09;
        const t = k / 7;
        petal(x, R0 * l * r(0.93, 1.05), R0 * w, mx(a, b, t * 0.65), mx(b, '#5a1020', t * 0.45), {
          v: 5,
          rag: 0.09,
        });
        x.restore();
      }
    });
    x.fillStyle = al(mx(b, '#4a0a18', 0.5), 0.6);
    x.beginPath();
    x.arc(0, 0, R0 * 0.06, 0, TAU);
    x.fill();
  },
  peony(x, R0, [a, b]) {
    for (let k = 0; k < 8; k++) {
      const n = 11 - k,
        l = 1 - k * 0.115,
        o = r(0, 6);
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate(o + (i / n) * TAU + r(-0.2, 0.2));
        x.shadowColor = al(mx(b, '#3a0a18', 0.4), 0.45);
        x.shadowBlur = R0 * 0.07;
        petal(
          x,
          R0 * l * r(0.88, 1.06),
          R0 * (0.44 - k * 0.032),
          mx(a, '#ffffff', (k % 2) * 0.12),
          mx(a, b, 0.5 + k * 0.06),
          { v: 4, rag: 0.16 },
        );
        x.restore();
      }
    }
  },
  five(x, R0, [a, b], o = {}) {
    for (let i = 0; i < 5; i++) {
      x.save();
      x.rotate((i / 5) * TAU);
      x.shadowColor = 'rgba(60,20,30,.35)';
      x.shadowBlur = R0 * 0.08;
      petal(x, R0, R0 * (o.w || 0.52), a, b, { v: 5, tip: o.tip || 0, rag: o.rag || 0.05 });
      x.restore();
    }
  },
  frangi(x, R0, [a, b]) {
    F.five(x, R0, [a, b], { w: 0.46 });
    x.fillStyle = al(mx(b, '#a04a00', 0.4), 0.5);
    x.beginPath();
    x.arc(0, 0, R0 * 0.08, 0, TAU);
    x.fill();
  },
  jasmine(x, R0, [a, b]) {
    F.five(x, R0, [a, b], { w: 0.32, tip: 0.12 });
    x.fillStyle = '#e7b84a';
    x.beginPath();
    x.arc(0, 0, R0 * 0.12, 0, TAU);
    x.fill();
  },
  hibiscus(x, R0, [a, b]) {
    F.five(x, R0, [a, b], { w: 0.66, rag: 0.12 });
    x.fillStyle = al(mx(b, '#3a0010', 0.55), 0.55);
    x.beginPath();
    x.arc(0, 0, R0 * 0.17, 0, TAU);
    x.fill();
    x.strokeStyle = '#ffe2a0';
    x.lineWidth = R0 * 0.06;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(R0 * 0.3, -R0 * 0.25, R0 * 0.62, -R0 * 0.62);
    x.stroke();
    for (let i = 0; i < 22; i++) {
      x.fillStyle = i % 2 ? '#f5b52e' : '#ffe08a';
      x.beginPath();
      const t = r(0.55, 1);
      x.arc(R0 * 0.62 * t + (r(-5, 5) * R0) / 60, -R0 * 0.62 * t + (r(-5, 5) * R0) / 60, R0 * 0.035, 0, TAU);
      x.fill();
    }
  },
  marigold(x, R0, [a, b]) {
    for (let k = 0; k < 7; k++) {
      const n = (22 - k * 2.6) | 0,
        l = 1 - k * 0.135,
        o = r(0, 6);
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate(o + (i / n) * TAU);
        x.shadowColor = al(mx(b, '#5a1500', 0.5), 0.5);
        x.shadowBlur = R0 * 0.05;
        petal(x, R0 * l * r(0.9, 1.05), R0 * 0.2, mx(a, '#fff0a0', k * 0.03), b, {
          v: 2,
          rag: 0.2,
          rim: 0.35,
        });
        x.restore();
      }
    }
  },
  boug(x, R0, [a, b]) {
    for (let i = 0; i < 3; i++) {
      x.save();
      x.rotate((i / 3) * TAU + r(-0.2, 0.2));
      petal(x, R0, R0 * 0.6, a, b, { tip: 0.16, v: 7 });
      x.restore();
    }
    for (let i = 0; i < 3; i++) {
      x.fillStyle = '#fff6da';
      x.beginPath();
      x.arc(r(-3, 3), r(-3, 3), R0 * 0.09, 0, TAU);
      x.fill();
    }
  },
  lotus(x, R0, [a, b]) {
    const row = (n, l, sp, w, t) => {
      const o = [];
      for (let i = 0; i < n; i++) o.push((i / (n - 1) - 0.5) * sp);
      o.sort((p, q) => Math.abs(q) - Math.abs(p));
      for (const g of o) {
        x.save();
        x.rotate(g);
        x.shadowColor = al(mx(b, '#401028', 0.4), 0.4);
        x.shadowBlur = R0 * 0.06;
        petal(x, R0 * l * (1 - Math.abs(g) * 0.09), R0 * w, mx(b, a, t), mx(a, '#fffbe8', 0.5), {
          tip: 0.13,
          v: 7,
        });
        x.restore();
      }
    };
    row(9, 1, 2.9, 0.27, 0.25);
    row(7, 0.96, 2, 0.28, 0.45);
    row(5, 0.88, 1.25, 0.27, 0.7);
    row(3, 0.72, 0.6, 0.25, 0.9);
  },
  chinar(x, R0, [a, b]) {
    const p = new Path2D(),
      L = [];
    for (let i = 0; i < 7; i++) {
      const g = (i - 3) * 0.62,
        l = R0 * [0.55, 0.82, 0.95, 1.1, 0.95, 0.82, 0.55][i];
      L.push(
        [Math.sin(g - 0.2) * l * 0.7, -Math.cos(g - 0.2) * l * 0.7],
        [Math.sin(g - 0.07) * l * 0.78, -Math.cos(g - 0.07) * l * 0.78],
        [Math.sin(g) * l, -Math.cos(g) * l],
        [Math.sin(g + 0.07) * l * 0.78, -Math.cos(g + 0.07) * l * 0.78],
        [Math.sin(g + 0.2) * l * 0.7, -Math.cos(g + 0.2) * l * 0.7],
      );
      if (i < 6) L.push([Math.sin(g + 0.31) * R0 * 0.36, -Math.cos(g + 0.31) * R0 * 0.36]);
    }
    p.moveTo(0, R0 * 0.12);
    L.forEach((q) => p.lineTo(...q));
    p.closePath();
    const g = x.createRadialGradient(0, 0, 2, 0, -R0 * 0.3, R0);
    g.addColorStop(0, b);
    g.addColorStop(1, a);
    x.fillStyle = g;
    x.shadowColor = 'rgba(60,20,10,.35)';
    x.shadowBlur = R0 * 0.12;
    x.fill(p);
    x.shadowBlur = 0;
    x.strokeStyle = al(mx(b, '#3a1000', 0.5), 0.5);
    x.lineWidth = 1;
    x.stroke(p);
    for (let i = 0; i < 7; i++) {
      const q = (i - 3) * 0.62;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(Math.sin(q) * R0 * 0.75, -Math.cos(q) * R0 * 0.75);
      x.stroke();
    }
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(4, R0 * 0.25, -3, R0 * 0.5);
    x.stroke();
  },
};
function leaf(x, l, w, a, b) {
  const p = new Path2D();
  p.moveTo(0, 0);
  p.bezierCurveTo(-w, -l * 0.25, -w * 0.8, -l * 0.75, 0, -l);
  p.bezierCurveTo(w * 0.8, -l * 0.75, w, -l * 0.25, 0, 0);
  x.save();
  x.shadowColor = 'rgba(20,40,30,.35)';
  x.shadowBlur = l * 0.05;
  const g = x.createLinearGradient(-w, 0, w, 0);
  g.addColorStop(0, mx(a, '#ffffff', 0.22));
  g.addColorStop(0.49, a);
  g.addColorStop(0.52, b);
  g.addColorStop(1, mx(b, a, 0.35));
  x.fillStyle = g;
  x.fill(p);
  x.shadowBlur = 0;
  x.clip(p);
  x.strokeStyle = al('#f7ffe6', 0.35);
  x.lineWidth = Math.max(0.7, l * 0.011);
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(0, -l);
  for (let i = 1; i < 8; i++) {
    const y = (-l * i) / 9;
    x.moveTo(0, y);
    x.quadraticCurveTo(-w * 0.4, y - l * 0.05, -w, y - l * 0.16);
    x.moveTo(0, y);
    x.quadraticCurveTo(w * 0.4, y - l * 0.05, w, y - l * 0.16);
  }
  x.stroke();
  x.restore();
  x.strokeStyle = al(mx(b, '#06201a', 0.5), 0.4);
  x.lineWidth = 0.8;
  x.stroke(p);
}
function sprig(x, l, n, a, b, k = 0.24) {
  x.strokeStyle = mx(b, '#5a3a20', 0.4);
  x.lineWidth = Math.max(1.2, l * 0.012);
  x.lineCap = 'round';
  const c = r(-0.28, 0.28) * l,
    P = (t) => [2 * (1 - t) * t * c, -l * t],
    pts = [];
  x.beginPath();
  x.moveTo(0, 0);
  for (let t = 0.05; t <= 1; t += 0.05) x.lineTo(...P(t));
  x.stroke();
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      [px, py] = P(t),
      s = l * k * (1.1 - t * 0.55);
    for (const d of i == n ? [0] : [-1, 1])
      at(x, px, py, d * r(0.7, 1.05), 1, () => leaf(x, s * r(0.85, 1.1), s * 0.3, mx(a, b, r(0, 0.35)), b));
  }
}
// ---- a corner arrangement growing from 0,0 to the right and down ----
function bunch(x, T, S, sdv, dir = 1) {
  seed(sdv);
  const [la, lb] = T.leaf;
  for (let i = 0; i < 15; i++) {
    const g = r(1.45, 3.25);
    at(x, r(-10, 60) * S, r(-10, 60) * S, g, 1, () =>
      sprig(x, r(170, 330) * S, 6 + ((R() * 3) | 0), i % 3 ? la : T.leaf2 || la, lb, r(0.2, 0.3)),
    );
  }
  const spots = [];
  const put = (f, c, R0, tries = 60) => {
    for (let k = 0; k < tries; k++) {
      const g = r(-0.12, 1.69),
        d = Math.sqrt(R()) * T.reach * S,
        px = Math.cos(g) * d,
        py = Math.sin(g) * d;
      if (spots.every((q) => Math.hypot(q[0] - px, q[1] - py) > (q[2] + R0) * 0.72)) {
        spots.push([px, py, R0, f, c]);
        return;
      }
    }
  };
  for (const [f, c, R0, n] of T.flowers) for (let i = 0; i < n; i++) put(f, c, R0 * S * r(0.85, 1.15));
  spots.sort((p, q) => p[2] - q[2]);
  for (const [px, py, R0, f, c] of spots) {
    x.save();
    x.filter = 'blur(7px)';
    x.fillStyle = 'rgba(50,25,30,.28)';
    x.beginPath();
    x.arc(px + 5, py + 9, R0 * 0.9, 0, TAU);
    x.fill();
    x.restore();
    at(x, px, py, f == 'lotus' ? r(-0.3, 0.3) : r(0, 6), 1, () => F[f](x, R0, c));
  }
}
// ---- landscape ----
function sky(x, W, H, st) {
  const g = x.createLinearGradient(0, 0, 0, H);
  st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c));
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
}
function clouds(x, W, y0, y1, n, c, a = 0.16) {
  for (let i = 0; i < n; i++) {
    const px = r(0, W),
      py = r(y0, y1),
      s = r(60, 170);
    x.save();
    x.filter = 'blur(16px)';
    for (let k = 0; k < 9; k++) {
      x.fillStyle = al(c, a);
      x.beginPath();
      x.ellipse(px + r(-s, s), py + r(-16, 16), r(0.3, 0.7) * s, r(8, 26), 0, 0, TAU);
      x.fill();
    }
    x.restore();
  }
}
function ridge(x, W, y, amp, c, bot, o = {}) {
  const p = new Path2D(),
    f = [r(0, 6), r(0, 6), r(0, 6)];
  p.moveTo(0, bot);
  const Y = (t) =>
    y -
    amp *
      (0.55 * Math.sin(t * (o.f || 3) + f[0]) +
        0.3 * Math.sin(t * 7.3 + f[1]) +
        0.12 * Math.sin(t * 19 + f[2])) +
    r(-2, 2);
  for (let i = 0; i <= 80; i++) p.lineTo((i / 80) * W, Y(i / 80));
  p.lineTo(W, bot);
  const g = x.createLinearGradient(0, y - amp, 0, bot);
  g.addColorStop(0, c);
  g.addColorStop(1, al(c, o.fade ?? 0.1));
  x.fillStyle = g;
  x.fill(p);
  x.save();
  x.clip(p);
  for (let i = 0; i < 34; i++) {
    const px = r(0, W);
    x.strokeStyle = al(mx(c, '#2a2030', 0.45), 0.12);
    x.lineWidth = r(2, 9);
    x.beginPath();
    x.moveTo(px, y - amp);
    x.quadraticCurveTo(px + r(-20, 40), y + 20, px + r(-60, 90), y + amp * 1.6);
    x.stroke();
  }
  x.restore();
}
function water(x, W, y, H, c, d, lt) {
  const g = x.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, c);
  g.addColorStop(1, d);
  x.fillStyle = g;
  x.fillRect(0, y, W, H - y);
}
function ripples(x, W, y, H, lt, dk, n = 150) {
  for (let i = 0; i < n; i++) {
    const t = R() ** 1.5,
      py = y + (H - y) * t,
      l = r(14, 60) * (1 + t * 2);
    x.strokeStyle = R() < 0.6 ? al(lt, r(0.15, 0.5)) : al(dk, r(0.08, 0.25));
    x.lineWidth = r(0.8, 1.5 + t * 3);
    x.lineCap = 'round';
    const px = r(-20, W);
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(px + l / 2, py + r(-3, 3), px + l, py);
    x.stroke();
  }
}
function tree(x, px, py, s, c, d) {
  x.fillStyle = mx(d, '#4a3020', 0.5);
  x.fillRect(px - s * 0.04, py - s * 0.4, s * 0.08, s * 0.4);
  for (let i = 0; i < 70; i++) {
    const g = r(0, TAU),
      q = Math.sqrt(R()) * s * 0.42,
      ux = px + Math.cos(g) * q * 1.15,
      uy = py - s * 0.62 + Math.sin(g) * q * 0.8;
    x.fillStyle = al(
      mx(
        mx(c, '#fff6c0', Math.max(0, ((py - s * 0.62 - uy) / s) * 0.7)),
        d,
        uy > py - s * 0.55 ? 0.6 : r(0, 0.35),
      ),
      0.62,
    );
    x.beginPath();
    x.ellipse(ux, uy, r(0.05, 0.11) * s, r(0.04, 0.075) * s, r(0, 3), 0, TAU);
    x.fill();
  }
}
function cypress(x, px, py, s, c, d) {
  for (let i = 0; i < 60; i++) {
    const t = R();
    x.fillStyle = al(mx(c, d, r(0, 0.9)), 0.6);
    x.beginPath();
    x.ellipse(
      px + r(-1, 1) * s * 0.11 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12)),
      py - t * s,
      s * 0.028,
      s * 0.07,
      r(-0.2, 0.2),
      0,
      TAU,
    );
    x.fill();
  }
}
function palm(x, px, py, s, c, d, lean = 0.25) {
  x.strokeStyle = '#8a6a4a';
  x.lineCap = 'round';
  let tx = px,
    ty = py;
  for (let i = 0; i < 26; i++) {
    const t = i / 25,
      ux = px + lean * s * t * t,
      uy = py - s * t;
    x.lineWidth = s * (0.052 - 0.024 * t);
    x.strokeStyle = i % 2 ? '#9a7852' : '#7c5c3e';
    x.beginPath();
    x.moveTo(tx, ty);
    x.lineTo(ux, uy);
    x.stroke();
    tx = ux;
    ty = uy;
  }
  for (let k = 0; k < 13; k++) {
    const g = -Math.PI / 2 + (k / 12 - 0.5) * 5 + r(-0.1, 0.1),
      l = s * r(0.36, 0.5),
      ex = tx + Math.cos(g) * l,
      ey = ty + Math.sin(g) * l * 0.62 + l * 0.38,
      mxp = tx + Math.cos(g) * l * 0.55,
      my = ty + Math.sin(g) * l * 0.7 - l * 0.1;
    for (let i = 0; i < 34; i++) {
      const t = i / 33,
        ux = (1 - t) ** 2 * tx + 2 * (1 - t) * t * mxp + t * t * ex,
        uy = (1 - t) ** 2 * ty + 2 * (1 - t) * t * my + t * t * ey,
        b = l * 0.27 * Math.sin(Math.PI * Math.min(1, t + 0.12));
      x.strokeStyle = al(mx(c, d, r(0, 0.8)), 0.85);
      x.lineWidth = s * 0.007 + 0.5;
      for (const q of [-1, 1]) {
        x.beginPath();
        x.moveTo(ux, uy);
        x.quadraticCurveTo(
          ux + q * b * 0.3 + Math.cos(g) * b * 0.3,
          uy + b * 0.2,
          ux + q * b * 0.42 + Math.cos(g) * b * 0.5,
          uy + b * 0.85,
        );
        x.stroke();
      }
    }
  }
}
// ---- buildings ----
const archP = (px, py, w, h) => {
  const p = new Path2D();
  p.moveTo(px - w / 2, py);
  p.lineTo(px - w / 2, py - h * 0.55);
  p.quadraticCurveTo(px - w / 2, py - h * 0.85, px, py - h);
  p.quadraticCurveTo(px + w / 2, py - h * 0.85, px + w / 2, py - h * 0.55);
  p.lineTo(px + w / 2, py);
  p.closePath();
  return p;
};
function box(x, px, py, w, h, c, ink) {
  const g = x.createLinearGradient(px, 0, px + w, 0);
  g.addColorStop(0, mx(c, '#ffffff', 0.28));
  g.addColorStop(0.5, c);
  g.addColorStop(1, mx(c, '#6a2a30', 0.28));
  x.fillStyle = g;
  x.fillRect(px, py, w, h);
  x.strokeStyle = al(ink, 0.5);
  x.lineWidth = 1;
  x.strokeRect(px, py, w, h);
}
function dome(x, px, py, w, c, ink, fin = '#d9a441') {
  const h = w * 0.78,
    p = new Path2D();
  p.moveTo(px - w * 0.4, py);
  p.bezierCurveTo(px - w * 0.68, py - h * 0.42, px - w * 0.32, py - h * 0.82, px, py - h * 1.08);
  p.bezierCurveTo(px + w * 0.32, py - h * 0.82, px + w * 0.68, py - h * 0.42, px + w * 0.4, py);
  p.closePath();
  const g = x.createRadialGradient(px - w * 0.18, py - h * 0.55, w * 0.04, px, py - h * 0.4, w * 0.75);
  g.addColorStop(0, mx(c, '#ffffff', 0.55));
  g.addColorStop(0.5, c);
  g.addColorStop(1, mx(c, '#5a2030', 0.4));
  x.fillStyle = g;
  x.fill(p);
  x.strokeStyle = al(ink, 0.5);
  x.lineWidth = 1;
  x.stroke(p);
  x.strokeStyle = al(ink, 0.2);
  for (const k of [-0.22, -0.08, 0.08, 0.22]) {
    x.beginPath();
    x.moveTo(px + k * w * 1.5, py);
    x.quadraticCurveTo(px + k * w * 2, py - h * 0.6, px, py - h * 1.06);
    x.stroke();
  }
  x.strokeStyle = fin;
  x.lineWidth = Math.max(1.2, w * 0.035);
  x.beginPath();
  x.moveTo(px, py - h * 1.06);
  x.lineTo(px, py - h * 1.42);
  x.stroke();
  x.fillStyle = fin;
  x.beginPath();
  x.arc(px, py - h * 1.16, w * 0.05, 0, TAU);
  x.fill();
  x.fillStyle = mx(c, '#ffffff', 0.3);
  x.fillRect(px - w * 0.47, py - w * 0.03, w * 0.94, w * 0.07);
  x.strokeStyle = al(ink, 0.4);
  x.lineWidth = 0.8;
  x.strokeRect(px - w * 0.47, py - w * 0.03, w * 0.94, w * 0.07);
}
function wins(x, px, py, w, h, n, c, ink, lit) {
  for (let i = 0; i < n; i++) {
    const cx = px + (w * (i + 0.5)) / n,
      ww = (w / n) * 0.56,
      p = archP(cx, py + h * 0.86, ww, h * 0.7);
    x.fillStyle = mx(c, '#ffffff', 0.45);
    x.fill(archP(cx, py + h * 0.9, ww * 1.35, h * 0.82));
    x.strokeStyle = al(ink, 0.3);
    x.stroke(archP(cx, py + h * 0.9, ww * 1.35, h * 0.82));
    const g = x.createLinearGradient(0, py, 0, py + h);
    g.addColorStop(0, mx(ink, '#200a18', 0.3));
    g.addColorStop(1, lit || mx(ink, c, 0.45));
    x.fillStyle = g;
    x.fill(p);
  }
}
function chhatri(x, px, py, w, c, ink) {
  const h = w * 0.7;
  box(x, px - w * 0.5, py - w * 0.1, w, w * 0.1, c, ink);
  for (const k of [-0.4, -0.14, 0.14, 0.4]) {
    x.fillStyle = mx(c, k < 0 ? '#ffffff' : '#6a2a30', 0.22);
    x.fillRect(px + k * w - w * 0.035, py - h, w * 0.07, h - w * 0.1);
  }
  x.fillStyle = mx(c, '#7a3a30', 0.2);
  x.beginPath();
  x.moveTo(px - w * 0.62, py - h + w * 0.07);
  x.lineTo(px + w * 0.62, py - h + w * 0.07);
  x.lineTo(px + w * 0.5, py - h - w * 0.05);
  x.lineTo(px - w * 0.5, py - h - w * 0.05);
  x.fill();
  dome(x, px, py - h - w * 0.05, w * 0.8, c, ink);
}
function haveli(x, cx, by, s, c, ink, lit) {
  const B = (l, t, w, h, n) => {
    box(x, cx + l * s, by - t * s, w * s, h * s, c, ink);
    x.fillStyle = mx(c, '#ffffff', 0.4);
    x.fillRect(cx + l * s - 3, by - t * s - 3, w * s + 6, 5);
    x.strokeStyle = al(ink, 0.35);
    x.strokeRect(cx + l * s - 3, by - t * s - 3, w * s + 6, 5);
    wins(x, cx + l * s, by - t * s, w * s, h * s, n, c, ink, lit);
  };
  chhatri(x, cx - 1.3 * s, by - 0.62 * s, 0.24 * s, c, ink);
  chhatri(x, cx + 1.3 * s, by - 0.62 * s, 0.24 * s, c, ink);
  B(-1.5, 0.62, 3, 0.32, 17);
  B(-1.6, 0.31, 3.2, 0.31, 15);
  B(-0.95, 0.95, 1.9, 0.34, 11);
  chhatri(x, cx - 0.78 * s, by - 0.95 * s, 0.26 * s, c, ink);
  chhatri(x, cx + 0.78 * s, by - 0.95 * s, 0.26 * s, c, ink);
  B(-0.52, 1.28, 1.04, 0.34, 7);
  chhatri(x, cx - 0.4 * s, by - 1.28 * s, 0.2 * s, c, ink);
  chhatri(x, cx + 0.4 * s, by - 1.28 * s, 0.2 * s, c, ink);
  B(-0.24, 1.5, 0.48, 0.23, 3);
  dome(x, cx, by - 1.5 * s, 0.42 * s, c, ink);
  x.fillStyle = mx(c, '#ffffff', 0.5);
  x.fill(archP(cx, by, 0.42 * s, 0.6 * s));
  x.strokeStyle = al(ink, 0.5);
  x.stroke(archP(cx, by, 0.42 * s, 0.6 * s));
  x.fillStyle = lit || mx(ink, c, 0.3);
  x.fill(archP(cx, by, 0.3 * s, 0.48 * s));
}
function gopuram(x, cx, by, s, c, ink, cols) {
  for (let k = 0; k < 9; k++) {
    const w = s * (1.15 - k * 0.085),
      h = s * 0.165,
      y = by - s * 0.42 - k * h;
    box(x, cx - w / 2, y - h, w, h, k % 2 ? mx(c, cols[0], 0.35) : c, ink);
    const n = 13 - k;
    for (let i = 0; i < n; i++) {
      const px = cx - w / 2 + (w * (i + 0.5)) / n;
      x.fillStyle = mx(cols[(i + k) % cols.length], c, 0.15);
      x.fill(archP(px, y - h * 0.08, (w / n) * 0.74, h * 0.78));
      x.strokeStyle = al(ink, 0.35);
      x.lineWidth = 0.8;
      x.stroke(archP(px, y - h * 0.08, (w / n) * 0.74, h * 0.78));
      x.fillStyle = mx(c, '#ffffff', 0.45);
      x.beginPath();
      x.arc(px, y - h * 0.52, (w / n) * 0.13, 0, TAU);
      x.fill();
      x.fillRect(px - (w / n) * 0.1, y - h * 0.44, (w / n) * 0.2, h * 0.3);
    }
    x.fillStyle = mx(c, '#ffffff', 0.42);
    x.fillRect(cx - w / 2 - 5, y - 4, w + 10, 6);
    x.strokeRect(cx - w / 2 - 5, y - 4, w + 10, 6);
    x.fillStyle = al(mx(ink, '#301010', 0.4), 0.8);
    x.fill(archP(cx, y - 1, w * 0.13, h * 0.85));
  }
  const ty = by - s * 0.42 - 9 * s * 0.165,
    tw = s * 0.4,
    p = new Path2D();
  p.moveTo(cx - tw / 2, ty);
  p.bezierCurveTo(cx - tw * 0.62, ty - s * 0.2, cx - tw * 0.3, ty - s * 0.24, cx, ty - s * 0.24);
  p.bezierCurveTo(cx + tw * 0.3, ty - s * 0.24, cx + tw * 0.62, ty - s * 0.2, cx + tw / 2, ty);
  p.closePath();
  const g = x.createLinearGradient(cx - tw / 2, 0, cx + tw / 2, 0);
  g.addColorStop(0, mx(c, '#ffffff', 0.5));
  g.addColorStop(1, mx(c, ink, 0.4));
  x.fillStyle = g;
  x.fill(p);
  x.stroke(p);
  for (let i = -3; i < 4; i++) {
    x.fillStyle = '#e0a83a';
    x.beginPath();
    x.ellipse(cx + i * tw * 0.12, ty - s * 0.255, s * 0.013, s * 0.03, 0, 0, TAU);
    x.fill();
    x.fillRect(cx + i * tw * 0.12 - 1.2, ty - s * 0.32, 2.4, s * 0.06);
  }
  box(x, cx - s * 0.65, by - s * 0.42, s * 1.3, s * 0.42, c, ink);
  for (let i = 0; i < 8; i++)
    if (i != 3 && i != 4) {
      box(x, cx - s * 0.62 + i * s * 0.166, by - s * 0.38, s * 0.06, s * 0.38, mx(c, '#ffffff', 0.2), ink);
    }
  x.fillStyle = mx(ink, '#2a0a10', 0.5);
  x.fill(archP(cx, by, s * 0.26, s * 0.38));
  const g2 = x.createRadialGradient(cx, by - s * 0.1, 2, cx, by - s * 0.1, s * 0.22);
  g2.addColorStop(0, 'rgba(255,205,110,.9)');
  g2.addColorStop(1, 'rgba(255,190,80,0)');
  x.fillStyle = g2;
  x.fill(archP(cx, by, s * 0.26, s * 0.38));
}
// ---- cusped arch frame ----
function cusp(px, top, w, h, bot, n = 9) {
  const p = new Path2D(),
    a = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      u = t * 2 - 1;
    const y = top + h * (1 - Math.pow(1 - Math.abs(u) ** 1.9, 0.62));
    a.push([px + (u * w) / 2, y]);
  }
  p.moveTo(px - w / 2, bot);
  p.lineTo(...a[0]);
  for (let i = 1; i <= n; i++) {
    const [x0, y0] = a[i - 1],
      [x1, y1] = a[i],
      mxx = (x0 + x1) / 2,
      my = (y0 + y1) / 2,
      dx = x1 - x0,
      dy = y1 - y0,
      l = Math.hypot(dx, dy);
    const k = l * 0.42;
    if (i == (n + 1) / 2) {
      p.quadraticCurveTo(px - dx * 0.32, y0 - l * 0.24, px, y0 - l * 0.52);
      p.quadraticCurveTo(px + dx * 0.32, y0 - l * 0.24, x1, y1);
    } else p.quadraticCurveTo(mxx + (dy / l) * k * 1.1, my - (dx / l) * k * 1.1, x1, y1);
  }
  p.lineTo(px + w / 2, bot);
  p.closePath();
  return p;
}
function frame(W, H, T) {
  const c = cv(W, H),
    x = c.getContext('2d'),
    st = T.stone,
    ink = T.ink;
  seed(77);
  const op = cusp(W / 2, 170, W - 190, 250, H + 20),
    wall = new Path2D();
  wall.rect(0, 0, W, H);
  wall.addPath(op);
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, mx(st, '#ffffff', 0.42));
  g.addColorStop(0.5, st);
  g.addColorStop(1, mx(st, '#7a3a30', 0.2));
  x.fillStyle = g;
  x.fill(wall, 'evenodd');
  x.save();
  x.clip(wall, 'evenodd');
  // carved lattice
  const cell = 34;
  for (let yy = 0; yy < 470; yy += cell)
    for (let xx = (((yy / cell) % 2) * cell) / 2 - 10; xx < W + cell; xx += cell) {
      x.save();
      x.translate(xx, yy);
      for (const [o, co, a] of [
        [1.2, mx(st, '#ffffff', 0.75), 0.8],
        [0, ink, 0.45],
      ]) {
        x.strokeStyle = al(co, a);
        x.lineWidth = 1.2;
        x.beginPath();
        for (let k = 0; k < 8; k++) {
          const q = (k / 8) * TAU;
          x.moveTo(o, o);
          x.quadraticCurveTo(
            o + Math.cos(q + 0.5) * 9,
            o + Math.sin(q + 0.5) * 9,
            o + Math.cos(q) * 15,
            o + Math.sin(q) * 15,
          );
          x.quadraticCurveTo(o + Math.cos(q - 0.5) * 9, o + Math.sin(q - 0.5) * 9, o, o);
        }
        x.stroke();
      }
      x.fillStyle = al(mx(ink, st, 0.2), 0.4);
      x.beginPath();
      x.arc(0, cell / 2, 4.5, 0, TAU);
      x.fill();
      x.restore();
    }
  // side pillars
  for (const s of [0, 1]) {
    const px = s ? W - 95 : 0;
    const q = x.createLinearGradient(px, 0, px + 95, 0);
    [0.35, -0.1, 0.45, -0.18, 0.3, -0.3].forEach((v, i) =>
      q.addColorStop(i / 5, v > 0 ? mx(st, '#ffffff', v) : mx(st, '#7a3a30', -v)),
    );
    x.fillStyle = q;
    x.fillRect(px, 470, 95, H);
    for (let i = 0; i <= 6; i++) {
      x.strokeStyle = al(ink, 0.32);
      x.lineWidth = 1.1;
      x.beginPath();
      x.moveTo(px + 8 + i * 13, 560);
      x.lineTo(px + 8 + i * 13, H - 170);
      x.stroke();
    }
    for (const [yy, hh] of [
      [470, 22],
      [500, 46],
      [H - 170, 20],
      [H - 140, 60],
      [H - 70, 70],
    ]) {
      const e = hh > 40 ? 0 : -2;
      x.fillStyle = mx(st, '#ffffff', 0.3);
      x.fillRect(px + e, yy, 95 - 2 * e, hh);
      x.strokeStyle = al(ink, 0.5);
      x.strokeRect(px + e, yy, 95 - 2 * e, hh);
      if (hh > 40)
        for (let i = 0; i < 5; i++)
          at(x, px + 10 + i * 19, yy + hh - 3, 0, 1, () =>
            petal(x, hh * 0.85, 13, mx(st, '#ffffff', 0.45), mx(st, ink, 0.25), { tip: 0.1, v: 3 }),
          );
    }
  }
  x.restore();
  // raised rims round the opening
  x.save();
  x.clip(wall, 'evenodd');
  for (const [w, co, a] of [
    [64, mx(st, '#ffffff', 0.38), 1],
    [60, ink, 0.35],
    [57, mx(st, '#ffffff', 0.18), 1],
    [34, ink, 0.4],
    [31, mx(st, '#ffffff', 0.55), 1],
    [11, ink, 0.45],
    [8, T.gold, 1],
  ]) {
    x.strokeStyle = al(co, a);
    x.lineWidth = w;
    x.stroke(op);
  }
  x.restore();
  x.strokeStyle = al(ink, 0.6);
  x.lineWidth = 1.5;
  x.stroke(op);
  // cornice
  for (let i = 0; i < Math.ceil(W / 30); i++)
    at(x, 15 + i * 30, 0, Math.PI, 1, () =>
      petal(x, 34, 17, mx(st, '#ffffff', 0.4), mx(st, ink, 0.35), { tip: 0.12, v: 4 }),
    );
  return { c, op };
}
