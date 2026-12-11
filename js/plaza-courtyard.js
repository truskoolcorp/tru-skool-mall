/* ═══════════════════════════════════════════════════════════
   TRU SKOOL MALL — Courtyard Plaza (Tenerife / Dallas)

   Adds a walkable 30×15m plaza directly in front of the Grand
   Entrance so the mall doesn't end abruptly in void. The plaza
   is a themed outdoor space the player can look at and walk
   around in, but not beyond — an invisible wall at the plaza
   perimeter keeps them contained.

   Two themes are selectable via a nav button and persist in
   localStorage ('mall_plaza_theme' → 'tenerife' | 'dallas'):

     Tenerife (default) — pale sandstone paving, palm trees,
       fountain, ocean/volcanic-mountain horizon skybox, ambient
       audio of surf and wind.

     Dallas — warm brick and concrete paving, oak trees, a
       stone water feature, Dallas-skyline silhouette skybox,
       ambient audio of distant city buzz.

   Mall interior lighting is not touched. The theme only affects
   what you see and hear outside the Grand Entrance.

   Coordinate system:
   - Grand Entrance arch is at z=+3 (world).
   - Plaza extends from the arch outward toward +z, occupying
     roughly z=[+3 .. +18] with width 30m (x=[-15 .. +15]).
   - Player's initial position is z=+14 (set by camera rig), so
     they start in the plaza looking at the mall entrance.

   Dependencies: mall-collision.js (for solid-wall component on
   the plaza perimeter).
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const PLAZA = {
    // Plaza footprint (front of the arch, facing out)
    centerX: 0,
    centerZ: 11,      // arch at z=+3, plaza extends +3..+18 (depth 15, center at +10.5)
    width: 30,
    depth: 15,
    floorY: 0,
    wallY: 0,
    wallH: 4,         // invisible wall height (covers head bob)
  };

  // ═══ Theme definitions ═══
  const THEMES = {
    tenerife: {
      skyTop:     '#6fb4d6',
      skyMid:     '#b3d7e8',
      skyBottom:  '#e8d8b0',
      skyImage:   null,                      // gradient only for now
      fog:        { color: '#c6dbe6', density: 0.006 },
      pavingColor: '#d8c89c',                // pale sandstone
      pavingRoughness: 0.8,
      tree: 'palm',
      treeCount: 6,
      waterColor: '#4a8fb4',
      distantScenery: 'ocean-mountain',      // horizon silhouette
      ambient: {
        // Lightweight synthesized audio using WebAudio API (no external files)
        type: 'surf',
      },
      label: 'Tenerife',
      toggleIcon: '🌴',
    },

    dallas: {
      skyTop:     '#8aa0c4',
      skyMid:     '#b5bcc8',
      skyBottom:  '#d8c8ac',
      skyImage:   null,
      fog:        { color: '#bab2a2', density: 0.005 },
      pavingColor: '#a87050',                // warm brick/concrete
      pavingRoughness: 0.85,
      tree: 'oak',
      treeCount: 5,
      waterColor: '#5e6b7a',
      distantScenery: 'skyline',
      ambient: {
        type: 'cityhum',
      },
      label: 'Dallas',
      toggleIcon: '🏙',
    },
  };

  // ═══ Helpers ═══
  function el(tag, attrs) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        if (attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
      }
    }
    return e;
  }

  function makeSkybox(theme) {
    const sky = el('a-entity', { id: 'plaza-sky' });
    const canvas = document.createElement('canvas');
    canvas.width = 8;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    const gradient = context.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, theme.skyTop);
    gradient.addColorStop(.4, theme.skyMid);
    gradient.addColorStop(.53, theme.skyBottom);
    gradient.addColorStop(1, theme.skyBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 8, 256);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(460, 40, 24),
      new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false }));
    mesh.renderOrder = -10;
    sky.setObject3D('mesh', mesh);
    return sky;
  }

  AFRAME.registerComponent('plaza-water-surface', {
    schema: { ocean: { default: false }, jets: { default: false }, color: { default: '#4a8fb4' } },
    init() {
      const ocean = this.data.ocean;
      const geometry = new THREE.CircleGeometry(ocean ? 330 : 1.868, ocean ? 64 : 48);
      geometry.rotateX(-Math.PI / 2);
      this.material = new THREE.ShaderMaterial({
        uniforms: {
          clock: { value: 0 },
          deep: { value: new THREE.Color(this.data.color) },
          shore: { value: PLAZA.centerZ + PLAZA.depth / 2 },
          ocean: { value: ocean ? 1 : 0 },
          jets: { value: this.data.jets ? 1 : 0 },
          basinCenter: { value: new THREE.Vector2(PLAZA.centerX, PLAZA.centerZ) },
        },
        vertexShader: `
          varying vec3 surface;
          void main() {
            vec4 world = modelMatrix * vec4(position, 1.0);
            surface = world.xyz;
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `,
        fragmentShader: `
          uniform float clock;
          uniform float shore;
          uniform float ocean;
          uniform float jets;
          uniform vec2 basinCenter;
          uniform vec3 deep;
          varying vec3 surface;
          void main() {
            vec2 p = surface.xz;
            vec3 view = normalize(cameraPosition - surface);
            float scale = mix(5.2, .92, ocean);
            float a = dot(p, vec2(.80,.60)) * scale + clock * 1.25;
            float b = dot(p, vec2(-.42,.91)) * scale * 1.63 - clock * .98;
            float c = dot(p, vec2(.22,.97)) * scale * 2.92 + clock * 1.11;
            vec3 normal = normalize(vec3(.085*cos(a)-.039*cos(b), 1.0,
                                      .062*cos(a)+.056*cos(b)+.03*cos(c)));
            float fresnel = pow(1.0-max(0.0,dot(normal,view)), 4.0);
            vec3 daylight = vec3(.40,.58,.67);
            vec3 color = mix(deep * (.83 + .12*sin(a)+.06*sin(b)), daylight, .16 + .57*fresnel);
            vec3 sun = normalize(vec3(-.38,.73,.47));
            float glint = pow(max(0.0,dot(normal,normalize(view+sun))), 48.0);
            color += vec3(.72,.65,.49) * glint * .46;
            float band = p.y-shore;
            // Ocean depth increases seaward. Increasing phase over time sends crests inland.
            float crest = sin(band * 5.2 + clock * 1.24 + .54 * sin(p.x * .58) + .23 * sin(p.x * 2.1));
            float breakup = .50 + .28 * sin(p.x * 3.2 + band * 2.9) * cos(p.x * 6.7 - band * 4.1 + clock * .4);
            float nearShore = smoothstep(-.4,.15,band) * (1.-smoothstep(.2,3.8,band));
            float foam = smoothstep(.70, .97, crest) * breakup + smoothstep(.92, .99, crest) * .28;
            color = mix(color, vec3(.70,.77,.75), ocean * nearShore * foam * .52);
            if (ocean < .5) {
              vec2 local = p - basinCenter;
              float edge = smoothstep(1.43, 1.86, length(local));
              vec3 reflected = reflect(-view, normal);
              float skyHeight = clamp(reflected.y, 0.0, 1.0);
              vec3 sky = mix(vec3(.48,.53,.52), vec3(.23,.39,.50), sqrt(skyHeight));
              vec2 bottom = local + view.xz * (.06 / max(.30, view.y)) + normal.xz * .19;
              float latticeA = sin(dot(bottom, vec2(15.7,8.4)) + .61 * sin(b) + clock * .66);
              float latticeB = sin(dot(bottom, vec2(-7.8,17.4)) + .68 * sin(c) - clock * .51);
              float caustic = pow(clamp(1.0 - abs(latticeA + latticeB) * .63, 0.0, 1.0), 6.0);
              vec3 bed = mix(vec3(.17,.24,.21), deep * .65, .42);
              bed *= 1.0 - .41 * edge;
              bed += vec3(.18,.22,.17) * caustic * (1.0 - edge * .66) * .32;
              float reflection = .025 + .82 * pow(1.0 - clamp(dot(view,normal), 0.0, 1.0), 4.5);
              color = mix(bed, sky, reflection);
              color += vec3(.90,.82,.66) * glint * .23;
            }
            if (jets > .5) {
              float ripple = 0.0;
              for (int i = 0; i < 6; i++) {
                float heading = float(i) * 1.04719755;
                vec2 impact = basinCenter + vec2(cos(heading), sin(heading)) * 1.03;
                float distanceToImpact = length(p - impact);
                float rings = sin(distanceToImpact * 51.0 - clock * 12.0);
                float falloff = (1.0 - smoothstep(.10,.51,distanceToImpact)) * smoothstep(.01,.08,distanceToImpact);
                ripple += rings * falloff;
              }
              color *= 1.0 + ripple * .075;
              color += vec3(.32,.43,.45) * max(0.0,ripple) * .035;
            }
            gl_FragColor = vec4(color,1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      });
      this.el.setObject3D('water', new THREE.Mesh(geometry, this.material));
    },
    tick(time) {
      this.material.uniforms.clock.value = time / 1000;
    },
    remove() {
      this.el.getObject3D('water').geometry.dispose();
      this.el.removeObject3D('water');
      this.material.dispose();
    },
  });

  // Distant scenery silhouette — a thin ring of low-opacity horizon
  // shapes rendered at a fixed radius.
  function makeDistantScenery(theme) {
    const g = document.createElement('a-entity');
    g.id = 'plaza-scenery';

    const R = 200;  // distance from origin
    const yBase = 0;

    if (theme.distantScenery === 'ocean-mountain') {
      // Volcanic mountain silhouette on the Tenerife horizon (south/east)
      for (let i = 0; i < 12; i++) {
        const angle = -Math.PI / 2 + (i - 5.5) * 0.06;
        const x = Math.cos(angle) * R;
        const z = Math.sin(angle) * R;
        const height = 20 + Math.sin(i * 1.3) * 12 + (i === 6 ? 18 : 0); // Teide peak in middle
        const m = document.createElement('a-triangle');
        m.setAttribute('vertex-a', `0 ${height} 0`);
        m.setAttribute('vertex-b', `-18 0 0`);
        m.setAttribute('vertex-c', `18 0 0`);
        m.setAttribute('position', `${x} ${yBase} ${z}`);
        m.setAttribute('rotation', `0 ${-angle * 180 / Math.PI + 90} 0`);
        m.setAttribute('material', 'shader: flat; color: #7a8d9c; opacity: 0.85; transparent: true; fog: false; side: double');
        g.appendChild(m);
      }
      const ocean = el('a-entity', {
        position: '0 -0.36 0',
        'plaza-water-surface': 'ocean: true; color: #29657b',
      });
      g.appendChild(ocean);
    } else if (theme.distantScenery === 'skyline') {
      const skyline = new THREE.Group();
      skyline.name = 'Dallas courtyard skyline';
      g.setObject3D('skyline', skyline);
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#81909a';
      ctx.fillRect(0, 0, 64, 128);
      for (let row = 0; row < 20; row++) {
        for (let col = 0; col < 8; col++) {
          const variation = .5 + .5 * Math.sin(row * 12.31 + col * 4.77);
          ctx.fillStyle = `hsl(213 13% ${35 + variation * 21}%)`;
          ctx.fillRect(col * 8 + 1, row * 6 + 4, 6, 4);
        }
      }
      const facade = new THREE.CanvasTexture(canvas);
      facade.colorSpace = THREE.SRGBColorSpace;
      const towerGeometry = new THREE.BoxGeometry(1, 1, 1);
      const buildings = new THREE.InstancedMesh(towerGeometry,
        new THREE.MeshBasicMaterial({ map: facade }), 26);
      buildings.name = 'Layered Dallas buildings';
      const pose = new THREE.Object3D();
      const tint = new THREE.Color();
      for (let i = 0; i < buildings.count; i++) {
        const far = i >= 13;
        const column = i % 13;
        const width = 8 + (i * 13 % 9);
        const height = far ? 25 + (i * 23 % 31) : 9 + (i * 17 % 20);
        pose.position.set((column - 6) * (far ? 20 : 15) + Math.sin(i * 2.71) * 4,
          height / 2 - 1, (far ? 157 : 103) + Math.sin(i * 1.77) * 12);
        pose.scale.set(width, height, 8 + (i * 7 % 13));
        pose.rotation.y = Math.sin(i * 1.1) * .18;
        pose.updateMatrix();
        buildings.setMatrixAt(i, pose.matrix);
        tint.set(far ? '#c1cbd2' : '#9da9b1').multiplyScalar(.9 + (i % 5) * .045);
        buildings.setColorAt(i, tint);
      }
      skyline.add(buildings);

      // Ground plane under the skyline
      const ground = document.createElement('a-circle');
      ground.setAttribute('radius', R - 1);
      ground.setAttribute('rotation', '-90 0 0');
      ground.setAttribute('position', '0 -0.5 0');
      ground.setAttribute('material', 'shader: flat; color: #5a4438; opacity: 0.6; transparent: true; fog: false');
      g.appendChild(ground);
    }

    return g;
  }

  AFRAME.registerComponent('plaza-palm-breeze', {
    schema: { type: 'number' },
    tick(time) {
      const crown = this.el.getObject3D('mesh')?.getObjectByName('Palm crown');
      if (!crown) return;
      const phase = this.data;
      if (reducedPalmMotion.matches) {
        crown.userData.wind.value = 0;
        crown.rotation.set(0, 0, 0);
        return;
      }
      crown.userData.wind.value = time / 1000;
      crown.rotation.z = .014 * Math.sin(time / 1720 + phase) + .007 * Math.sin(time / 645 + phase);
      crown.rotation.x = .012 * Math.sin(time / 1560 + phase + 1.4);
    },
  });

  const reducedPalmMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function bendFronds(material, wind) {
    material.onBeforeCompile = shader => {
      shader.uniforms.palmWindTime = wind;
      shader.vertexShader = 'uniform float palmWindTime;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        float reach = length(position.xz);
        float flex = smoothstep(.18, 2.85, reach);
        float phase = position.x * 1.37 + position.z * .91;
        float gust = sin(palmWindTime * 1.9 - reach * 2.1 + phase);
        float flutter = sin(palmWindTime * 4.1 + phase * 2.2);
        transformed.y += flex * (.080 * gust + .026 * flutter);
        transformed.x += flex * .042 * gust;
        transformed.z -= flex * .020 * gust;
      `);
    };
    return material;
  }

  let bark;
  function makePalm(x, z) {
    const tree = el('a-entity', { position: `${x} 0 ${z}`, 'plaza-palm-breeze': x });
    const group = new THREE.Group();
    tree.setObject3D('mesh', group);
    if (!bark) {
      bark = new THREE.TextureLoader().load('/environment/palm-bark.jpg');
      bark.colorSpace = THREE.SRGBColorSpace;
      bark.wrapT = THREE.RepeatWrapping;
      bark.repeat.y = 3;
      bark.anisotropy = 4;
    }
    const height = 5.65 + .52 * Math.cos(x * 1.7);
    const lean = .58 * Math.sin(x * 1.72);
    const trunkGeometry = new THREE.CylinderGeometry(.13, .25, height, 12, 19);
    const trunkVertices = trunkGeometry.attributes.position;
    for (let i = 0; i < trunkVertices.count; i++) {
      const t = (trunkVertices.getY(i) + height / 2) / height;
      trunkVertices.setX(i, trunkVertices.getX(i) + lean * t * t);
      trunkVertices.setZ(i, trunkVertices.getZ(i) + .24 * t * t);
    }
    trunkGeometry.computeVertexNormals();
    const trunk = new THREE.Mesh(trunkGeometry, new THREE.MeshStandardMaterial({
      color: '#b7a08a', map: bark, roughness: .92,
    }));
    trunk.position.y = height / 2;
    group.add(trunk);

    const foliage = [];
    const colors = [];
    const shade = new THREE.Color();
    const stalks = [];
    const crown = new THREE.Vector3(lean, height, .24);
    for (let i = 0; i < 16; i++) {
      const angle = i * 2.39996 + x;
      const front = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
      const side = new THREE.Vector3(-front.z, 0, front.x);
      const length = 2.25 + .65 * Math.sin(i * 3.17 + z);
      const rise = .58 + .5 * Math.cos(i * 1.6);
      const curve = t => crown.clone().addScaledVector(front, length * t)
        .add(new THREE.Vector3(0, rise * Math.sin(t * Math.PI) - t * t * (.37 + (i % 4) * .19), 0));
      for (let j = 0; j < 19; j++) stalks.push(...curve(j / 19).toArray(), ...curve((j + 1) / 19).toArray());
      for (let j = 2; j < 19; j++) {
        const t = j / 20;
        const base = curve(t);
        const width = .53 * Math.sin(Math.PI * t) + .05;
        for (const sign of [-1, 1]) {
          const tip = base.clone().addScaledVector(side, width * sign).addScaledVector(front, .28);
          tip.y -= .21 + .12 * t;
          const ridge = base.clone().lerp(tip, .54);
          ridge.y += .035;
          const edge = base.clone().addScaledVector(front, .105);
          foliage.push(...base.toArray(), ...edge.toArray(), ...ridge.toArray(),
            ...edge.toArray(), ...tip.toArray(), ...ridge.toArray());
          shade.setHSL(.23 + .035 * Math.sin(i), .39 + .12 * (j % 2), .21 + .095 * t + .025 * sign);
          for (let k = 0; k < 6; k++) colors.push(shade.r, shade.g, shade.b);
        }
      }
    }
    const leafGeometry = new THREE.BufferGeometry();
    leafGeometry.setAttribute('position', new THREE.Float32BufferAttribute(foliage, 3));
    leafGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    leafGeometry.computeVertexNormals();
    const crownGroup = new THREE.Group();
    crownGroup.position.copy(crown);
    crownGroup.name = 'Palm crown';
    const wind = { value: 0 };
    crownGroup.userData.wind = wind;
    group.add(crownGroup);
    leafGeometry.translate(-crown.x, -crown.y, -crown.z);
    crownGroup.add(new THREE.Mesh(leafGeometry, bendFronds(new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: .73, side: THREE.DoubleSide,
    }), wind)));
    const ribs = new THREE.BufferGeometry();
    ribs.setAttribute('position', new THREE.Float32BufferAttribute(stalks, 3));
    ribs.translate(-crown.x, -crown.y, -crown.z);
    crownGroup.add(new THREE.LineSegments(ribs, bendFronds(new THREE.LineBasicMaterial({ color: '#5d6940' }), wind)));
    return tree;
  }

  const oakLeaf = new THREE.BufferGeometry();
  const outline = [[0,0],[-.20,.12],[-.32,.30],[-.34,.50],[-.24,.72],[-.11,.90],
    [0,1],[.12,.87],[.26,.70],[.33,.48],[.30,.27],[.18,.11]];
  const blade = [0,.086,.51];
  const bladeFaces = [];
  outline.forEach(([x, z], i) => {
    blade.push(x, .033 * Math.sin(z * Math.PI), z);
    bladeFaces.push(0, i + 1, (i + 1) % outline.length + 1);
  });
  oakLeaf.setAttribute('position', new THREE.Float32BufferAttribute(blade, 3));
  oakLeaf.setIndex(bladeFaces);
  oakLeaf.computeVertexNormals();
  const oakFoliage = new THREE.MeshStandardMaterial({ roughness: .82, side: THREE.DoubleSide });
  let oakBark;

  const courtyardShadowPlane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  let courtyardShadowMaterial;

  function addCourtyardShadow(group, x, z, width, depth, opacity) {
    if (!courtyardShadowMaterial) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 64;
      const ctx = canvas.getContext('2d');
      const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      gradient.addColorStop(0, 'rgba(0,0,0,1)');
      gradient.addColorStop(.38, 'rgba(0,0,0,.62)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
      courtyardShadowMaterial = new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false,
      });
    }
    const material = courtyardShadowMaterial.clone();
    material.opacity = opacity;
    const shadow = new THREE.Mesh(courtyardShadowPlane, material);
    shadow.name = 'Courtyard contact shade';
    shadow.position.set(x, .018, z);
    shadow.scale.set(width, 1, depth);
    shadow.raycast = () => {};
    group.add(shadow);
  }

  function makeOak(x, z) {
    const tree = el('a-entity', { position: `${x} 0 ${z}` });
    const group = new THREE.Group();
    group.name = 'Dallas live oak';
    tree.setObject3D('mesh', group);
    if (!oakBark) {
      const relief = new THREE.TextureLoader().load('/environment/palm-bark.jpg');
      oakBark = new THREE.MeshStandardMaterial({ color: '#655044', roughness: .92, bumpMap: relief, bumpScale: .055 });
    }
    const leavesPerCluster = 96;
    const branchCount = 8;
    const leaves = new THREE.InstancedMesh(oakLeaf, oakFoliage, leavesPerCluster * branchCount * 2);
    leaves.name = 'Oak leaf canopy';
    const pose = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);
    const color = new THREE.Color();
    const variation = n => .5 + .5 * Math.sin(n * 78.233 + x * 2.71 + z * 1.17);
    let leafIndex = 0;

    function limb(from, to, base, tip) {
      const direction = to.clone().sub(from);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(tip, base, direction.length(), 8), oakBark);
      mesh.position.copy(from).lerp(to, .5);
      mesh.quaternion.setFromUnitVectors(up, direction.normalize());
      group.add(mesh);
    }

    function cluster(center, radius, seed) {
      for (let i = 0; i < leavesPerCluster; i++) {
        const sample = seed * leavesPerCluster + i;
        const height = 2 * variation(sample + .8) - 1;
        const angle = i * 2.399963;
        const spread = radius * Math.cbrt(variation(sample + 2.1));
        const ring = spread * Math.sqrt(1 - height * height);
        pose.position.set(center.x + ring * Math.cos(angle), center.y + height * spread * .71,
          center.z + ring * Math.sin(angle));
        pose.rotation.set(variation(sample + .13) * 2.2 - 1.1, angle, variation(sample + 7.3) - .5);
        pose.scale.setScalar(.20 + variation(sample + 3.2) * .20);
        pose.updateMatrix();
        leaves.setMatrixAt(leafIndex, pose.matrix);
        color.setHSL(.21 + variation(sample + 1.1) * .07, .27 + variation(sample + 4.1) * .20,
          .16 + variation(sample + 9.7) * .17);
        leaves.setColorAt(leafIndex++, color);
      }
    }

    const fork = new THREE.Vector3(.13 * Math.sin(x), 2.55, .08);
    limb(new THREE.Vector3(), fork, .29, .17);
    for (let i = 0; i < branchCount; i++) {
      const angle = i * 2.399963 + x;
      const arm = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
      const elbow = fork.clone().addScaledVector(arm, .62 + .35 * variation(i));
      elbow.y += .61 + .65 * variation(i + 1);
      const end = elbow.clone().addScaledVector(arm, .59 + .73 * variation(i + 2));
      end.y += .48 + .85 * variation(i + 3);
      limb(fork, elbow, .12, .073);
      limb(elbow, end, .074, .027);
      const twig = elbow.clone().lerp(end, .70).add(new THREE.Vector3(-arm.z * .43, .52, arm.x * .43));
      limb(elbow, twig, .048, .014);
      cluster(end, .86 + .21 * variation(i + 4), i * 2);
      cluster(twig, .65 + .24 * variation(i + 5), i * 2 + 1);
    }
    group.add(leaves);
    addCourtyardShadow(group, -.52, .47, 5.2, 4.1, .27);
    addCourtyardShadow(group, 0, 0, 1.24, 1.1, .45);
    return tree;
  }

  AFRAME.registerComponent('plaza-fountain-spray', {
    init() {
      const count = 108;
      this.points = new Float32Array(count * 3);
      this.geometry = new THREE.BufferGeometry();
      this.geometry.setAttribute('position', new THREE.BufferAttribute(this.points, 3));
      const dot = document.createElement('canvas');
      dot.width = dot.height = 32;
      const context = dot.getContext('2d');
      const gradient = context.createRadialGradient(14, 14, 1, 16, 16, 15);
      gradient.addColorStop(0, 'rgba(255,255,255,.92)');
      gradient.addColorStop(.52, 'rgba(220,240,246,.48)');
      gradient.addColorStop(1, 'rgba(220,240,246,0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, 32, 32);
      this.material = new THREE.PointsMaterial({
        map: new THREE.CanvasTexture(dot), color: '#e5f6f7', size: .038,
        transparent: true, opacity: .78, depthWrite: false,
      });
      const shower = new THREE.Points(this.geometry, this.material);
      shower.frustumCulled = false;
      this.el.setObject3D('spray', shower);
    },
    tick(time) {
      const seconds = time / 1000;
      for (let i = 0; i < this.points.length / 3; i++) {
        const angle = (i % 6) * Math.PI / 3 + Math.sin(i * 5.6) * .042;
        const age = (seconds * (.94 + (i % 4) * .018) + i * .618034) % 1;
        const spread = .08 + age * (.86 + (i % 5) * .044);
        this.points[i * 3] = Math.cos(angle) * spread;
        this.points[i * 3 + 1] = .89 + 1.76 * age - 2.18 * age * age;
        this.points[i * 3 + 2] = Math.sin(angle) * spread;
      }
      this.geometry.attributes.position.needsUpdate = true;
    },
    remove() {
      this.el.removeObject3D('spray');
      this.geometry.dispose();
      this.material.map.dispose();
      this.material.dispose();
    },
  });

  let basinRelief;
  function makeFountain(theme) {
    const f = document.createElement('a-entity');
    f.setAttribute('position', `${PLAZA.centerX} 0 ${PLAZA.centerZ}`);

    const group = new THREE.Group();
    f.setObject3D('fountain-body', group);
    addCourtyardShadow(group, -.23, .19, 5.35, 5.05, .46);
    if (!basinRelief) {
      basinRelief = new THREE.TextureLoader().load('/environment/wall-normal.jpg');
      basinRelief.wrapS = basinRelief.wrapT = THREE.RepeatWrapping;
      basinRelief.repeat.set(8, 1);
    }
    const stone = new THREE.MeshStandardMaterial({
      color: theme.tree === 'palm' ? '#bcb09d' : '#686560',
      normalMap: basinRelief, normalScale: new THREE.Vector2(.29, .29), roughness: .82,
    });
    const section = [
      [0,.045],[1.94,.045],[2.12,.065],[2.18,.10],[2.18,.16],
      [2.10,.19],[2.03,.22],[2.03,.42],[2.12,.46],[2.14,.51],
      [2.10,.55],[1.91,.55],[1.87,.49],[1.87,.36],[1.82,.31],[0,.31],
    ].map(profile => new THREE.Vector2(...profile));
    group.add(new THREE.Mesh(new THREE.LatheGeometry(section, 56), stone));
    // Three overlapping strips approximate the round basin for the rig collider.
    for (const [z, width, depth] of [[0, 4.2, 1.65], [-1.40, 3.08, 1.15], [1.40, 3.08, 1.15]]) {
      f.appendChild(el('a-box', {
        position: { x: 0, y: .28, z }, width, height: .56, depth,
        visible: false, 'solid-wall': '',
      }));
    }

    f.appendChild(el('a-entity', {
      position: '0 .465 0',
      'plaza-water-surface': 'color: ' + theme.waterColor + '; jets: true',
    }));

    {
      const bronze = new THREE.MeshStandardMaterial({ color: '#6e4d32', metalness: .53, roughness: .41 });
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(.13,.25,.31,24), stone);
      pedestal.position.y = .61;
      group.add(pedestal);
      const nozzle = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0,.72), new THREE.Vector2(.15,.72), new THREE.Vector2(.16,.76),
        new THREE.Vector2(.09,.86), new THREE.Vector2(.061,.9), new THREE.Vector2(0,.9),
      ],24), bronze);
      group.add(nozzle);
      const streamMaterial = new THREE.MeshStandardMaterial({
        color: '#b7d9de', roughness: .16, transparent: true, opacity: .43, depthWrite: false,
      });
      for (let i = 0; i < 6; i++) {
        const heading = i * Math.PI / 3;
        const path = new THREE.CatmullRomCurve3(Array.from({ length: 10 }, (_, step) => {
          const t = step / 9;
          const radius = .08 + .95 * t;
          return new THREE.Vector3(Math.cos(heading) * radius,
            .89 + 1.76 * t - 2.185 * t * t, Math.sin(heading) * radius);
        }));
        const stream = new THREE.Mesh(new THREE.TubeGeometry(path, 18, .012, 5, false), streamMaterial);
        stream.name = 'Fountain water jet';
        group.add(stream);
      }
      const spray = el('a-entity', { 'plaza-fountain-spray': '' });
      f.appendChild(spray);
    }

    return f;
  }

  function makeTenerifeGround() {
    const ground = el('a-entity');
    const group = new THREE.Group();
    ground.setObject3D('sand-and-basalt', group);
    const geometry = new THREE.PlaneGeometry(PLAZA.width, PLAZA.depth, 48, 22);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(PLAZA.centerX, 0, PLAZA.centerZ);
    const positions = geometry.attributes.position;
    const uvs = geometry.attributes.uv;
    const colors = [];
    const grain = new THREE.Color();
    const dry = new THREE.Color('#fff1d2');
    const wet = new THREE.Color('#baa68d');
    const front = PLAZA.centerZ + PLAZA.depth / 2;

    function groundHeight(x, z) {
      const edge = THREE.MathUtils.smoothstep(Math.abs(x), 5, 12);
      const nearWater = THREE.MathUtils.smoothstep(z, front - 4.5, front);
      const shape = Math.sin(x * .81 + z * .51) * Math.cos(z * .87 - x * .26);
      return .014 + edge * (.025 + .055 * shape) - .025 * nearWater;
    }

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), z = positions.getZ(i);
      positions.setY(i, groundHeight(x,z));
      uvs.setXY(i, x / 2.15, z / 2.15);
      const moisture = THREE.MathUtils.smoothstep(z + Math.sin(x * .36) * .40, front - 2.3, front + .3);
      grain.copy(dry).lerp(wet, moisture);
      colors.push(grain.r, grain.g, grain.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const sand = new THREE.Mesh(geometry, window.MallCoastalMaterials.sandMaterial({ vertexColors: true }));
    sand.name = 'Grand Entrance beach sand';
    group.add(sand);

    // Keep a paved approach from the arch to the fountain, with sand beyond the edge.
    const textureLoader = new THREE.TextureLoader();
    const stoneColor = textureLoader.load('/assets/showrooms/materials/plaster-diff.jpg');
    stoneColor.colorSpace = THREE.SRGBColorSpace;
    const stoneNormal = textureLoader.load('/assets/showrooms/materials/plaster-nor_gl.jpg');
    const stoneRoughness = textureLoader.load('/assets/showrooms/materials/plaster-rough.jpg');
    const paving = new THREE.InstancedMesh(new THREE.BoxGeometry(.676, .042, .707),
      new THREE.MeshStandardMaterial({
        map: stoneColor, normalMap: stoneNormal, roughnessMap: stoneRoughness,
        roughness: .93, normalScale: new THREE.Vector2(.29, .29),
      }), 8 * 7);
    paving.name = 'Grand Entrance stone approach';
    const paver = new THREE.Object3D();
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 8; col++) {
        const index = row * 8 + col;
        const tone = Math.sin(index * 9.17) * .022;
        paver.position.set((col - 3.5) * .692, .039, 3.73 + row * .725);
        paver.rotation.y = index % 2 * Math.PI;
        paver.updateMatrix();
        paving.setMatrixAt(index, paver.matrix);
        grain.setHSL(.095 + tone * .3, .11, .77 + tone);
        paving.setColorAt(index, grain);
      }
    }
    group.add(paving);

    const basalt = new THREE.InstancedMesh(window.MallCoastalMaterials.basaltGeometry(),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .93 }), 30);
    basalt.name = 'Grand Entrance volcanic rock';
    const positionsByCluster = [[-10.1, 9.0], [9.5, 8.6], [-11.4, 14.2], [11.4, 14]];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < basalt.count; i++) {
      const [cx, cz] = positionsByCluster[i % positionsByCluster.length];
      const spread = .35 + (i % 7) * .19;
      const x = cx + Math.sin(i * 2.4) * spread * 1.6;
      const z = cz + Math.cos(i * 1.94) * spread;
      const scale = i < 5 ? .47 : .075 + .24 * (.5 + .5 * Math.cos(i * 5.2));
      dummy.position.set(x, groundHeight(x,z) + scale * .24, z);
      dummy.rotation.set(i * .15, i * 1.13, i * .24);
      dummy.scale.set(scale * 1.62, scale * .7, scale);
      dummy.updateMatrix();
      basalt.setMatrixAt(i, dummy.matrix);
      grain.setHSL(.055 + i % 3 * .018, .10, .22 + i % 6 * .024);
      basalt.setColorAt(i, grain);
      if (i < 5) ground.appendChild(el('a-box', {
        position: { x, y: scale * .41, z },
        width: scale * 2.3, height: scale * .82, depth: scale * 1.5,
        visible: false, 'solid-wall': '',
      }));
    }
    group.add(basalt);
    return ground;
  }

  function brickPaving(width, depth) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const context = canvas.getContext('2d');
    context.fillStyle = '#83786c';
    context.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 8; row++) {
      for (let col = -1; col < 4; col++) {
        const x = col * 128 + (row % 2) * 64;
        const y = row * 64;
        const tone = Math.sin(row * 12.79 + col * 8.53);
        context.fillStyle = `hsl(${21 + tone * 5} 32% ${44 + tone * 6}%)`;
        context.fillRect(x + 2, y + 2, 124, 60);
        context.fillStyle = '#ffffff22';
        context.fillRect(x + 2, y + 2, 124, 2);
        context.fillStyle = '#2c1f1950';
        context.fillRect(x + 2, y + 60, 124, 2);
      }
    }
    const pixels = context.getImageData(0, 0, 512, 512);
    let seed = 59;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grain = (seed / 4294967296 - .5) * 26;
      for (let channel = 0; channel < 3; channel++) pixels.data[i + channel] += grain;
    }
    context.putImageData(pixels, 0, 0);

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(width / 1.6, depth / 1.6);
    map.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map, roughness: .88 });
  }

  // Paving — a big plane under the plaza
  function makePaving(theme) {
    if (theme.tree === 'palm' && window.MallCoastalMaterials) return makeTenerifeGround();
    if (theme.tree === 'oak') {
      const paving = el('a-entity', { position: `${PLAZA.centerX} 0.01 ${PLAZA.centerZ}` });
      const geometry = new THREE.PlaneGeometry(PLAZA.width, PLAZA.depth).rotateX(-Math.PI / 2);
      const brick = new THREE.Mesh(geometry, brickPaving(PLAZA.width, PLAZA.depth));
      brick.name = 'Dallas brick paving';
      paving.setObject3D('mesh', brick);
      return paving;
    }
    const p = document.createElement('a-plane');
    p.setAttribute('rotation', '-90 0 0');
    p.setAttribute('position', `${PLAZA.centerX} 0.01 ${PLAZA.centerZ}`);
    p.setAttribute('width', PLAZA.width);
    p.setAttribute('height', PLAZA.depth);
    p.setAttribute('material', theme.tree === 'palm'
      ? 'src: /environment/sand-color.jpg; normalMap: /environment/sand-normal.jpg; normalScale: .42 .42; repeat: 12 7; color: #f9eddb; roughness: .96'
      : `color: ${theme.pavingColor}; roughness: ${theme.pavingRoughness}; metalness: 0.05`);
    return p;
  }

  // Invisible perimeter walls — 3 sides (front, left, right). Back side is
  // the mall entrance itself so we don't block the entrance.
  function makePerimeter() {
    const g = document.createElement('a-entity');
    g.id = 'plaza-perimeter';

    const front = PLAZA.centerZ + PLAZA.depth / 2;
    const left  = PLAZA.centerX - PLAZA.width / 2;
    const right = PLAZA.centerX + PLAZA.width / 2;

    // Front wall (far from mall)
    const f = document.createElement('a-box');
    f.setAttribute('position', `${PLAZA.centerX} ${PLAZA.wallH / 2} ${front}`);
    f.setAttribute('width', PLAZA.width);
    f.setAttribute('height', PLAZA.wallH);
    f.setAttribute('depth', 0.2);
    f.setAttribute('visible', 'false');
    f.setAttribute('solid-wall', '');
    g.appendChild(f);

    // Left wall
    const l = document.createElement('a-box');
    l.setAttribute('position', `${left} ${PLAZA.wallH / 2} ${PLAZA.centerZ}`);
    l.setAttribute('width', 0.2);
    l.setAttribute('height', PLAZA.wallH);
    l.setAttribute('depth', PLAZA.depth);
    l.setAttribute('visible', 'false');
    l.setAttribute('solid-wall', '');
    g.appendChild(l);

    // Right wall
    const r = document.createElement('a-box');
    r.setAttribute('position', `${right} ${PLAZA.wallH / 2} ${PLAZA.centerZ}`);
    r.setAttribute('width', 0.2);
    r.setAttribute('height', PLAZA.wallH);
    r.setAttribute('depth', PLAZA.depth);
    r.setAttribute('visible', 'false');
    r.setAttribute('solid-wall', '');
    g.appendChild(r);

    return g;
  }

  let stopPlazaAudio;
  let fountainContext;
  let fountainSample;

  function makeFountainAudio() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    fountainContext ??= new AudioContext();
    const context = fountainContext;
    if (!fountainSample) {
      fountainSample = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
      const samples = fountainSample.getChannelData(0);
      let noise = 0;
      for (let i = 0; i < samples.length; i++) {
        noise = .68 * noise + .32 * (Math.random() * 2 - 1);
        samples[i] = noise * (.85 + .15 * Math.sin(i / samples.length * Math.PI * 8));
      }
    }
    const source = context.createBufferSource();
    source.buffer = fountainSample;
    source.loop = true;
    const splash = context.createBiquadFilter();
    splash.type = 'bandpass';
    splash.frequency.value = 980;
    splash.Q.value = .58;
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(splash);
    splash.connect(gain);
    gain.connect(context.destination);
    source.start();
    return { context, source, splash, gain };
  }

  function startAmbient(type) {
    stopPlazaAudio?.();
    const coast = type === 'surf' ? new Audio('/environment/coastal-waves.opus') : null;
    if (coast) {
      coast.loop = true;
      coast.preload = 'none';
      coast.volume = 0;
    }
    let fountain;
    function unlock() {
      if (coast?.paused) coast.play().catch(() => {});
      try {
        fountain ??= makeFountainAudio();
        fountain?.context.resume().catch(() => {});
      } catch {
        // The coastal recording still works if Web Audio is unavailable.
      }
    }
    document.addEventListener('pointerdown', unlock);
    document.addEventListener('keydown', unlock);
    if (coast) coast.play().catch(() => {});

    const timer = setInterval(() => {
      const position = document.getElementById('camera-rig')?.object3D.position;
      const z = position?.z ?? 0;
      const outside = THREE.MathUtils.smoothstep(z, 2.5, 15);
      const duck = window.VoiceNarration?._currentAudio?.paused === false ? .25 : 1;
      const audible = document.hidden ? 0 : duck;
      if (coast) coast.volume = THREE.MathUtils.lerp(coast.volume, outside * .095 * audible, .22);
      if (fountain) {
        const distance = Math.hypot((position?.x ?? 0) - PLAZA.centerX, z - PLAZA.centerZ);
        const proximity = (1 - THREE.MathUtils.smoothstep(distance, 1.8, 8)) *
          THREE.MathUtils.smoothstep(z, 3, 5);
        const now = fountain.context.currentTime;
        fountain.gain.gain.setTargetAtTime(proximity * .13 * audible, now, .15);
        fountain.splash.frequency.setTargetAtTime(560 + proximity * 800, now, .18);
      }
    }, 140);

    stopPlazaAudio = () => {
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
      clearInterval(timer);
      coast?.pause();
      if (fountain) {
        fountain.source.stop();
        fountain.source.disconnect();
        fountain.splash.disconnect();
        fountain.gain.disconnect();
      }
    };
  }

  // ═══ Plaza render / rerender ═══
  function clearPlaza() {
    ['plaza-sky', 'plaza-scenery', 'plaza-ground', 'plaza-perimeter', 'plaza-props']
      .forEach((id) => {
        const e = document.getElementById(id);
        if (e) e.remove();
      });
  }

  function renderPlaza(themeName) {
    const theme = THEMES[themeName] || THEMES.tenerife;
    const scene = document.querySelector('a-scene');
    if (!scene) return;

    clearPlaza();

    // Keep a single sky dome to avoid depth interference at the horizon.
    scene.querySelector('a-sky')?.setAttribute('visible', false);
    scene.appendChild(makeSkybox(theme));

    // Distant scenery silhouette
    scene.appendChild(makeDistantScenery(theme));

    // Ground / paving
    const ground = document.createElement('a-entity');
    ground.id = 'plaza-ground';
    ground.appendChild(makePaving(theme));
    scene.appendChild(ground);

    // Props: trees + fountain
    const props = document.createElement('a-entity');
    props.id = 'plaza-props';

    // Trees arranged along plaza edges, not blocking center path
    const treeFn = theme.tree === 'palm' ? makePalm : makeOak;
    const margin = 2.5;
    const zFront = PLAZA.centerZ + PLAZA.depth / 2 - margin;
    const zBack  = PLAZA.centerZ - PLAZA.depth / 2 + margin;
    const xs = [-12, -7, -3, 3, 7, 12];
    for (let i = 0; i < Math.min(theme.treeCount, 6); i++) {
      const x = xs[i] + (Math.random() - 0.5) * 0.8;
      // Half front, half back
      const z = (i % 2 === 0) ? zFront : zBack;
      props.appendChild(treeFn(x, z));
    }

    // Water feature at center
    props.appendChild(makeFountain(theme));

    scene.appendChild(props);

    // Invisible perimeter walls (solid)
    scene.appendChild(makePerimeter());

    // Update fog to match theme
    scene.setAttribute('fog',
      `type: exponential; color: ${theme.fog.color}; density: ${theme.fog.density}`);

    // Refresh collider now that new solid walls exist
    setTimeout(() => {
      if (window.MallCollider) window.MallCollider.refresh();
    }, 300);

    // Swap ambient audio
    startAmbient(theme.ambient.type);

    console.log('[PlazaCourtyard] Rendered theme:', themeName);
  }

  // ═══ Theme toggle UI ═══
  function currentTheme() {
    try {
      return localStorage.getItem('mall_plaza_theme') || 'tenerife';
    } catch (e) {
      return 'tenerife';
    }
  }

  function setTheme(name) {
    try { localStorage.setItem('mall_plaza_theme', name); } catch (e) {}
    renderPlaza(name);
    updateToggleUI(name);
  }

  function mountToggleUI() {
    const existing = document.getElementById('plaza-theme-toggle');
    if (existing) existing.remove();

    const controls = document.getElementById('hud-controls');
    if (!controls) return;  // HUD not rendered yet, try later

    const btn = document.createElement('button');
    btn.id = 'plaza-theme-toggle';
    btn.className = 'hud-btn';
    btn.title = 'Switch courtyard theme';
    btn.onclick = () => {
      const next = currentTheme() === 'tenerife' ? 'dallas' : 'tenerife';
      setTheme(next);
    };
    // Insert before the mode button (last one)
    const modeBtn = document.getElementById('btn-mode');
    if (modeBtn) controls.insertBefore(btn, modeBtn);
    else controls.appendChild(btn);

    updateToggleUI(currentTheme());
  }

  function updateToggleUI(themeName) {
    const btn = document.getElementById('plaza-theme-toggle');
    if (!btn) return;
    const theme = THEMES[themeName] || THEMES.tenerife;
    btn.textContent = theme.toggleIcon;
    btn.title = 'Courtyard: ' + theme.label + ' (click to switch)';
  }

  // ═══ Boot ═══
  function init() {
    const scene = document.querySelector('a-scene');
    if (!scene) return;
    const go = () => {
      renderPlaza(currentTheme());
      mountToggleUI();
    };
    if (scene.hasLoaded) {
      setTimeout(go, 600);
    } else {
      scene.addEventListener('loaded', () => setTimeout(go, 600));
    }
  }

  window.PlazaCourtyard = { render: renderPlaza, setTheme, currentTheme };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
