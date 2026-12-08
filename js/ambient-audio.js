/* ═══════════════════════════════════════════════════════════
   TRU SKOOL MALL — Ambient Audio System
   Zone-based background music with smooth crossfading
   Plays configured background tracks when available
   ═══════════════════════════════════════════════════════════ */

const AmbientAudio = {

  // ─── Configuration ───
  masterVolume: 0.09,
  crossfadeDuration: 2000,  // ms
  enabled: true,

  // ─── Zone Audio Profiles ───
  // A zone stays quiet until it has a configured recording.
  zones: {
    'Grand Entrance': {
      mood: 'elegant',
      bpm: 72,
      key: 'Dm',
      description: 'Luxurious ambient pad — platinum energy',
    },
    'Concrete Rose': {
      mood: 'gritty',
      bpm: 90,
      key: 'Am',
      description: 'Dark lo-fi beat with subtle bass — streetwear energy',
    },
    'BiJaDi': {
      mood: 'elegant',
      bpm: 68,
      key: 'C',
      description: 'Warm ambient chords — luxury family lifestyle',
    },
    'Faithfully Faded': {
      mood: 'chill',
      bpm: 85,
      key: 'Fm',
      description: 'Hazy lo-fi with vinyl texture — blunt vibes',
    },
    'H.O.E.': {
      mood: 'regal',
      bpm: 95,
      key: 'Gm',
      description: 'Bold, regal trap-adjacent beat — crown energy',
    },
    'Wanderlust': {
      mood: 'adventure',
      bpm: 110,
      key: 'G',
      description: 'Uplifting world music fusion — exploration vibes',
    },
    'Cafe Sativa': {
      mood: 'cafe',
      bpm: 75,
      key: 'Eb',
      description: 'Warm jazz-lounge with cafe ambience — Sip. Smoke. Vibe.',
    },
    'The Verse Alkemist': {
      mood: 'hiphop',
      bpm: 92,
      key: 'Cm',
      description: 'Boom bap beat with vinyl crackle — real hip hop',
    },
  },

  // ─── Audio Context ───
  _ctx: null,
  _masterGain: null,
  _activeNodes: [],
  _currentZone: null,
  _fadeInterval: null,

  // ─── Initialize ───
  init() {
    // Create audio context on user interaction (browser policy)
    const startAudio = () => {
      if (this._ctx) return;

      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._masterGain = this._ctx.createGain();
      this._masterGain.gain.value = this.masterVolume;
      this._masterGain.connect(this._ctx.destination);

      console.log('[Audio] Ambient audio system initialized');

      // Start with current zone
      const zone = window.MallState?.currentZone || 'Grand Entrance';
      this.transitionTo(zone);

      // Remove listeners after first interaction
      document.removeEventListener('click', startAudio);
      document.removeEventListener('keydown', startAudio);
    };

    document.addEventListener('click', startAudio);
    document.addEventListener('keydown', startAudio);
  },

  // ─── Transition to Zone ───
  transitionTo(zoneName) {
    if (!this._ctx || !this.enabled) return;
    if (zoneName === this._currentZone) return;

    const zoneConfig = this.zones[zoneName];
    if (!zoneConfig) return;

    console.log(`[Audio] Transitioning to: ${zoneName} (${zoneConfig.mood})`);

    // Fade out current
    this.fadeOutCurrent();

    // Create new ambient
    this._currentZone = zoneName;

    if (zoneConfig.type === 'url' && zoneConfig.url) {
      setTimeout(() => {
        if (this.enabled && this._currentZone === zoneName) this.playTrack(zoneConfig.url);
      }, this.crossfadeDuration / 2);
    }
  },

  // ─── Play Audio Track (for MiniMAX-generated music) ───
  async playTrack(url) {
    if (!this._ctx) return;

    try {
      const response = await fetch(url);
      const buffer = await response.arrayBuffer();
      const audioBuffer = await this._ctx.decodeAudioData(buffer);

      const source = this._ctx.createBufferSource();
      const gain = this._ctx.createGain();

      source.buffer = audioBuffer;
      source.loop = true;
      source.connect(gain);

      const now = this._ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(1, now + 2);
      gain.connect(this._masterGain);

      source.start(0);
      this._activeNodes = [{ source, gain }];

    } catch (err) {
      console.warn('[Audio] Track load failed:', err);
    }
  },

  // ─── Fade Out Current ───
  fadeOutCurrent() {
    if (!this._ctx || this._activeNodes.length === 0) return;

    const now = this._ctx.currentTime;
    const fadeDuration = this.crossfadeDuration / 1000;

    const oldNodes = [...this._activeNodes];
    this._activeNodes = [];

    oldNodes.forEach(node => {
      if (node.gain) {
        node.gain.gain.linearRampToValueAtTime(0, now + fadeDuration);
      }
    });

    // Stop oscillators after fade
    setTimeout(() => {
      oldNodes.forEach(node => {
        try {
          if (node.osc) node.osc.stop();
          if (node.lfo) node.lfo.stop();
          if (node.source) node.source.stop();
        } catch (e) { /* already stopped */ }
      });
    }, this.crossfadeDuration + 100);
  },

  // ─── Toggle ───
  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.fadeOutCurrent();
    } else if (this._ctx) {
      const zone = window.MallState?.currentZone || 'Grand Entrance';
      this._currentZone = null; // Force re-trigger
      this.transitionTo(zone);
    }
    return this.enabled;
  },

  // ─── Set Volume ───
  setVolume(vol) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this._masterGain) {
      this._masterGain.gain.value = this.masterVolume;
    }
  },

  // ─── Generate Zone Track via MiniMAX ───
  // Call this from console to generate proper background music:
  // AmbientAudio.generateTrack('Cafe Sativa')
  async generateTrack(zoneName) {
    const zone = this.zones[zoneName];
    if (!zone) { console.error('Unknown zone:', zoneName); return; }

    const apiKey = localStorage.getItem('MINIMAX_API_KEY');
    if (!apiKey) { console.error('Set MINIMAX_API_KEY first'); return; }

    console.log(`[Audio] Generating track for "${zoneName}": ${zone.description}`);

    const prompt = `Create a ${zone.bpm} BPM ambient background track in ${zone.key}. Style: ${zone.description}. This is background music for a luxury virtual mall store — keep it subtle, loopable, and atmospheric. No vocals. 2 minutes.`;

    try {
      const response = await fetch('https://api.minimax.io/v1/music_generation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'music-2.0',
          prompt: prompt,
          lyrics: '[inst]',  // Instrumental only
        }),
      });

      const data = await response.json();

      if (data.data?.audio) {
        // Decode hex to binary
        const audioHex = data.data.audio;
        const audioBytes = new Uint8Array(audioHex.match(/.{1,2}/g).map(b => parseInt(b, 16)));
        const blob = new Blob([audioBytes], { type: 'audio/mp3' });

        // Download
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mall-ambient-${zoneName.toLowerCase().replace(/\s+/g, '-')}.mp3`;
        a.click();
        URL.revokeObjectURL(url);

        console.log(`[Audio] Track generated and downloaded for "${zoneName}". Cost: ~$0.03`);
        console.log(`[Audio] Add to assets/audio/ and update zone config with: type: 'url', url: 'assets/audio/${a.download}'`);
      }
    } catch (err) {
      console.error('[Audio] Generation failed:', err);
    }
  },
};

window.AmbientAudio = AmbientAudio;
