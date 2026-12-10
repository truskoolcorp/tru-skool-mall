/* Crossing a brand threshold opens its dedicated walk-in room. */
(() => {
  if (!window.AFRAME) return;
  AFRAME.registerComponent('brand-showroom-thresholds', {
    init() {
      this.resume = () => { this.entering = false; this.previous = null; };
      window.addEventListener('pageshow', this.resume);
    },
    remove() {
      window.removeEventListener('pageshow', this.resume);
    },
    tick() {
      const { x, z } = this.el.object3D.position;
      const previous = this.previous;
      this.previous = { x, z };
      if (!previous || this.entering) return;
      if (typeof MallState === 'undefined' || MallState.mode !== 'virtual') return;
      if (Math.abs(x - previous.x) > .8 || Math.abs(z - previous.z) > .8) return; // Teleports are not doorway crossings.
      let destination;
      const inFrontOf = center => Math.abs(z - center) <= 1.15 && Math.abs(previous.z - center) <= 1.15;
      if (inFrontOf(-22)) {
        if (previous.x > -5 && x <= -5) destination = 'faithfully-faded-showroom.html';
        if (previous.x < 5 && x >= 5) destination = 'hoe-showroom.html';
      }
      if (inFrontOf(-8)) {
        if (previous.x > -5 && x <= -5) destination = 'concrete-rose-showroom.html';
        if (previous.x < 5 && x >= 5) destination = 'bijadi-showroom.html';
      }
      if (inFrontOf(-38) && previous.x > -5 && x <= -5) destination = 'wanderlust-showroom.html';
      if (previous.z > -56 && z <= -56 && Math.abs(x) < 1.65 && Math.abs(previous.x) < 1.65) {
        destination = 'verse-record-store.html';
      }
      if (destination) { this.entering = true; window.location.assign(destination); }
    },
  });
  document.getElementById('camera-rig')?.setAttribute('brand-showroom-thresholds', '');
})();
