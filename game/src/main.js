import { createLevel, LEVELS } from './levels.js';
import { Player } from './player.js';
import { Fog } from './fog.js';
import { HUD, formatTime } from './hud.js';
import { Audio } from './audio.js';
import { Effects } from './effects.js';
import { Input } from './input.js';
import { Renderer } from './render.js';
import { cellId } from './maze.js';

const audio = new Audio(), hud = new HUD(), renderer = new Renderer();
const game = { state: 'title', index: 0, completed: 0, totalTime: 0, totalSteps: 0, elapsed: 0, fuel: 100, keys: 0, pendingDirection: null };
let input;

function loadLevel(index) {
  game.index = index; game.level = createLevel(index);
  game.player = new Player(game.level.maze.start); game.fog = new Fog(); game.effects = new Effects();
  game.elapsed = 0; game.fuel = 100; game.keys = 0; game.pendingDirection = null;
  game.player.trail.add(cellId(game.player.x, game.player.y));
  reveal(); input?.clear(); hud.update(game);
}

function reveal() {
  game.fog.reveal(game.level.maze, game.player.x, game.player.y, game.fuel < 25 ? 2 : 5);
}

function startRun() {
  audio.unlock(); game.completed = 0; game.totalTime = 0; game.totalSteps = 0;
  loadLevel(0); game.state = 'playing'; lastTime = performance.now(); hud.hideOverlay(); hud.update(game);
  game.effects.message('Find the diamond seal. The cyan beacon is your way out.');
}

function move(direction) {
  if (game.state !== 'playing') return;
  if (game.player.progress < 1) { game.pendingDirection = direction; return; }
  game.pendingDirection = null;
  game.player.move(direction, game.level.maze);
}

function arrive() {
  const { player, level, effects } = game, id = cellId(player.x, player.y);
  player.trail.add(id); audio.play('step');
  const item = level.items.get(id);
  if (item) {
    level.items.delete(id);
    if (item.type === 'key') {
      game.keys++; audio.play('key'); effects.burst(player.x, player.y, '#f5ce83');
      effects.message(game.keys === level.keys ? 'All seals found. The beacon is unbound!' : `Seal recovered · ${game.keys} / ${level.keys}`);
    } else if (item.type === 'oil') {
      game.fuel = Math.min(100, game.fuel + 35); audio.play('oil'); effects.burst(player.x, player.y, '#cedd9e'); effects.message('Lantern replenished · +35 oil', '#cedd9e');
    } else {
      game.elapsed += 8; game.fuel = Math.max(0, game.fuel - 18); audio.play('trap');
      effects.burst(player.x, player.y, '#f2a47a', 24); effects.shake = effects.reducedMotion ? 0 : 0.3;
      effects.message('Snare! +8 seconds · −18 oil', '#f2a47a');
    }
  }
  reveal();
  if (game.fuel <= 0 || game.elapsed >= level.limit) { gameOver(); return; }
  if (player.x === level.maze.exit.x && player.y === level.maze.exit.y) {
    if (game.keys >= level.keys) completeLevel();
    else { audio.play('locked'); effects.message(`Exit sealed · Find ${level.keys - game.keys} more diamond seal${level.keys - game.keys === 1 ? '' : 's'}`, '#7ee5ef'); }
  }
}

function completeLevel() {
  game.state = 'complete'; input.clear(); game.pendingDirection = null;
  game.completed++; game.totalTime += game.elapsed; game.totalSteps += game.player.steps;
  audio.play('complete'); game.effects.burst(game.player.x, game.player.y, '#7ee5ef', 55);
  const final = game.completed === LEVELS.length;
  if (final) {
    game.state = 'won';
    hud.overlay('THE ATLAS IS WHOLE', 'You carried the light home.',
      `<p>Five chambers charted. The lost paths have a name again.</p><p class="result-stats">${formatTime(game.totalTime)} total · ${game.totalSteps} steps<br>5 / 5 chambers completed</p>`,
      [{ label: 'New expedition', action: startRun, primary: true }]);
  } else {
    const next = LEVELS[game.index + 1];
    hud.overlay('CHAMBER CHARTED', 'A path through the dark.',
      `<p>${game.level.name} is behind you.</p><p class="result-stats">${formatTime(game.elapsed)} · ${game.player.steps} steps · ${game.fog.percentage(game.level.maze)}% mapped</p><p>Next: ${next.name}<br>${next.size} × ${next.size} · ${next.keys} seals · more snares</p>`,
      [{ label: 'Enter next chamber →', primary: true, action: nextLevel }, { label: 'Restart expedition', action: startRun }]);
  }
}

function nextLevel() {
  if (game.state !== 'complete') return;
  audio.unlock(); loadLevel(game.index + 1); game.state = 'playing'; lastTime = performance.now(); hud.hideOverlay(); hud.update(game);
}

function gameOver() {
  if (game.state !== 'playing') return;
  game.state = 'over'; input.clear(); game.pendingDirection = null; audio.play('over');
  const empty = game.fuel <= 0;
  hud.overlay('EXPEDITION ENDED', empty ? 'The lantern falls quiet.' : 'The chamber closes.',
    `<p>${empty ? 'Your oil ran dry. Search for the pale oil bottles and avoid triangle snares.' : 'Time slipped away. Every snare adds eight seconds; your explored map helps you retrace your path.'}</p><p class="result-stats">${game.completed} chambers completed<br>${formatTime(game.elapsed)} this chamber · ${game.player.steps} steps</p>`,
    [{ label: 'Restart expedition', action: startRun, primary: true }]);
}

function pause(reason = 'Take a breath. Your lantern and timer are resting.') {
  if (game.state !== 'playing') return;
  game.state = 'paused'; input.clear(); game.pendingDirection = null;
  hud.overlay('EXPEDITION PAUSED', 'The dark can wait.', `<p>${reason}</p><p class="result-stats">${formatTime(game.elapsed)} · ${game.player.steps} steps</p>`,
    [{ label: 'Resume expedition', action: resume, primary: true }, { label: 'Restart expedition', action: startRun }]);
  hud.update(game);
}
function resume() {
  if (document.hidden || game.state !== 'paused') return;
  audio.unlock(); game.state = 'playing'; input.clear(); hud.hideOverlay(); lastTime = performance.now(); hud.update(game);
}
function togglePause() { if (game.state === 'paused') resume(); else pause(); }
function toggleMute() { audio.unlock(); hud.setMute(audio.toggle()); }

input = new Input({ unlock: () => audio.unlock(), move, pause: togglePause, mute: toggleMute,
  start: () => {
    if (['title', 'over', 'won'].includes(game.state)) startRun();
    else if (game.state === 'complete') nextLevel();
    else if (game.state === 'paused') resume();
  }
});
document.getElementById('pause').addEventListener('click', togglePause);
document.getElementById('mute').addEventListener('click', toggleMute);
document.addEventListener('visibilitychange', () => {
  input.clear();
  if (document.hidden) pause('You left the expedition window. Resume when you’re ready; no time or oil was lost.');
  lastTime = performance.now();
});

loadLevel(0);
hud.overlay('A LIGHT IN THE UNKNOWN', 'Every step reveals a world.',
  '<p>You are the last cartographer. Cross five shifting chambers and carry your lantern home.</p><ul><li><b>WASD / arrows</b> to move. Hold to keep walking.</li><li>Find all <b>diamond seals</b>, then reach the <b>cyan exit</b>.</li><li>Your map fills as you explore. Oil refills your light.</li><li>Triangle snares cost <b>8 seconds + 18 oil</b>.</li><li><b>Esc / P</b> pauses · <b>M</b> mutes. Touch arrows on mobile.</li></ul>',
  [{ label: 'Begin expedition →', action: startRun, primary: true }]);

let lastTime = performance.now();
function frame(now) {
  // Never advance more than 100ms after a delayed frame or tab switch.
  const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
  if (game.state === 'playing') {
    const previousRadius = game.fuel < 25 ? 2 : 5;
    game.elapsed += dt; game.fuel = Math.max(0, game.fuel - dt * 0.26);
    if (game.elapsed >= game.level.limit || game.fuel <= 0) gameOver();
    else {
      if (previousRadius !== (game.fuel < 25 ? 2 : 5)) reveal();
      game.player.update(dt, arrive);
      if (game.state === 'playing' && game.player.progress >= 1) {
        const direction = game.pendingDirection || input.direction;
        if (direction) move(direction);
      }
    }
  }
  if (['playing', 'complete', 'won', 'over'].includes(game.state)) game.effects.update(dt);
  renderer.draw(game, now / 1000); hud.update(game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
