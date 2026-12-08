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
    this._posture = [];
    this._axis = new THREE.Vector3();
    this._parentRotation = new THREE.Quaternion();
    this._poseDelta = new THREE.Quaternion();
    this._scanPosture = () => this.preparePosture();
    this.el.addEventListener('model-loaded', this._scanPosture);
    this.preparePosture();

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
    this.contactShadow = this.createContactShadow();
    this.el.object3D.add(this.contactShadow);

    this.el.classList.add('clickable');
    this.onAvatarClick = () => {
      if (typeof window.openAvatarChat === 'function') window.openAvatarChat(this.data.guide);
    };
    this.el.addEventListener('click', this.onAvatarClick);

    console.log('[AvatarInteract] Init: ' + this.data.name);
  },

  remove: function() {
    this.el.removeEventListener('click', this.onAvatarClick);
    this.el.removeEventListener('model-loaded', this._scanPosture);
    this.nameplate.material.map.dispose();
    this.nameplate.material.dispose();
    this.nameplate.geometry.dispose();
    this.label.remove();
    this.contactShadow.removeFromParent();
    this.contactShadow.geometry.dispose();
    this.contactShadow.material.map.dispose();
    this.contactShadow.material.dispose();
  },

  createContactShadow: function() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const context = canvas.getContext('2d');
    for (const x of [32, 63]) {
      context.save();
      context.translate(x, 52);
      context.scale(.74, 1.15);
      const gradient = context.createRadialGradient(0, 0, 1, 0, 0, 28);
      gradient.addColorStop(0, 'rgba(0,0,0,.51)');
      gradient.addColorStop(.42, 'rgba(0,0,0,.29)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      context.fillStyle = gradient;
      context.fillRect(-28, -28, 56, 56);
      context.restore();
    }
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(.90, .66),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false,
        opacity: .7, polygonOffset: true, polygonOffsetFactor: -1,
      }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = .008;
    shadow.raycast = () => {};
    return shadow;
  },

  preparePosture: function() {
    this._posture.length = 0;
    const model = this.el.getObject3D('mesh');
    window.relaxHostHands?.(model);
    model?.traverse(bone => {
      if (!bone.isBone) return;
      const name = bone.name.toLowerCase();
      const poses = [
        ['leftforearm', [-1, 0, 0], .29, .065],
        ['lefthand', [0, 1, 0], -.12, .035],
        ['rightforearm', [-1, 0, 0], .16, .052],
        ['righthand', [0, 1, 0], .09, .03],
        ['spine1', [0, 0, 1], .056, .025],
        ['head', [0, 0, 1], -.045, .023],
      ];
      const pose = poses.find(([suffix]) => name.endsWith(suffix));
      if (!pose) return;
      const [, axis, amount, sway] = pose;
      this._posture.push({
        bone, axis: new THREE.Vector3(...axis), amount, sway,
        base: bone.quaternion.clone(), applied: new THREE.Quaternion(),
      });
    });
  },

  relaxPosture: function(time) {
    if (this.data.guide === 'laviche' && window.MallTours?.walking) return;
    this.el.object3D.getWorldQuaternion(this._hostRotation || (this._hostRotation = new THREE.Quaternion()));
    for (const pose of this._posture) {
      const { bone, axis, amount, sway, base, applied } = pose;
      if (Math.abs(bone.quaternion.dot(applied)) < .9999998) base.copy(bone.quaternion);
      bone.parent.getWorldQuaternion(this._parentRotation).invert();
      this._axis.copy(axis).applyQuaternion(this._hostRotation).applyQuaternion(this._parentRotation);
      this._poseDelta.setFromAxisAngle(this._axis, amount + sway * (Math.sin(time / 1140) + .4 * Math.sin(time / 2310 + amount * 7)));
      bone.quaternion.copy(base).premultiply(this._poseDelta);
      applied.copy(bone.quaternion);
    }
  },

  tick: function(time, delta) {
    this.relaxPosture(time);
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
