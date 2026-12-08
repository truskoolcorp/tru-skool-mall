/* ═══════════════════════════════════════════════════════════
   TRU SKOOL MALL — Avatar Interaction System v2
   Hosts acknowledge nearby visitors and offer conversation
   ═══════════════════════════════════════════════════════════ */

AFRAME.registerComponent('avatar-interact', {
  schema: {
    name: { type: 'string', default: '' },
    color: { type: 'string', default: '#c9a84c' },
    range: { type: 'number', default: 10 },
    guide: { type: 'string', default: 'laviche' },
  },

  init: function() {
    this.camEl = null;
    this.isNear = false;
    this.restYaw = this.el.object3D.rotation.y;
    this.elapsed = 0;
    this._vec1 = new THREE.Vector3();
    this._vec2 = new THREE.Vector3();
    this._frameCount = 0;

    // Create floating name label (above avatar head)
    var label = document.createElement('a-entity');
    label.setAttribute('position', '0 2.06 0');
    label.setAttribute('visible', false);
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = 'bold 100px Georgia, serif';
    context.fillStyle = this.data.color;
    context.fillText(this.data.name, 512, 92, 940);
    context.font = '48px sans-serif';
    context.fillStyle = '#dddddd';
    context.fillText('Tap or click to chat', 512, 195);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const geometry = new THREE.PlaneGeometry(1.42, 0.355);
    const material = new THREE.MeshBasicMaterial({
      map: texture, transparent: true, depthWrite: false, toneMapped: false,
    });
    this.nameplate = new THREE.Mesh(geometry, material);
    label.setObject3D('nameplate', this.nameplate);
    this.el.appendChild(label);
    this.label = label;

    this.el.classList.add('clickable');
    this.onAvatarClick = () => {
      if (typeof window.openAvatarChat === 'function') window.openAvatarChat(this.data.guide);
    };
    this.el.addEventListener('click', this.onAvatarClick);

    console.log('[AvatarInteract] Init: ' + this.data.name);
  },

  remove: function() {
    this.el.removeEventListener('click', this.onAvatarClick);
    this.nameplate.material.map.dispose();
    this.nameplate.material.dispose();
    this.nameplate.geometry.dispose();
    this.label.remove();
  },

  tick: function(time, delta) {
    // Only check every 3rd frame for performance
    this.elapsed += Math.min(delta || 0, 100);
    this._frameCount++;
    if (this._frameCount % 3 !== 0) return;
    const dt = this.elapsed / 1000;
    this.elapsed = 0;

    if (!this.camEl) {
      this.camEl = document.querySelector('[camera]');
      if (!this.camEl) return;
    }

    // Get positions
    this.camEl.object3D.getWorldPosition(this._vec1);
    this.el.object3D.getWorldPosition(this._vec2);

    var dx = this._vec1.x - this._vec2.x;
    var dz = this._vec1.z - this._vec2.z;
    var dist = Math.sqrt(dx * dx + dz * dz);

    const wasNear = this.isNear;
    this.isNear = dist < Math.min(this.data.range, wasNear ? 4.7 : 4.25);
    if (this.isNear !== wasNear) this.label.setAttribute('visible', this.isNear);

    // Guided walking owns Laviche’s heading until the tour comes to a stop.
    if (this.data.guide === 'laviche' && window.MallTours?.walking) return;
    const host = this.el.object3D;
    const lookYaw = this.isNear && dist > .45 ? Math.atan2(dx, dz) : this.restYaw;
    const difference = lookYaw - host.rotation.y;
    const turn = Math.atan2(Math.sin(difference), Math.cos(difference));
    const maxTurn = 1.65 * dt;
    host.rotation.y += THREE.MathUtils.clamp(turn * (1 - Math.exp(-dt * 4)), -maxTurn, maxTurn);

  },
});
