// Synthesised sound effects: no audio files, no network. A tiny WebAudio blip
// per event; created lazily on the first user gesture, as browsers require.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx === null) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, startAt, length, type, volume) {
    const ac = ensure();
    if (ac === null || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ac.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(volume, ac.currentTime + startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startAt + length);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + startAt);
    osc.stop(ac.currentTime + startAt + length + 0.05);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    click() { tone(660, 0, 0.07, 'triangle', 0.12); },
    key() { tone(520, 0, 0.05, 'square', 0.05); },
    correct() {
      tone(523.25, 0, 0.12, 'triangle', 0.16);
      tone(659.25, 0.09, 0.12, 'triangle', 0.16);
      tone(783.99, 0.18, 0.2, 'triangle', 0.18);
    },
    wrong() { tone(160, 0, 0.18, 'sawtooth', 0.1); tone(110, 0.12, 0.22, 'sawtooth', 0.1); },
    timeout() { tone(220, 0, 0.15, 'sine', 0.14); tone(174, 0.14, 0.25, 'sine', 0.14); },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.22, 'triangle', 0.16));
    },
  };
}
