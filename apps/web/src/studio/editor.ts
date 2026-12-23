import type { CardState } from '@nimantran/card-schema';
import { LIMITS, SAMPLE_CARD, normalizeCard } from '@nimantran/card-schema';
import { storage } from '../lib/storage';

const CARD = 'nimantran-card';
const PHOTOS = 'nimantran-photos';
const SAVED = 'nimantran-saved';
const MOST_STEPS = 80;
const MOST_SAVED = 60;

export interface SavedCard {
  name: string;
  card: CardState;
}

/** Holds the card being edited, its history, and what this browser remembers. */
export class Editor {
  card: CardState;
  photos: string[];
  saved: SavedCard[];
  private past: string[] = [];
  private future: string[] = [];
  private last: string;

  /** A family's card lives on the server, so nothing about it is kept in the browser. */
  constructor(private readonly live: { card: CardState; photos: string[] } | null) {
    this.card = live ? live.card : normalizeCard(storage.read(CARD));
    const photos = live ? live.photos : storage.read(PHOTOS);
    this.photos = (Array.isArray(photos) ? photos : []).filter(
      (src) => typeof src === 'string' && (live || /^data:image\/jpeg;base64,[\w+/=]+$/.test(src)),
    );
    const saved = storage.read(SAVED);
    this.saved = (Array.isArray(saved) ? saved : [])
      .filter((item) => typeof item?.name === 'string')
      .map((item) => ({ name: item.name, card: normalizeCard(item.card) }));
    this.last = JSON.stringify(this.card);
  }

  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }

  /** Records a step that undo can return to. */
  commit(): void {
    const now = JSON.stringify(this.card);
    if (now === this.last) return;
    this.past.push(this.last);
    if (this.past.length > MOST_STEPS) this.past.shift();
    this.future = [];
    this.last = now;
    this.remember();
  }
  undo(): void {
    this.commit();
    this.travel(this.past, this.future);
  }
  redo(): void {
    this.travel(this.future, this.past);
  }
  private travel(from: string[], to: string[]): void {
    const step = from.pop();
    if (!step) return;
    to.push(this.last);
    this.last = step;
    this.card = JSON.parse(step) as CardState;
    this.remember();
  }
  private remember(): void {
    if (!this.live) storage.write(CARD, this.card);
  }

  reset(): void {
    this.card = structuredClone(SAMPLE_CARD);
  }
  save(name: string): boolean {
    this.saved = [
      { name, card: structuredClone(this.card) },
      ...this.saved.filter((item) => item.name !== name),
    ].slice(0, MOST_SAVED);
    return storage.write(SAVED, this.saved);
  }
  open(index: number): void {
    const saved = this.saved[index];
    if (saved) this.card = structuredClone(saved.card);
  }
  forget(index: number): void {
    this.saved.splice(index, 1);
    storage.write(SAVED, this.saved);
  }

  /** Adds photos and says how many could not be read, and whether the browser will keep them. */
  async addPhotos(files: File[]): Promise<{ unreadable: number; kept: boolean }> {
    let unreadable = 0;
    for (const file of files.slice(0, LIMITS.photos - this.photos.length)) {
      try {
        this.photos.push(await shrink(file));
      } catch {
        unreadable++;
      }
    }
    return { unreadable, kept: this.keepPhotos() };
  }
  removePhoto(index: number): void {
    this.photos.splice(index, 1);
    this.keepPhotos();
  }
  private keepPhotos(): boolean {
    this.photos = [...this.photos];
    return this.live !== null || storage.write(PHOTOS, this.photos);
  }
}

/** Makes a photo small enough to send. Drawing it again also removes its location data. */
async function shrink(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}
