(() => {
  for (const viewer of document.querySelectorAll('model-viewer')) {
    const status = viewer.parentElement.querySelector('.status');
    let ready = false;
    function describe() {
      status.textContent = viewer.canActivateAR
        ? 'Place on a flat surface in good light.'
        : 'Drag to rotate. AR placement requires a compatible device.';
    }
    viewer.addEventListener('load', () => { ready = true; describe(); });
    viewer.addEventListener('error', () => {
      status.textContent = 'The model could not load. The full walkthrough is available above.';
    });
    viewer.addEventListener('ar-status', event => {
      if (event.detail.status === 'failed') status.textContent = 'AR could not start. You can still explore the model here.';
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
