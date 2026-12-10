export function mountMovementPad(root, update, reset) {
  root.classList.add('mall-movement-pad');
  root.setAttribute('aria-label', 'Movement controls');
  root.innerHTML = `
    <div class="mall-movement-stick" aria-hidden="true"><span></span></div>
    <details><summary>Arrow controls</summary><div>
      <button type="button" data-axis="x" data-value="-1" aria-label="Turn left">↶</button>
      <button type="button" data-axis="y" data-value="-1" aria-label="Walk forward">↑</button>
      <button type="button" data-axis="y" data-value="1" aria-label="Walk backward">↓</button>
      <button type="button" data-axis="x" data-value="1" aria-label="Turn right">↷</button>
      ${reset ? '<button type="button" data-reset>Reset view</button>' : ''}
    </div></details>`;
  const stick = root.firstElementChild;
  const knob = stick.firstElementChild;
  let active;
  let pulse;
  function change(x, y) {
    knob.style.transform = `translate(${x * 25}px,${y * 25}px)`;
    update(x, y);
  }
  function stop() {
    active = undefined;
    clearTimeout(pulse);
    change(0, 0);
  }
  function drag(event) {
    const rect = stick.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) / 30;
    const y = (event.clientY - rect.top - rect.height / 2) / 30;
    const magnitude = Math.max(1, Math.hypot(x, y));
    change(x / magnitude, y / magnitude);
  }
  for (const control of [stick, ...root.querySelectorAll('[data-axis]')]) {
    const activate = control === stick ? drag : () => {
      const value = Number(control.dataset.value);
      change(control.dataset.axis === 'x' ? value : 0, control.dataset.axis === 'y' ? value : 0);
    };
    control.addEventListener('pointerdown', event => {
      if (event.button !== 0 || active !== undefined) return;
      clearTimeout(pulse);
      active = event.pointerId;
      control.setPointerCapture(active);
      activate(event);
    });
    control.addEventListener('beforexrselect', event => event.preventDefault());
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      control.addEventListener(type, event => {
        if (active === event.pointerId) stop();
      });
    }
    control.addEventListener('click', event => {
      if (control !== stick && event.detail === 0) {
        clearTimeout(pulse);
        activate(event);
        pulse = setTimeout(stop, 170);
      }
    });
  }
  stick.addEventListener('pointermove', event => { if (active === event.pointerId) drag(event); });
  root.querySelector('[data-reset]')?.addEventListener('click', reset);
  root.querySelector('details').addEventListener('toggle', stop);
  addEventListener('blur', stop);
  document.addEventListener('visibilitychange', stop);
}
