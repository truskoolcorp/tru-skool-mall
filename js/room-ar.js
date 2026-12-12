(() => {
  const preview = '/ar.html?from=walkthrough#tidal-inversion';
  let modulePromise;
  let model;

  function addAction(actions) {
    const link = document.createElement('a');
    link.href = preview;
    link.textContent = 'Preview sculpture in 3D';
    const button = document.createElement('button');
    button.type = 'button';
    button.hidden = true;
    button.textContent = 'Place sculpture in AR';
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    actions.prepend(button, link, status);

    if (model) configure();
    else {
      modulePromise ??= import('https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js');
      modulePromise.then(() => {
        if (!actions.isConnected) return;
        if (!model) createModel();
        configure();
      }).catch(() => { modulePromise = undefined; });
    }

    function configure() {
      const current = model;
      const deadline = performance.now() + 5000;
      const timer = setInterval(update, 200);
      update();
      function update() {
        if (!actions.isConnected || performance.now() >= deadline || current.loaded && current.canActivateAR) clearInterval(timer);
        const supported = current.loaded && current.canActivateAR;
        button.hidden = !supported;
        link.hidden = supported;
      }
      button.addEventListener('click', () => {
        const failed = () => {
          button.hidden = true;
          link.hidden = false;
          status.textContent = 'AR could not open.';
          link.focus();
        };
        function onStatus(event) {
          if (event.detail.status === 'session-started') actions.closest('dialog')?.close();
          if (event.detail.status !== 'failed' && event.detail.status !== 'not-presenting') return;
          current.removeEventListener('ar-status', onStatus);
          if (event.detail.status === 'failed') failed();
        }
        current.addEventListener('ar-status', onStatus);
        Promise.resolve(current.activateAR()).catch(() => {
          current.removeEventListener('ar-status', onStatus);
          failed();
        });
      });
    }
  }

  function createModel() {
    model = document.createElement('model-viewer');
    model.id = 'tour-ar-model';
    for (const [name, value] of Object.entries({
      src: '/assets/ar/tidal-inversion.glb',
      'ios-src': '/assets/ar/tidal-inversion.usdz',
      alt: 'Tidal Inversion',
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
    model.addEventListener('ar-status', event => {
      if (event.detail.status === 'session-started') prompt.textContent = 'Aim at a clear floor or tabletop and move slowly.';
      if (event.detail.status === 'object-placed') prompt.textContent = 'Placed. Drag to move, twist to turn, or tap × to return to the Gallery.';
    });
    document.body.append(model);
  }

  document.addEventListener('cs-sculpture-action', event => addAction(event.detail));
})();
