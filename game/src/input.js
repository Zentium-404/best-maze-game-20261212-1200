const bindings = { w: 'up', arrowup: 'up', d: 'right', arrowright: 'right', s: 'down', arrowdown: 'down', a: 'left', arrowleft: 'left' };

export class Input {
  constructor({ unlock, move, pause, mute, start }) {
    this.held = new Map();
    window.addEventListener('keydown', event => {
      unlock();
      const key = event.key.toLowerCase();
      if (bindings[key]) {
        event.preventDefault();
        if (!event.repeat) { this.held.delete(key); this.held.set(key, bindings[key]); move(bindings[key]); }
      } else if (!event.repeat && (key === 'escape' || key === 'p')) { event.preventDefault(); pause(); }
      else if (!event.repeat && key === 'm') mute();
      else if (!event.repeat && key === 'enter' && event.target.tagName !== 'BUTTON') start();
    });
    window.addEventListener('keyup', event => this.held.delete(event.key.toLowerCase()));
    window.addEventListener('blur', () => this.clear());
    document.querySelectorAll('[data-dir]').forEach(button => {
      button.addEventListener('pointerdown', event => {
        event.preventDefault(); unlock(); button.setPointerCapture(event.pointerId);
        const key = `touch-${event.pointerId}`;
        this.held.set(key, button.dataset.dir); move(button.dataset.dir);
      });
      const release = event => this.held.delete(`touch-${event.pointerId}`);
      button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
    });
  }
  get direction() { return [...this.held.values()].at(-1); }
  clear() { this.held.clear(); }
}
