(() => {
  const model = document.getElementById('venue');
  const rig = document.getElementById('tour-rig');
  const status = document.getElementById('tour-status');
  const controls = document.querySelectorAll('.tour-controls button');
  let ready = false;
  let timeout;

  // R22's public corridor spans x=-15..15 and z=-5..-3.
  // Leave a margin along the walls and keep this tour on the corridor floor.
  function stayOnCorridor() {
    const position = rig.object3D.position;
    position.x = Math.min(14.5, Math.max(-14.5, position.x));
    position.z = Math.min(-3.3, Math.max(-4.7, position.z));
  }

  function resetView() {
    rig.object3D.position.set(-14, 0, -4);
    rig.object3D.rotation.y = -Math.PI / 2;
    const look = document.getElementById('tour-camera').components['look-controls'];
    if (look?.yawObject && look?.pitchObject) {
      look.yawObject.rotation.y = 0;
      look.pitchObject.rotation.x = 0;
    }
  }

  function fail() {
    if (ready) return;
    clearTimeout(timeout);
    status.textContent = 'The 3D venue could not load. Return to the Mall or open the concierge.';
  }

  controls.forEach(button => { button.disabled = true; });
  if (!window.AFRAME) {
    fail();
    return;
  }
  AFRAME.registerComponent('cs-corridor-bounds', {
    tick() {
      if (ready) stayOnCorridor();
    },
  });
  rig.setAttribute('cs-corridor-bounds', '');
  timeout = setTimeout(fail, 15000);
  model.addEventListener('model-error', fail);
  function startTour() {
    // The exported point lights use offline-render intensities. Balance them
    // for the browser while preserving the original model and its materials.
    model.getObject3D('mesh').traverse(object => {
      if (object.isLight) {
        object.intensity = object.name.startsWith('LGT_warm_hospitality')
          ? object.intensity * 0.1 : 0;
      }
    });
    clearTimeout(timeout);
    resetView();
    ready = true;
    rig.setAttribute('tank-controls', 'enabled', true);
    controls.forEach(button => { button.disabled = false; });
    status.hidden = true;
  }
  if (model.getObject3D?.('mesh')) startTour();
  else model.addEventListener('model-loaded', startTour, { once: true });

  controls.forEach(button => {
    button.addEventListener('click', () => {
      if (!ready) return;
      if (button.id === 'tour-reset') {
        resetView();
        return;
      }
      const { position, rotation } = rig.object3D;
      if (button.dataset.turn) rotation.y += Number(button.dataset.turn) * Math.PI / 8;
      if (button.dataset.walk) {
        const step = Number(button.dataset.walk) * 0.65;
        position.x -= Math.sin(rotation.y) * step;
        position.z -= Math.cos(rotation.y) * step;
        stayOnCorridor();
      }
    });
  });
})();
