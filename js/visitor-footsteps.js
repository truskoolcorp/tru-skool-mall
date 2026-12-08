(() => {
  const sources = {
    stone: '/environment/steps-stone.ogg',
    gravel: '/environment/steps-gravel.ogg',
  };

  function findSteps(buffer) {
    const data = buffer.getChannelData(0);
    const windowSize = Math.round(buffer.sampleRate * .012);
    const envelope = [];
    let maximum = 0;
    for (let start = 0; start + windowSize < data.length; start += windowSize) {
      let sum = 0;
      for (let i = start; i < start + windowSize; i++) sum += data[i] * data[i];
      const rms = Math.sqrt(sum / windowSize);
      maximum = Math.max(maximum, rms);
      envelope.push(rms);
    }
    const clips = [];
    for (let i = 1; i < envelope.length - 1; i++) {
      const current = envelope[i];
      if (current < maximum * .24 || current < envelope[i - 1] || current < envelope[i + 1]) continue;
      const peak = i * .012;
      const prior = clips[clips.length - 1];
      if (prior && peak - prior.peak < .29) {
        if (current > prior.level) Object.assign(prior, { peak, level: current });
      } else {
        clips.push({ peak, level: current });
      }
    }
    return clips.length ? clips.slice(0, 20).map(({ peak }) => ({
      start: Math.max(0, peak - .065),
      duration: Math.min(.255, buffer.duration - Math.max(0, peak - .065)),
    })) : [{ start: 0, duration: Math.min(.25, buffer.duration) }];
  }

  AFRAME.registerComponent('visitor-footsteps', {
    schema: { plaza: { default: false } },
    init() {
      this.last = new THREE.Vector3();
      this.runningClips = new Set();
      this.samples = {};
      this.distance = 0;
      this.leftFoot = true;
      this.lastClip = {};
      this.unlock = () => {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        this.context ||= new AudioContext();
        this.context.resume().then(() => {
          if (this.context.state !== 'running' || this.loading) return;
          this.loading = true;
          for (const [material, url] of Object.entries(sources)) {
            fetch(url).then(response => {
              if (!response.ok) throw new Error('Footstep recording unavailable');
              return response.arrayBuffer();
            }).then(bytes => this.context.decodeAudioData(bytes))
              .then(buffer => { this.samples[material] = { buffer, clips: findSteps(buffer) }; })
              .catch(() => {});
          }
          document.removeEventListener('keydown', this.unlock);
          document.removeEventListener('pointerdown', this.unlock);
        }).catch(() => {});
      };
      document.addEventListener('keydown', this.unlock);
      document.addEventListener('pointerdown', this.unlock);
    },
    tock(time, delta) {
      const p = this.el.object3D.position;
      const moved = Math.hypot(p.x - this.last.x, p.z - this.last.z);
      this.last.copy(p);
      if (moved > .75 || document.hidden || !this.context || this.context.state !== 'running') {
        this.distance = 0;
        return;
      }
      if (!delta || moved < .002) {
        if (time - (this.lastMovement || 0) > 400) this.distance = 0;
        return;
      }
      this.lastMovement = time;
      this.distance += moved;
      const gravel = this.data.plaza && p.z > 3.65 && window.PlazaCourtyard?.currentTheme() === 'tenerife';
      const stride = gravel ? .74 : .79;
      if (this.distance < stride) return;
      this.distance %= stride;
      const material = gravel ? 'gravel' : 'stone';
      const sample = this.samples[material];
      if (!sample) return;
      const previous = this.lastClip[material];
      const count = sample.clips.length;
      const index = count > 1 && previous !== undefined
        ? (previous + 1 + Math.floor(Math.random() * (count - 1))) % count
        : Math.floor(Math.random() * count);
      this.lastClip[material] = index;
      const clip = sample.clips[index];
      const source = this.context.createBufferSource();
      source.buffer = sample.buffer;
      source.playbackRate.value = .94 + Math.random() * .12;
      const gain = this.context.createGain();
      const now = this.context.currentTime;
      const length = clip.duration / source.playbackRate.value;
      const speaking = window.VoiceNarration?._currentAudio?.paused === false;
      const volume = (gravel ? .070 : .050) * (.88 + Math.random() * .24) * (speaking ? .38 : 1);
      const pan = this.context.createStereoPanner?.();
      if (pan) pan.pan.value = this.leftFoot ? -.12 : .12;
      this.leftFoot = !this.leftFoot;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + .016);
      gain.gain.setValueAtTime(volume, now + Math.max(.017, length - .04));
      gain.gain.linearRampToValueAtTime(0, now + length);
      source.connect(gain);
      if (pan) gain.connect(pan).connect(this.context.destination);
      else gain.connect(this.context.destination);
      this.runningClips.add(source);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        pan?.disconnect();
        this.runningClips.delete(source);
      };
      source.start(now, clip.start, clip.duration);
    },
    remove() {
      document.removeEventListener('keydown', this.unlock);
      document.removeEventListener('pointerdown', this.unlock);
      for (const source of this.runningClips) source.stop();
      this.context?.close().catch(() => {});
    },
  });
})();