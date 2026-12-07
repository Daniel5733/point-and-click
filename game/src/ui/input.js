// Raw mouse and keyboard events, turned into stage coordinates and plain callbacks.

export function listen(canvas, renderer, on) {
  const pos = (e) => renderer.toStage(e.clientX, e.clientY);
  canvas.addEventListener('mousemove', (e) => on.move(pos(e)));
  canvas.addEventListener('mouseleave', () => on.leave());
  canvas.addEventListener('mousedown', (e) => {
    e.preventDefault();
    on.press(pos(e), { look: e.button === 2, hurry: e.detail >= 2 });
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  globalThis.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' || e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
    on.key(e.key, true, e.repeat);
  });
  globalThis.addEventListener('keyup', (e) => on.key(e.key, false, false));
  globalThis.addEventListener('blur', () => on.key('Tab', false, false));
  globalThis.addEventListener('resize', () => renderer.resize());
}
