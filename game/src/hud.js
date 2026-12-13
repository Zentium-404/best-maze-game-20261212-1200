export function formatTime(seconds) {
  const value = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}

export class HUD {
  constructor() {
    this.elements = Object.fromEntries(['level', 'timer', 'remaining', 'steps', 'keys', 'completed', 'chamber-name', 'maze-size', 'explored', 'fuel', 'fuel-bar', 'lantern-note', 'mute', 'pause', 'overlay', 'overlay-title', 'overlay-kicker', 'overlay-body', 'overlay-actions'].map(id => [id, document.getElementById(id)]));
  }
  update(game) {
    const e = this.elements, remaining = Math.max(0, game.level.limit - game.elapsed);
    e.level.innerHTML = `${String(game.index + 1).padStart(2, '0')} <small>/ 05</small>`;
    e.timer.textContent = formatTime(game.elapsed);
    e.remaining.textContent = `${Math.ceil(remaining)}s remaining`;
    e.timer.classList.toggle('urgent', remaining < 20);
    e.steps.textContent = game.player.steps;
    e.keys.innerHTML = `${game.keys} <small>/ ${game.level.keys}</small>`;
    e.completed.textContent = game.completed;
    e['chamber-name'].textContent = game.level.name;
    e['maze-size'].textContent = `${game.level.size} × ${game.level.size}`;
    e.explored.textContent = `${game.fog.percentage(game.level.maze)}%`;
    e.fuel.textContent = `${Math.ceil(game.fuel)}%`;
    e['fuel-bar'].style.width = `${game.fuel}%`;
    e['fuel-bar'].style.background = game.fuel < 25 ? '#f2a47a' : '#f5ce83';
    e['lantern-note'].textContent = game.fuel < 25 ? 'Low oil. Two-cell sight. Find a refill.' : 'A steady light. Five-cell sight.';
    e.pause.disabled = !['playing', 'paused'].includes(game.state);
  }
  setMute(muted) {
    this.elements.mute.innerHTML = `${muted ? 'Sound off' : 'Sound on'} <kbd>M</kbd>`;
    this.elements.mute.setAttribute('aria-pressed', String(muted));
  }
  hideOverlay() {
    if (this.elements.overlay.contains(document.activeElement)) document.activeElement.blur();
    this.elements.overlay.hidden = true;
  }
  overlay(kicker, title, body, actions) {
    const e = this.elements;
    e['overlay-kicker'].textContent = kicker;
    e['overlay-title'].textContent = title;
    e['overlay-body'].innerHTML = body;
    e['overlay-actions'].replaceChildren();
    actions.forEach(({ label, action, primary = false }) => {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = label;
      if (primary) button.className = 'primary';
      button.addEventListener('click', action);
      e['overlay-actions'].append(button);
    });
    e.overlay.hidden = false;
    e['overlay-actions'].querySelector('button')?.focus({ preventScroll: true });
  }
}
