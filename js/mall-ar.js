(() => {
  const from = new URLSearchParams(location.search).get('from');
  const returnLink = document.getElementById('return-to-3d');
  if (from === 'walkthrough') {
    returnLink.href = '/cs-walkthrough.html?resume=1';
    returnLink.textContent = 'Return to your spot in Café Sativa';
  } else if (from === 'mall') {
    returnLink.href = '/';
    returnLink.textContent = 'Return to the mall';
    const referrer = document.referrer && new URL(document.referrer);
    if (referrer && referrer.origin === location.origin && ['/', '/index.html'].includes(referrer.pathname)) {
      returnLink.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || history.length < 2) return;
        event.preventDefault();
        history.back();
      });
    }
  }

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
