export function bindInput({ action, restart, pause, sound }) {
  const held = new Set();
  const driving = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD']);
  window.addEventListener('keydown', event => {
    if (driving.has(event.code) || event.code === 'Space' && event.target === document.body) event.preventDefault();
    held.add(event.code);
    if (event.repeat) return;
    if (event.code === 'KeyR') restart();
    if (event.code === 'Escape' || event.code === 'KeyP') pause();
    if (event.code === 'KeyM') sound();
    if (event.code === 'Space' && event.target === document.body) action();
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  window.addEventListener('blur', () => {
    held.clear();
    pause(true);
  });
  document.querySelector('#action').onclick = action;
  document.querySelector('#restart').onclick = restart;
  document.querySelector('#sound').onclick = sound;
  const down = (a, b) => Number(held.has(a) || held.has(b));
  return () => ({
    throttle: down('ArrowUp', 'KeyW'),
    brake: down('ArrowDown', 'KeyS'),
    steer: down('ArrowRight', 'KeyD') - down('ArrowLeft', 'KeyA'),
  });
}
