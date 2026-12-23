import type { Falling } from '@nimantran/card-schema';
import { mix } from '../lib/color';

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  size: number;
  phase: number;
  /** Thrown by a tap, so it flies up and then falls. */
  burst: boolean;
  second: boolean;
}
export interface PetalLook {
  falling: Falling;
  amount: number;
  main: string;
  accent: string;
}

const MOST = 300;
const RESOLUTION = 1.5;

/** Petals, leaves or fireflies drawn over the card. */
export class Petals {
  private readonly context: CanvasRenderingContext2D;
  private petals: Petal[] = [];
  private width = 0;
  private height = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.context = canvas.getContext('2d')!;
  }

  resize(width: number, height: number): void {
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.canvas.width = width * RESOLUTION;
    this.canvas.height = height * RESOLUTION;
  }

  /** x and y run from 0 to 1 across the card. */
  burst(x: number, y: number, count: number): void {
    for (let i = 0; i < count && this.petals.length < MOST; i++)
      this.petals.push(this.make(x * this.width, y * this.height, true));
  }

  private make(x: number, y: number, burst: boolean): Petal {
    const r = Math.random;
    return {
      x,
      y,
      burst,
      vx: (r() - 0.5) * (burst ? 7 : 0.5),
      vy: burst ? -r() * 8 - 2 : 0.6 + r() * 1.1,
      angle: r() * 7,
      size: 4 + r() * 4,
      phase: r() * 7,
      second: r() > 0.5,
    };
  }

  /** `raining` is false while the cover is out of view, so nothing falls over text. */
  frame(time: number, step: number, look: PetalLook, raining: boolean): void {
    const { context: c, width, height } = this;
    const fireflies = look.falling === 'spark';
    c.setTransform(RESOLUTION, 0, 0, RESOLUTION, 0, 0);
    c.clearRect(0, 0, width, height);
    const wanted = raining && look.falling !== 'none' ? look.amount : 0;
    if (this.petals.filter((p) => !p.burst).length < wanted && Math.random() < 0.12 * step) {
      this.petals.push(
        this.make(Math.random() * width, fireflies ? height * (0.4 + Math.random() * 0.6) : -12, false),
      );
    }
    const colors = this.colors(look);
    this.petals = this.petals.filter((p) => {
      if (p.burst) {
        p.vy = Math.min(2.2, p.vy + 0.16 * step);
        p.vx *= 0.985;
      } else if (fireflies) p.vy = -0.35;
      p.x += (p.vx + Math.sin(time / 900 + p.phase) * 0.5) * step;
      p.y += p.vy * step;
      p.angle += 0.03 * step;
      if (fireflies) this.drawFirefly(p, time, look.accent);
      else this.drawPetal(p, time, colors[p.second ? 1 : 0]);
      return p.y < height + 20 && p.y > -60 && p.x > -40 && p.x < width + 40 && (raining || p.burst);
    });
  }

  private colors({ falling, main, accent }: PetalLook): [string, string] {
    if (falling === 'rose') return [main, mix(main, '#ffffff', 0.45)];
    if (falling === 'leaf') return ['#17805a', '#8fb04a'];
    return [accent, mix(accent, '#e2502c', 0.45)];
  }
  private drawFirefly(p: Petal, time: number, color: string): void {
    const c = this.context;
    const glow = 0.45 + 0.55 * Math.sin(time / 420 + p.phase);
    for (const [radius, fill, alpha] of [
      [p.size * 1.5, color, Math.max(0.05, glow) * 0.35],
      [p.size * 0.38, '#fff8dc', Math.max(0.1, glow)],
    ] as const) {
      c.globalAlpha = alpha;
      c.fillStyle = fill;
      c.beginPath();
      c.arc(p.x, p.y, radius, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  private drawPetal(p: Petal, time: number, color: string): void {
    const c = this.context;
    const s = p.size;
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.angle + p.phase);
    c.scale(1, Math.cos(time / 500 + p.phase) * 0.7 + 0.3 || 0.1);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -s);
    c.quadraticCurveTo(s * 1.1, -s * 0.2, 0, s);
    c.quadraticCurveTo(-s * 1.1, -s * 0.2, 0, -s);
    c.fill();
    c.restore();
  }
}
