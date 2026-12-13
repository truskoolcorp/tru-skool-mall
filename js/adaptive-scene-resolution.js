(() => {
  AFRAME.registerComponent('cs-adaptive-resolution', {
    init() {
      this.samples = [];
      this.fastWindows = 0;
      this.nextWindow = 0;
    },
    tick(time, delta) {
      const renderer = this.el.renderer;
      if (!this.el.hasLoaded || !renderer || !delta || document.hidden || renderer.xr.isPresenting) {
        this.samples.length = 0;
        this.fastWindows = 0;
        this.nextWindow = time + 900;
        return;
      }
      if (!this.levels) {
        const native = renderer.getPixelRatio();
        const ceiling = Math.min(native, matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
        this.levels = [...new Set([ceiling, 1.5, 1.25, 1].filter(ratio => ratio <= ceiling))];
        this.level = 0;
        if (native !== ceiling) renderer.setPixelRatio(ceiling);
      }

      this.samples.push(delta);
      if (time < this.nextWindow || this.samples.length < 6) return;
      this.samples.sort((a, b) => a - b);
      const median = this.samples[Math.floor(this.samples.length / 2)];
      this.samples.length = 0;
      this.nextWindow = time + 900;

      if (median > 38 && this.level < this.levels.length - 1) {
        this.level++;
        this.fastWindows = 0;
        renderer.setPixelRatio(this.levels[this.level]);
      } else if (median < 21 && this.level > 0) {
        if (++this.fastWindows >= 5) {
          this.level--;
          this.fastWindows = 0;
          renderer.setPixelRatio(this.levels[this.level]);
        }
      } else {
        this.fastWindows = 0;
      }
    },
  });
})();
