// All sounds are synthesized locally. The context is created by a user gesture.
export class Audio {
  constructor() { this.context = null; this.output = null; this.muted = false; }
  unlock() {
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!this.context && Context) this.context = new Context();
      if (this.context && !this.output) {
        this.output = this.context.createGain();
        this.output.gain.setValueAtTime(this.muted ? 0 : 1, this.context.currentTime);
        this.output.connect(this.context.destination);
      }
      if (this.context?.state === 'suspended') this.context.resume().catch(() => {});
    } catch { /* The game remains playable if audio is unavailable. */ }
  }
  toggle() {
    this.muted = !this.muted;
    // A master gain also silences tones that are already playing or scheduled.
    if (this.output) this.output.gain.setValueAtTime(this.muted ? 0 : 1, this.context.currentTime);
    return this.muted;
  }
  tone(frequency, duration = 0.1, delay = 0, type = 'sine', volume = 0.05) {
    if (!this.context || !this.output || this.muted || this.context.state !== 'running') return;
    const time = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator(), gain = this.context.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, time);
    gain.gain.setValueAtTime(0, time); gain.gain.linearRampToValueAtTime(volume, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    oscillator.connect(gain); gain.connect(this.output);
    oscillator.start(time); oscillator.stop(time + duration + 0.01);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  play(name) {
    if (name === 'step') this.tone(160, 0.045, 0, 'sine', 0.014);
    if (name === 'key') [523, 659, 880].forEach((n, i) => this.tone(n, 0.18, i * 0.07));
    if (name === 'oil') { this.tone(392, 0.12); this.tone(784, 0.2, 0.08); }
    if (name === 'trap') { this.tone(110, 0.25, 0, 'sawtooth', 0.025); this.tone(82, 0.2, 0.1); }
    if (name === 'locked') this.tone(220, 0.12, 0, 'triangle');
    if (name === 'complete') [523, 659, 784, 1047].forEach((n, i) => this.tone(n, 0.35, i * 0.12));
    if (name === 'over') [330, 247, 165].forEach((n, i) => this.tone(n, 0.3, i * 0.16));
  }
}
