(() => {
  for (const viewer of document.querySelectorAll('model-viewer')) {
    const status = viewer.parentElement.querySelector('.status');
    let ready = false;
    function describe() {
      status.textContent = viewer.canActivateAR
        ? '3D preview. Select Place to open your room in AR.'
        : '3D preview. AR placement is unavailable on this device or browser.';
    }
    viewer.addEventListener('load', () => { ready = true; describe(); });
    viewer.addEventListener('error', () => {
      status.textContent = 'The model could not load. The full walkthrough is available above.';
    });
    viewer.addEventListener('ar-status', event => {
      switch (event.detail.status) {
        case 'session-started':
          status.textContent = 'AR is open. Move slowly while the camera finds a surface.';
          break;
        case 'object-placed':
          status.textContent = 'Model placed in your space.';
          break;
        case 'failed':
          status.textContent = 'AR could not start. You are in the browser 3D preview.';
          break;
        case 'not-presenting':
          if (ready && !status.textContent.startsWith('AR could not start')) describe();
          break;
      }
    });
    customElements.whenDefined('model-viewer').then(() => {
      if (viewer.loaded) { ready = true; describe(); }
    });
    setTimeout(() => {
      if (!ready && status.textContent === 'Loading 3D preview…') {
        status.textContent = 'Still loading. You can open the full walkthrough using the links above.';
      }
    }, 14000);
  }
})();
