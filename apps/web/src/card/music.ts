import type { Tune } from '@nimantran/card-schema';

type Instrument = Exclude<Tune, 'own'>;
/** Original tunes as steps above the root note, and the seconds each note lasts. */
const TUNES: Record<Instrument, { notes: number[]; beat: number }> = {
  sitar: { notes: [0, 2, 4, 7, 9, 7, 4, 2, 4, 7, 9, 12, 9, 7, 4, 7, 2, 4, 2, 0], beat: 0.42 },
  santoor: { notes: [0, 4, 7, 11, 12, 11, 7, 4, 2, 5, 9, 12, 14, 12, 9, 5], beat: 0.24 },
  shehnai: { notes: [7, 8, 7, 5, 4, 5, 7, 12, 11, 8, 7, 5, 4, 1, 0, 0], beat: 0.6 },
};
const ROOT = 293.66;
const DRONE = 146.83;

/** Plays tunes made in the browser, so there is no recording to license. */
export class Music {
  playing = false;
  private context: AudioContext | null = null;
  private timer = 0;
  private song: HTMLAudioElement | null = null;

  constructor(private readonly onChange: (playing: boolean) => void) {}

  get hasSong(): boolean {
    return this.song !== null;
  }
  /** A song from the person's own device. It is never uploaded. */
  setSong(file: File): void {
    this.stop();
    if (this.song) URL.revokeObjectURL(this.song.src);
    this.song = new Audio(URL.createObjectURL(file));
    this.song.loop = true;
  }

  start(tune: Tune, dhol: boolean): void {
    this.stop();
    if (tune === 'own' && this.song) {
      this.song.currentTime = 0;
      this.song.play().catch(() => this.stop());
    } else this.playTune(tune === 'own' ? 'sitar' : tune, dhol);
    this.set(true);
  }
  stop(): void {
    clearInterval(this.timer);
    void this.context?.close();
    this.context = null;
    this.song?.pause();
    this.set(false);
  }
  private set(playing: boolean): void {
    this.playing = playing;
    this.onChange(playing);
  }

  private playTune(instrument: Instrument, dhol: boolean): void {
    const context = (this.context = new AudioContext());
    const { notes, beat } = TUNES[instrument];
    const slow = instrument === 'shehnai';
    let i = 0;
    let at = context.currentTime + 0.1;
    // Notes are queued one second ahead, so a busy phone does not break the rhythm.
    const queue = () => {
      while (at < context.currentTime + 1) {
        this.note(ROOT * 2 ** (notes[i % notes.length]! / 12), at, slow ? beat * 1.05 : 1.3, instrument);
        if (i % 4 === 0) this.note(DRONE, at, 2.4, 'sitar');
        if (dhol && slow) {
          this.drum(at, 70, 0.32);
          this.drum(at + beat * 0.375, 190, 0.12);
          this.drum(at + beat * 0.5, 190, 0.14);
        } else if (dhol) {
          const low = i % 4 === 0 || i % 8 === 6;
          this.drum(at, low ? 72 : 190, low ? 0.3 : 0.09);
        }
        i++;
        at += beat;
      }
    };
    queue();
    this.timer = window.setInterval(queue, 300);
  }

  private note(frequency: number, at: number, length: number, instrument: Instrument): void {
    const context = this.context!;
    const tone = context.createOscillator();
    const volume = context.createGain();
    const filter = context.createBiquadFilter();
    tone.frequency.value = frequency;
    if (instrument === 'shehnai') {
      tone.type = 'sawtooth';
      filter.type = 'bandpass';
      filter.frequency.value = frequency * 3;
      filter.Q.value = 0.8;
      const vibrato = context.createOscillator();
      const depth = context.createGain();
      vibrato.frequency.value = 5.5;
      depth.gain.value = frequency * 0.008;
      vibrato.connect(depth).connect(tone.frequency);
      vibrato.start(at);
      vibrato.stop(at + length);
      volume.gain.setValueAtTime(0, at);
      volume.gain.linearRampToValueAtTime(0.09, at + 0.08);
      volume.gain.setValueAtTime(0.09, at + length * 0.7);
      volume.gain.linearRampToValueAtTime(0, at + length);
    } else {
      tone.type = instrument === 'santoor' ? 'triangle' : 'sawtooth';
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(frequency * 7, at);
      filter.frequency.exponentialRampToValueAtTime(frequency * 1.5, at + length);
      volume.gain.setValueAtTime(0, at);
      volume.gain.linearRampToValueAtTime(instrument === 'santoor' ? 0.17 : 0.1, at + 0.008);
      volume.gain.exponentialRampToValueAtTime(0.0005, at + length);
    }
    tone.connect(filter).connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + length + 0.02);
  }
  private drum(at: number, frequency: number, loudness: number): void {
    const context = this.context!;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.setValueAtTime(frequency * 1.8, at);
    tone.frequency.exponentialRampToValueAtTime(frequency, at + 0.07);
    volume.gain.setValueAtTime(loudness, at);
    volume.gain.exponentialRampToValueAtTime(0.0005, at + 0.28);
    tone.connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + 0.3);
  }
}
