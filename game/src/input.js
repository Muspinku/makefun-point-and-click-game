// input.js — mouse, sentuhan, dan keyboard: hover hotspot, kursor, klik, tombol.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { hotspotAt } from './world.js';

export function createInput(canvas) {
  const mouse = { x: 0, y: 0, inside: false, clicked: null };
  const keys = { pressed: [] };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const pos = toGameCoords(event);
    mouse.x = pos.x;
    mouse.y = pos.y;
    mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });
  canvas.addEventListener('click', (event) => {
    mouse.clicked = toGameCoords(event);
  });
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const touch = event.touches[0];
    mouse.clicked = toGameCoords(touch);
    mouse.x = mouse.clicked.x;
    mouse.y = mouse.clicked.y;
    mouse.inside = true;
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    keys.pressed.push(event.key.toLowerCase());
    if (event.key === ' ') event.preventDefault();
  });

  function takeClick() {
    const click = mouse.clicked;
    mouse.clicked = null;
    return click;
  }

  function takeKeys() {
    const pressed = keys.pressed;
    keys.pressed = [];
    return pressed;
  }

  function updateHover(state) {
    if (!mouse.inside || state.screen !== 'play' || state.dialog) {
      if (state.dialog) state.hoverHotspot = null;
      return;
    }
    const spot = hotspotAt(mouse.x, mouse.y);
    state.hoverHotspot = spot ? spot.id : null;
    canvas.style.cursor = spot ? 'pointer' : 'none';
  }

  return { mouse, takeClick, takeKeys, updateHover };
}
