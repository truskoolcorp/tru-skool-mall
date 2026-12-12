(() => {
  const panel = document.getElementById('tour-view-modes');
  const launch = document.getElementById('tour-place-ar');
  const fallback = document.getElementById('tour-ar-preview');
  const status = document.getElementById('tour-ar-status');
  const rig = document.getElementById('tour-rig');
  const gallery = { file: 'tidal-inversion', name: 'Tidal Inversion', anchor: 'tidal-inversion', surface: 'a clear floor or tabletop' };
  const venue = { file: 'cafe-sativa-tabletop', name: 'Café Sativa tabletop', anchor: 'tabletop', surface: 'a clear tabletop' };
  let modulePromise;
  let viewer;
  let selected;

  function objectAtPosition() {
    // Match the Gallery scope used by its walkthrough monitor.
    const { x, z } = rig.object3D.position;
    return x > 0 && x < 7.5 && z > -21 && z < -13.8 ? gallery : venue;
  }

  function updateReadiness(candidate, waiting = false) {
    if (candidate !== viewer) return;
    launch.disabled = !candidate.loaded || !candidate.canActivateAR;
    status.textContent = candidate.canActivateAR
      ? (candidate.loaded ? '' : 'Preparing the AR model…')
      : (waiting ? 'Checking AR support…' : 'AR is unavailable here. Open the 3D preview instead.');
  }

  async function prepare() {
    const object = objectAtPosition();
    if (object === selected) return;
    selected = object;
    viewer?.remove();
    viewer = undefined;
    launch.disabled = true;
    launch.textContent = 'Place ' + object.name + ' in AR';
    fallback.href = '/ar.html?from=walkthrough#' + object.anchor;
    status.textContent = 'Preparing the AR model…';
    try {
      modulePromise ??= import('https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js');
      await modulePromise;
      if (selected !== object || viewer) return;
      const model = document.createElement('model-viewer');
      viewer = model;
      model.id = 'tour-ar-model';
      for (const [name, value] of Object.entries({
        src: '/assets/ar/' + object.file + '.glb',
        'ios-src': '/assets/ar/' + object.file + '.usdz',
        alt: object.name,
        loading: 'eager',
        ar: '',
        'ar-modes': 'webxr quick-look scene-viewer',
        'ar-placement': 'floor',
        'ar-scale': 'fixed',
        'xr-environment': '',
      })) model.setAttribute(name, value);
      const prompt = document.createElement('p');
      prompt.className = 'tour-ar-instructions';
      prompt.setAttribute('role', 'status');
      model.append(prompt);
      model.addEventListener('load', () => updateReadiness(model, !model.canActivateAR));
      model.addEventListener('ar-status', event => {
        if (model !== viewer) return;
        const state = event.detail.status;
        if (state === 'session-started') {
          panel.open = false;
          prompt.textContent = 'Aim at ' + object.surface + ' and move slowly.';
        } else if (state === 'object-placed') {
          prompt.textContent = 'Placed. Drag to move, twist to turn, or tap × to return to the walkthrough.';
        } else if (state === 'failed') {
          panel.open = true;
          status.textContent = 'AR could not open. You can try again or open the 3D preview.';
        }
      });
      let capability;
      model.addEventListener('error', () => {
        clearInterval(capability);
        if (model !== viewer) return;
        launch.disabled = true;
        status.textContent = 'The AR model could not load. The 3D preview is still available.';
      });
      document.body.append(model);
      updateReadiness(model, true);
      const deadline = performance.now() + 5000;
      capability = setInterval(() => {
        const finished = model.canActivateAR || performance.now() >= deadline;
        if (finished || model !== viewer) clearInterval(capability);
        updateReadiness(model, !finished);
      }, 200);
    } catch {
      modulePromise = undefined;
      if (selected !== object) return;
      selected = undefined;
      status.textContent = 'The AR viewer could not load. Open the 3D preview instead.';
    }
  }

  panel.addEventListener('toggle', () => {
    if (panel.open) prepare();
  });

  launch.addEventListener('click', () => {
    if (objectAtPosition() !== selected) {
      prepare();
      return;
    }
    if (!viewer?.loaded || !viewer.canActivateAR) return;
    // Keep activation in the original tap to satisfy browser gesture requirements.
    const request = viewer.activateAR();
    panel.open = false;
    Promise.resolve(request).catch(() => {
      panel.open = true;
      status.textContent = 'AR could not open. You can try again or open the 3D preview.';
    });
  });
})();
