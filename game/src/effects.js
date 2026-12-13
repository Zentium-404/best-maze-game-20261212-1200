export class Effects {
  constructor() {
    this.particles = []; this.shake = 0; this.messages = [];
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  burst(x, y, color, count = 18) {
    if (this.reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2, speed = 0.5 + Math.random() * 2;
      this.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.65, maxLife: 0.65, color });
    }
    this.shake = Math.max(this.shake, 0.14);
  }
  message(text, color = '#f5ce83') { this.messages.push({ text, color, life: 2.7 }); if (this.messages.length > 3) this.messages.shift(); }
  update(dt) {
    this.shake = Math.max(0, this.shake - dt);
    this.particles.forEach(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += dt * 0.8; });
    this.particles = this.particles.filter(p => p.life > 0);
    this.messages.forEach(m => { m.life -= dt; }); this.messages = this.messages.filter(m => m.life > 0);
  }
}
