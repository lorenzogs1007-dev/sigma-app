// Efectos de sonido sintetizados con Web Audio API (sin archivos externos ni latencia)
let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSuccessSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.075);

    gain.gain.setValueAtTime(0.001, now + idx * 0.075);
    gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.075 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.34);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.075);
    osc.stop(now + idx * 0.075 + 0.36);
  });
}

export function playErrorSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = [329.63, 261.63];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.13);

    gain.gain.setValueAtTime(0.001, now + idx * 0.13);
    gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.13 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.13 + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.13);
    osc.stop(now + idx * 0.13 + 0.3);
  });
}

export function playLevelCompleteSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.09);

    gain.gain.setValueAtTime(0.001, now + idx * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.09 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.09);
    osc.stop(now + idx * 0.09 + 0.48);
  });
}
