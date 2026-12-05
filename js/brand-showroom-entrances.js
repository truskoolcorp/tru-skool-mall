/* Crossing a brand threshold opens its dedicated walk-in room. */
(() => {
  if (!window.AFRAME) return;
  AFRAME.registerComponent('brand-showroom-thresholds', {
    tick() {
      const { x, z } = this.el.object3D.position;
      const previous = this.previous;
      this.previous = { x, z };
      if (!previous || this.entering || Math.abs(z + 22) > 1.15 || Math.abs(previous.z + 22) > 1.15) return;
      if (typeof MallState === 'undefined' || MallState.mode !== 'virtual') return;
      if (Math.abs(x - previous.x) > .8) return; // Teleports are not doorway crossings.
      let destination;
      if (previous.x > -5 && x <= -5) destination = 'faithfully-faded-showroom.html';
      if (previous.x < 5 && x >= 5) destination = 'hoe-showroom.html';
      if (destination) { this.entering = true; window.location.assign(destination); }
    },
  });
  document.getElementById('camera-rig')?.setAttribute('brand-showroom-thresholds', '');
})();
