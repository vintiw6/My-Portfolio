// Small synthesised UI sounds. Off until the visitor turns them on.
const KEY = "vos-sound";

type Note = { f: number; to?: number; at?: number; d: number; v?: number; type?: OscillatorType };

const SOUNDS = {
  click: [{ f: 1500, to: 900, d: 0.03, v: 0.25, type: "square" }],
  open: [{ f: 520, d: 0.07 }, { f: 780, at: 0.06, d: 0.11 }],
  close: [{ f: 620, d: 0.06 }, { f: 410, at: 0.05, d: 0.1 }],
  minimize: [{ f: 700, to: 260, d: 0.2 }],
  restore: [{ f: 260, to: 700, d: 0.2 }],
  startup: [
    { f: 294, d: 1.5, v: 0.6 },
    { f: 440, at: 0.16, d: 1.3, v: 0.6 },
    { f: 587, at: 0.32, d: 1.2, v: 0.6 },
    { f: 740, at: 0.5, d: 1.4, v: 0.7 },
  ],
} satisfies Record<string, Note[]>;

let on: boolean | null = null;
let ctx: AudioContext | null = null;
const listeners = new Set<() => void>();

export function soundOn() {
  if (on === null) {
    try {
      on = localStorage.getItem(KEY) === "1";
    } catch {
      on = false;
    }
  }
  return on;
}

export function subscribeSound(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function toggleSound() {
  on = !soundOn();
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {}
  listeners.forEach((fn) => fn());
  play("open");
}

export function play(name: keyof typeof SOUNDS) {
  // Before any click or key press the browser would hold the sound back and play it late.
  if (!soundOn() || navigator.userActivation?.hasBeenActive === false) return;
  ctx ??= new AudioContext();
  void ctx.resume();
  for (const n of SOUNDS[name] as Note[]) {
    const t = ctx.currentTime + (n.at ?? 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = n.type ?? "triangle";
    osc.frequency.setValueAtTime(n.f, t);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, t + n.d);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12 * (n.v ?? 1), t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + n.d);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + n.d + 0.02);
  }
}
