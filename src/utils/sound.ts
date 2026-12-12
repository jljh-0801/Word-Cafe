// Gentle synthesized café audio feedback using Web Audio API

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0
) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export function playCorrectChime(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.16, 'triangle', 0.07, 0);
  playTone(659.25, 0.22, 'triangle', 0.07, 0.08);
  playTone(783.99, 0.28, 'sine', 0.06, 0.16);
}

export function playWrongTone(enabled: boolean) {
  if (!enabled) return;
  playTone(246.94, 0.16, 'sine', 0.06, 0);
  playTone(220.0, 0.22, 'sine', 0.05, 0.09);
}

export function playBellChime(enabled: boolean) {
  if (!enabled) return;
  playTone(880, 0.28, 'sine', 0.05, 0);
  playTone(1318.5, 0.35, 'sine', 0.03, 0.05);
}

export function playCelebrationChime(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.15, 'triangle', 0.07, 0);
  playTone(659.25, 0.15, 'triangle', 0.07, 0.09);
  playTone(783.99, 0.18, 'triangle', 0.07, 0.18);
  playTone(1046.5, 0.38, 'sine', 0.08, 0.28);
}

export function playPlopSound(enabled: boolean) {
  if (!enabled) return;
  playTone(320, 0.08, 'sine', 0.06, 0);
  playTone(460, 0.09, 'triangle', 0.04, 0.04);
}

export function playSizzleSound(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const duration = 0.75;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.25;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3200;
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration);
  } catch {
    // Ignore audio errors
  }
}

export function playBrewSound(enabled: boolean) {
  if (!enabled) return;
  playTone(392, 0.12, 'sine', 0.045, 0);
  playTone(493.88, 0.14, 'sine', 0.045, 0.12);
  playTone(587.33, 0.16, 'sine', 0.04, 0.25);
  playTone(659.25, 0.22, 'triangle', 0.04, 0.4);
}

export function speakWord(word: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-GB';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors
  }
}
