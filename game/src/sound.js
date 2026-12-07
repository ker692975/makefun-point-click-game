// Wren and the Dark Lighthouse — every sound is an oscillator built at
// play time. There are no audio files and nothing is fetched.

let audio = null;
let quiet = false;

/** The one audio context, made on first use. */
function context() {
  if (quiet) return null;
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") void audio.resume();
    return audio;
  } catch {
    return null;
  }
}

/** One soft tone: hz, length in seconds, start offset, wave, level. */
function tone(hz, span, offset = 0, shape = "triangle", level = 0.12) {
  const ac = context();
  if (!ac) return;
  const start = ac.currentTime + offset;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = shape;
  osc.frequency.setValueAtTime(hz, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(level, start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.001, start + span);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(start);
  osc.stop(start + span + 0.05);
}

/** Choosing something: a small wooden tick. */
export function blip() {
  tone(660, 0.08, 0, "sine", 0.06);
}

/** Picking an item up: two rising notes. */
export function chime() {
  tone(523, 0.14);
  tone(784, 0.22, 0.09);
}

/** A lock, a gate, a crank: a low wooden thunk. */
export function clunk() {
  tone(140, 0.18, 0, "square", 0.08);
  tone(90, 0.22, 0.05, "square", 0.06);
}

/** The match: a bright little crackle of three high notes. */
export function spark() {
  tone(1200, 0.06, 0, "sine", 0.08);
  tone(1600, 0.06, 0.05, "sine", 0.08);
  tone(2000, 0.1, 0.1, "sine", 0.07);
}

/** Lighting the lamp: a warm rising arpeggio. */
export function success() {
  [392, 494, 587, 784, 988].forEach((hz, i) => tone(hz, 0.5, i * 0.11, "triangle", 0.1));
}

/** A wrong use: one low, gentle refusal. */
export function fail() {
  tone(220, 0.16, 0, "sine", 0.07);
}

/** Mute on or off; returns the new quiet state. */
export function toggleMute() {
  quiet = !quiet;
  return quiet;
}

export function isMuted() {
  return quiet;
}