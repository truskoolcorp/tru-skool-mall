/* A compact, wall-mounted fireplace shared by the two Café Sativa scenes. */
(function () {
  'use strict';

  const THREE = AFRAME.THREE;
  AFRAME.registerComponent('cs-vip-fireplace', {
    schema: { shared: { default: false } },

    init() {
      const hearth = new THREE.Group();
      hearth.name = 'VIP basalt fireplace';
      this.el.setObject3D('mesh', hearth);

      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      const ctx = canvas.getContext('2d');
      const surface = ctx.createImageData(256, 256);
      let seed = 937;
      const random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let y = 0; y < 256; y++) {
        for (let x = 0; x < 256; x++) {
          const i = (y * 256 + x) * 4;
          const grain = 119 + 9 * Math.sin(x * .09 + Math.sin(y * .09) * 1.7)
            + 5 * Math.sin(x * .37 - y * .21) + 35 * (random() - .5);
          surface.data.set([grain, grain, grain, 255], i);
        }
      }
      ctx.putImageData(surface, 0, 0);
      this.stoneTexture = new THREE.CanvasTexture(canvas);
      const stone = new THREE.MeshStandardMaterial({
        color: 0x494442, roughness: .88, bumpMap: this.stoneTexture, bumpScale: .024,
      });
      const edge = new THREE.MeshStandardMaterial({ color: 0x615950, roughness: .83 });
      const iron = new THREE.MeshStandardMaterial({ color: 0x27221f, roughness: .61, metalness: .52 });
      const black = new THREE.MeshStandardMaterial({ color: 0x191310, roughness: .97 });
      const bark = new THREE.MeshStandardMaterial({ color: 0x312017, roughness: 1 });
      const ember = new THREE.MeshStandardMaterial({
        color: 0x3a1810, emissive: 0xd3390d, emissiveIntensity: .37, roughness: 1,
      });
      const box = (w, h, d, x, y, z, material) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
        mesh.position.set(x, y, z);
        hearth.add(mesh);
      };

      box(1.86, .13, .52, 0, .065, .26, stone);
      box(1.88, .024, .54, 0, .137, .27, edge);
      box(1.76, .17, .39, 0, .975, .195, stone);
      box(1.8, .03, .42, 0, 1.075, .21, edge);
      if (!this.data.shared) box(1.62, .77, .05, 0, .535, .032, black);
      if (this.data.shared) {
        const glass = new THREE.MeshPhysicalMaterial({
          color: 0xa9b2b1, transparent: true, opacity: .14,
          roughness: .12, metalness: .45, depthWrite: false,
        });
        box(1.23, .70, .008, 0, .53, .392, glass);
        box(1.23, .70, .008, 0, .53, .008, glass);
        box(1.26, .035, .045, 0, .89, .019, iron);
        box(1.26, .026, .035, 0, .164, .019, iron);
        box(1.86, .13, .15, 0, .065, -.061, stone);
        box(1.88, .024, .17, 0, .137, -.064, edge);
        const venue = document.querySelector('#venue');
        this.venue = venue;
        this.openingMaterials = [];
        this.mountOpening = () => this.openSharedWall(venue.getObject3D('mesh'));
        venue.addEventListener('model-loaded', this.mountOpening);
        this.mountOpening();
      }
      for (const side of [-1, 1]) {
        box(.23, .76, .39, side * .76, .52, .195, stone);
        box(.03, .76, .024, side * .63, .52, .394, iron);
        box(.025, .76, .34, side * .61, .52, .195, black);
      }
      box(1.26, .035, .045, 0, .89, .38, iron);
      box(1.22, .028, .29, 0, .17, .23, black);

      const coalGeometry = new THREE.IcosahedronGeometry(.047, 0);
      const coals = new THREE.InstancedMesh(coalGeometry, ember, 23);
      const transform = new THREE.Object3D();
      for (let i = 0; i < coals.count; i++) {
        transform.position.set((random() - .5) * 1.08, .206 + random() * .028, .11 + random() * .23);
        transform.rotation.set(random() * 3, random() * 3, random() * 3);
        transform.scale.set(.5 + random(), .35 + random() * .6, .4 + random());
        transform.updateMatrix();
        coals.setMatrixAt(i, transform.matrix);
        coals.setColorAt(i, new THREE.Color().setScalar(.35 + random() * .65));
      }
      hearth.add(coals);

      // Tapered logs with split faces and charred grain.
      const char = new THREE.MeshStandardMaterial({ color: 0x1b1411, roughness: 1 });
      const logGeometry = new THREE.CylinderGeometry(.047, .071, 1, 9);
      const logPositions = [[-.22, .25, .25, .58, 1.42, .16], [.2, .245, .29, .55, 1.77, -.23],
        [.04, .29, .22, .66, 1.29, -.34], [-.07, .27, .14, .72, 1.62, .12]];
      for (const [x, y, z, length, tilt, roll] of logPositions) {
        const log = new THREE.Mesh(logGeometry, [char, bark, bark]);
        log.position.set(x, y, z);
        log.scale.y = length;
        log.rotation.set(roll, 0, tilt);
        hearth.add(log);
      }

      this.flames = new THREE.ShaderMaterial({
        uniforms: { seconds: { value: 0 } },
        vertexShader: `
          varying vec2 uvFire;
          void main() {
            uvFire = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float seconds;
          varying vec2 uvFire;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f*f*(3.0-2.0*f);
            return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
              mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
          }
          void main() {
            float y = uvFire.y;
            float drift = noise(vec2(uvFire.x*4.8, y*3.2-seconds*1.6));
            float detail = noise(vec2(uvFire.x*16.0+drift*2.7, y*7.0-seconds*2.75));
            float taper = sin(clamp(uvFire.x, 0.0, 1.0)*3.14159);
            float tongues = .25+.63*drift+.25*detail;
            float shape = tongues*taper-y + .11*sin(uvFire.x*36.0 + drift*5.0);
            float fade = smoothstep(0.0,.085,shape) * smoothstep(.015,.13,y);
            fade *= smoothstep(.88,.97,1.0-abs(uvFire.x-.5)*.24);
            float hot = smoothstep(.07,.46,shape);
            vec3 color = mix(vec3(.82,.105,.018),vec3(1.0,.72,.26),hot);
            color = mix(color, vec3(1.0,.92,.72), hot*(1.0-y)*.66);
            gl_FragColor = vec4(color, fade*.78);
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const flameGeometry = new THREE.PlaneGeometry(1.05, .64);
      for (const [x, z, yaw, scale] of [[-.03, .15, -.17, .95], [.05, .26, .16, .86], [-.07, .33, -.09, .64]]) {
        const flame = new THREE.Mesh(flameGeometry, this.flames);
        flame.position.set(x, .23 + .32 * scale, z);
        flame.rotation.y = yaw;
        flame.scale.setScalar(scale);
        hearth.add(flame);
      }
      this.light = new THREE.PointLight(0xff8240, 1.0, 2.5, 2);
      this.light.position.set(0, .43, .64);
      hearth.add(this.light);
      if (this.data.shared) {
        this.backLight = this.light.clone();
        this.backLight.position.z = -.25;
        hearth.add(this.backLight);
      }
      this.ember = ember;
      this.world = new THREE.Vector3();
      this.eye = new THREE.Vector3();
      this.lastCheck = -Infinity;
    },

    openSharedWall(model) {
      if (!model || this.openingMaterials.length) return;
      model.updateWorldMatrix(true, true);
      // Carve only the visible wall finish. Existing navigation keeps the
      // partition solid, including the glazed opening.
      const opening = new THREE.Box3(
        new THREE.Vector3(24.77, .152, -4.034),
        new THREE.Vector3(25.28, .897, -2.766),
      );
      const bounds = new THREE.Box3();
      model.traverse(object => {
        if (!object.isMesh || !/wall|partition|divider|panel|trim|rail|plinth|baseboard/i.test(object.name)) return;
        if (!bounds.setFromObject(object).intersectsBox(opening)) return;
        const original = object.material;
        const cut = material => {
          const clone = material.clone();
          const compile = material.onBeforeCompile;
          clone.onBeforeCompile = function (shader, renderer) {
            compile.call(this, shader, renderer);
            shader.vertexShader = 'varying vec3 hearthWorld;\n' + shader.vertexShader.replace(
              '#include <project_vertex>',
              '#include <project_vertex>\nhearthWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;',
            );
            shader.fragmentShader = 'varying vec3 hearthWorld;\n' + shader.fragmentShader.replace(
              '#include <clipping_planes_fragment>',
              `#include <clipping_planes_fragment>
               if (all(greaterThan(hearthWorld, vec3(24.77,.152,-4.034))) &&
                   all(lessThan(hearthWorld, vec3(25.28,.897,-2.766)))) discard;`,
            );
          };
          clone.customProgramCacheKey = () => material.customProgramCacheKey() + ':vip-hearth-opening';
          return clone;
        };
        object.material = Array.isArray(original) ? original.map(cut) : cut(original);
        this.openingMaterials.push({ object, original, cutMaterials: [].concat(object.material) });
      });
    },

    tick(time) {
      if (time - this.lastCheck >= 200) {
        this.lastCheck = time;
        const camera = this.el.sceneEl.camera;
        if (!camera) return;
        this.el.object3D.getWorldPosition(this.world);
        camera.getWorldPosition(this.eye);
        this.light.visible = this.world.distanceToSquared(this.eye) < 64;
        if (this.backLight) this.backLight.visible = this.light.visible;
      }
      if (!this.light.visible) return;
      const seconds = time / 1000;
      this.flames.uniforms.seconds.value = seconds;
      const flicker = Math.sin(seconds * 6.1) * .12 + Math.sin(seconds * 11.7) * .065;
      this.light.intensity = .96 + flicker;
      if (this.backLight) this.backLight.intensity = this.light.intensity;
      this.ember.emissiveIntensity = .39 + flicker * .45;
    },

    remove() {
      if (this.venue) {
        this.venue.removeEventListener('model-loaded', this.mountOpening);
        for (const { object, original, cutMaterials } of this.openingMaterials) {
          if (cutMaterials.includes(object.material) || Array.isArray(object.material)
            && object.material.every(material => cutMaterials.includes(material))) object.material = original;
          cutMaterials.forEach(material => material.dispose());
        }
      }
      const hearth = this.el.getObject3D('mesh');
      const resources = new Set([this.stoneTexture]);
      hearth.traverse(object => {
        if (object.geometry) resources.add(object.geometry);
        for (const material of [].concat(object.material || [])) resources.add(material);
      });
      resources.forEach(resource => resource.dispose());
      this.el.removeObject3D('mesh');
    },
  });
})();
