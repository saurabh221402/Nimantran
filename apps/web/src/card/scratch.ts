import { mix } from '../lib/color';

/** The gold panel over the date. It clears after enough rubbing. */
export class Scratch {
  private strokes = 0;
  private done = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly button: HTMLButtonElement,
    private readonly onReveal: () => void,
  ) {
    canvas.addEventListener('pointermove', (event) => this.rub(event));
    canvas.addEventListener('click', (event) => event.stopPropagation());
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      this.reveal();
    });
  }

  reset(): void {
    this.done = false;
  }
  private reveal(): void {
    if (this.done) return;
    this.done = true;
    this.canvas.style.opacity = '0';
    this.canvas.style.pointerEvents = 'none';
    this.button.hidden = true;
    this.button.style.display = 'none';
    this.onReveal();
  }

  draw(enabled: boolean, gold: string): void {
    const covering = enabled && !this.done;
    const { style } = this.canvas;
    style.display = enabled ? 'block' : 'none';
    style.opacity = covering ? '1' : '0';
    style.pointerEvents = covering ? 'auto' : 'none';
    this.button.hidden = !covering;
    this.button.style.display = covering ? '' : 'none';
    const { offsetWidth: width, offsetHeight: height } = this.canvas;
    if (!covering || !width) return;
    this.canvas.width = width * 2;
    this.canvas.height = height * 2;
    const c = this.canvas.getContext('2d')!;
    const shine = c.createLinearGradient(0, 0, width * 2, height * 2);
    [gold, mix(gold, '#ffffff', 0.55), gold, mix(gold, '#5a2b00', 0.25), gold].forEach((color, i) =>
      shine.addColorStop(i / 4, color),
    );
    c.fillStyle = shine;
    c.fillRect(0, 0, width * 2, height * 2);
    this.strokes = 0;
  }

  private rub(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && !event.buttons) return;
    const box = this.canvas.getBoundingClientRect();
    const scale = this.canvas.width / box.width;
    const c = this.canvas.getContext('2d')!;
    c.globalCompositeOperation = 'destination-out';
    c.beginPath();
    c.arc((event.clientX - box.left) * scale, (event.clientY - box.top) * scale, 26, 0, Math.PI * 2);
    c.fill();
    if (++this.strokes > 26) this.reveal();
  }
}
