import { cellId } from './maze.js';

const COLORS = { gold: '#f5ce83', cyan: '#7ee5ef', oil: '#cedd9e', trap: '#f2a47a' };

function fitCanvas(canvas) {
  const rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, rect.width), height = Math.max(1, rect.height);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

function diamond(ctx, x, y, radius, color) {
  ctx.beginPath(); ctx.moveTo(x, y - radius); ctx.lineTo(x + radius, y);
  ctx.lineTo(x, y + radius); ctx.lineTo(x - radius, y); ctx.closePath();
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
}

export class Renderer {
  constructor() { this.canvas = document.getElementById('maze'); this.minimap = document.getElementById('minimap'); }
  draw(game, time) {
    const { ctx, width, height } = fitCanvas(this.canvas);
    const { maze, items } = game.level, { fog, player, effects } = game;
    const size = maze.size, tile = Math.max(0.1, Math.min((width - 38) / size, (height - 38) / size, 38));
    const ox = (width - size * tile) / 2, oy = (height - size * tile) / 2;
    ctx.clearRect(0, 0, width, height); ctx.fillStyle = '#101719'; ctx.fillRect(0, 0, width, height);
    ctx.save();
    if (effects.shake > 0 && !effects.reducedMotion) ctx.translate((Math.random() - 0.5) * effects.shake * 22, (Math.random() - 0.5) * effects.shake * 22);
    ctx.translate(ox, oy);
    ctx.fillStyle = '#0c1316'; ctx.fillRect(-5, -5, size * tile + 10, size * tile + 10);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const id = cellId(x, y), seen = fog.explored.has(id), visible = fog.visible.has(id);
      const px = x * tile, py = y * tile;
      if (!seen) {
        ctx.fillStyle = '#111b1f'; ctx.fillRect(px, py, tile, tile);
        if ((x + y) % 3 === 0) { ctx.fillStyle = '#233034'; ctx.fillRect(px + tile / 2, py + tile / 2, 1, 1); }
        continue;
      }
      if (maze.grid[y][x] === 1) {
        ctx.fillStyle = visible ? '#738786' : '#3e5154'; ctx.fillRect(px + 0.5, py + 0.5, tile - 1, tile - 1);
        ctx.fillStyle = visible ? '#a6b6aa' : '#54696b'; ctx.fillRect(px + 1, py + 1, tile - 2, Math.max(1, tile * 0.09));
        ctx.fillStyle = '#0003'; ctx.fillRect(px + 1, py + tile - 3, tile - 2, 2);
      } else {
        ctx.fillStyle = visible ? '#283635' : '#192629'; ctx.fillRect(px, py, tile, tile);
        if (player.trail.has(id)) {
          ctx.fillStyle = visible ? '#a8935865' : '#a893583a';
          ctx.beginPath(); ctx.arc(px + tile / 2, py + tile / 2, Math.max(1, tile * 0.07), 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    // The exit's beacon cuts through the fog; its surrounding corridors do not.
    const ex = (maze.exit.x + 0.5) * tile, ey = (maze.exit.y + 0.5) * tile;
    const unlocked = game.keys >= game.level.keys, pulse = effects.reducedMotion ? 0.5 : (Math.sin(time * 3) + 1) / 2;
    ctx.save(); ctx.shadowColor = COLORS.cyan; ctx.shadowBlur = 12 + pulse * 9;
    ctx.strokeStyle = COLORS.cyan; ctx.lineWidth = 2;
    ctx.strokeRect(ex - tile * 0.32, ey - tile * 0.32, tile * 0.64, tile * 0.64);
    ctx.fillStyle = unlocked ? '#7ee5ef66' : '#7ee5ef20'; ctx.fillRect(ex - tile * 0.26, ey - tile * 0.26, tile * 0.52, tile * 0.52);
    ctx.beginPath(); ctx.moveTo(ex - tile * 0.14, ey); ctx.lineTo(ex + tile * 0.13, ey);
    ctx.moveTo(ex, ey - tile * 0.13); ctx.lineTo(ex + tile * 0.13, ey); ctx.lineTo(ex, ey + tile * 0.13); ctx.stroke();
    if (!unlocked) { ctx.fillStyle = COLORS.cyan; ctx.fillRect(ex - 2, ey + tile * 0.28, 4, 3); }
    ctx.restore();
    for (const [id, item] of items) {
      if (!fog.explored.has(id)) continue;
      const x = (item.x + 0.5) * tile, y = (item.y + 0.5) * tile;
      ctx.save(); ctx.globalAlpha = fog.visible.has(id) ? 1 : 0.5;
      if (item.type === 'key') {
        ctx.shadowBlur = 10; ctx.shadowColor = COLORS.gold; diamond(ctx, x, y, tile * 0.24, COLORS.gold);
        ctx.fillStyle = COLORS.gold; ctx.fillRect(x - 1, y - 1, 2, 2);
      } else if (item.type === 'oil') {
        ctx.fillStyle = COLORS.oil; ctx.fillRect(x - tile * 0.15, y - tile * 0.12, tile * 0.3, tile * 0.37);
        ctx.fillRect(x - tile * 0.08, y - tile * 0.24, tile * 0.16, tile * 0.12);
        ctx.fillStyle = '#293d32'; ctx.fillRect(x - tile * 0.09, y, tile * 0.18, 2);
      } else {
        ctx.strokeStyle = COLORS.trap; ctx.lineWidth = 1.6; ctx.beginPath();
        ctx.moveTo(x, y - tile * 0.24); ctx.lineTo(x + tile * 0.24, y + tile * 0.2); ctx.lineTo(x - tile * 0.24, y + tile * 0.2); ctx.closePath(); ctx.stroke();
        ctx.fillStyle = COLORS.trap; ctx.fillRect(x - 0.8, y - tile * 0.06, 1.6, tile * 0.12);
      }
      ctx.restore();
    }
    const px = (player.drawX + 0.5) * tile, py = (player.drawY + 0.5) * tile;
    const glow = ctx.createRadialGradient(px, py, 0, px, py, tile * 2.2);
    glow.addColorStop(0, '#f5ce8323'); glow.addColorStop(1, '#f5ce8300');
    ctx.fillStyle = glow; ctx.fillRect(px - tile * 2.2, py - tile * 2.2, tile * 4.4, tile * 4.4);
    ctx.save(); ctx.shadowColor = COLORS.gold; ctx.shadowBlur = 15;
    ctx.fillStyle = COLORS.gold; ctx.beginPath(); ctx.arc(px, py, tile * 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = '#fff8cf'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(px, py, tile * 0.36, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#5c4a2a'; ctx.fillRect(px - tile * 0.08, py - tile * 0.07, tile * 0.16, tile * 0.13); ctx.restore();
    effects.particles.forEach(p => {
      ctx.globalAlpha = p.life / p.maxLife; ctx.fillStyle = p.color;
      ctx.fillRect((p.x + 0.5) * tile, (p.y + 0.5) * tile, 3, 3);
    });
    ctx.globalAlpha = 1; ctx.restore();
    effects.messages.forEach((message, i) => {
      ctx.save(); ctx.globalAlpha = Math.min(1, message.life); ctx.font = '600 12px system-ui';
      const tw = ctx.measureText(message.text).width;
      ctx.fillStyle = '#101719e8'; ctx.fillRect((width - tw) / 2 - 12, height - 44 - i * 30, tw + 24, 25);
      ctx.textAlign = 'center'; ctx.fillStyle = message.color; ctx.fillText(message.text, width / 2, height - 27 - i * 30); ctx.restore();
    });
    this.drawMinimap(game);
  }
  drawMinimap(game) {
    const { ctx, width, height } = fitCanvas(this.minimap);
    const { maze } = game.level, { fog, player } = game;
    const tile = Math.max(0.1, Math.min((width - 28) / maze.size, (height - 28) / maze.size));
    const ox = (width - maze.size * tile) / 2, oy = (height - maze.size * tile) / 2;
    ctx.clearRect(0, 0, width, height); ctx.fillStyle = '#10191c'; ctx.fillRect(ox - 3, oy - 3, maze.size * tile + 6, maze.size * tile + 6);
    for (let y = 0; y < maze.size; y++) for (let x = 0; x < maze.size; x++) {
      if (!fog.explored.has(cellId(x, y))) continue;
      ctx.fillStyle = maze.grid[y][x] === 1 ? '#7d9390' : '#26393c';
      ctx.fillRect(ox + x * tile, oy + y * tile, tile + 0.15, tile + 0.15);
    }
    for (const [id, item] of game.level.items) {
      if (item.type !== 'key' || !fog.explored.has(id)) continue;
      ctx.fillStyle = COLORS.gold; ctx.fillRect(ox + (item.x + 0.25) * tile, oy + (item.y + 0.25) * tile, tile * 0.5, tile * 0.5);
    }
    ctx.strokeStyle = COLORS.cyan; ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + maze.exit.x * tile, oy + maze.exit.y * tile, tile, tile);
    ctx.fillStyle = COLORS.gold; ctx.beginPath();
    ctx.arc(ox + (player.drawX + 0.5) * tile, oy + (player.drawY + 0.5) * tile, Math.max(2, tile * 0.4), 0, Math.PI * 2); ctx.fill();
  }
}
