(() => {
  const xStart = -55;
  const xEnd = 99;
  const terraceEdge = 6;
  const seaLevel = -1.08;

  function shoreline(x) {
    return 23 + Math.sin(x * .075) * 2.4 + Math.sin(x * .20 + .7) * .75;
  }

  function makeBeach() {
    const geometry = new THREE.PlaneGeometry(xEnd - xStart, 45, 80, 26);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate((xStart + xEnd) / 2, 0, terraceEdge + 22.5);
    const positions = geometry.attributes.position;
    const uvs = geometry.attributes.uv;
    const colors = [];
    const color = new THREE.Color();
    const wet = new THREE.Color('#a78e69');
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const shore = shoreline(x);
      const slope = (z - terraceEdge) / (shore - terraceEdge);
      const detail = Math.sin(x * .43 + z * .68) * Math.sin(z * .42 - x * .26) * .075;
      const dunes = Math.max(0, Math.sin(x * .12 + .7)) * Math.exp(-((z - 9.5) ** 2) / 15) * .29;
      positions.setY(i, -.09 - slope * 1.05 + detail * Math.min(1, Math.max(0, slope * 4)) + dunes);
      uvs.setXY(i, x / 2.15, z / 2.15);
      color.set('#fff2d6').lerp(wet, THREE.MathUtils.smoothstep(slope, .68, 1));
      colors.push(color.r, color.g, color.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const loader = new THREE.TextureLoader();
    const albedo = loader.load('/environment/sand-color.jpg');
    const normal = loader.load('/environment/sand-normal.jpg');
    albedo.colorSpace = THREE.SRGBColorSpace;
    for (const texture of [albedo, normal]) {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.anisotropy = 4;
    }
    const finish = new THREE.MeshStandardMaterial({
      map: albedo, normalMap: normal, normalScale: new THREE.Vector2(.27, .27),
      roughness: .94, vertexColors: true,
      emissiveMap: albedo, emissive: '#e8d4b0', emissiveIntensity: .34,
    });
    const beach = new THREE.Mesh(geometry, finish);
    beach.name = 'Café Sativa sloping sand shore';
    return beach;
  }

  function makeShoreDetails(sand) {
    const details = new THREE.Group();
    const ground = new THREE.PlaneGeometry(154, 80).rotateX(-Math.PI / 2);
    ground.translate(22, -.31, terraceEdge - 40);
    const baseMaterial = sand.material.clone();
    baseMaterial.vertexColors = false;
    const groundUVs = ground.attributes.uv;
    for (let i = 0; i < groundUVs.count; i++) {
      groundUVs.setXY(i, groundUVs.getX(i) * 62, groundUVs.getY(i) * 34);
    }
    details.add(new THREE.Mesh(ground, baseMaterial));

    const basalt = new THREE.IcosahedronGeometry(1, 2);
    const vertices = basalt.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
      const scale = 1 + .13 * Math.sin(x * 13 + y * 18 + z * 7) + .09 * Math.cos(x * 9 - z * 21);
      vertices.setXYZ(i, x * scale, y * scale, z * scale);
    }
    basalt.computeVertexNormals();
    const stones = new THREE.InstancedMesh(basalt, new THREE.MeshStandardMaterial({
      color: '#b2a399', roughness: .95,
    }), 24);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < stones.count; i++) {
      const cluster = i % 2 ? 39 : 2;
      const x = cluster + Math.sin(i * 2.4) * (1.3 + i * .12);
      const z = 13 + Math.cos(i * 1.94) * (1 + i * .09);
      const height = -.09 - (z - terraceEdge) / (shoreline(x) - terraceEdge) * 1.05;
      const scale = .11 + .16 * (1 + Math.cos(i * 5.2));
      dummy.position.set(x, height + scale * .22, z);
      dummy.rotation.set(i * .15, i * 1.13, i * .24);
      dummy.scale.set(scale * 1.9, scale * .66, scale);
      dummy.updateMatrix();
      stones.setMatrixAt(i, dummy.matrix);
      stones.setColorAt(i, new THREE.Color().setHSL(.055 + i % 3 * .018, .10, .22 + i % 6 * .024));
    }
    details.add(stones);
    return details;
  }

  const surfaceVertex = `
    varying vec3 worldPoint;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.);
      worldPoint = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `;

  function makeSea() {
    const water = new THREE.PlaneGeometry(1100, 1050);
    water.rotateX(-Math.PI / 2);
    water.translate(22, seaLevel, 530);
    const shader = new THREE.ShaderMaterial({
      uniforms: { seconds: { value: 0 } },
      vertexShader: surfaceVertex,
      fragmentShader: `
        uniform float seconds;
        varying vec3 worldPoint;
        void main() {
          vec2 pos = worldPoint.xz;
          float shore = 23. + sin(pos.x*.075)*2.4 + sin(pos.x*.20+.7)*.75;
          float depth = pos.y-shore;
          float nearWater = smoothstep(-1.,15.,depth);
          float drift = sin(pos.x*.23 + pos.y*.13)*.67 + sin(pos.x*.47-pos.y*.26)*.23;
          float u = dot(pos,vec2(.34,.94))*1.12 + seconds*1.35 + drift*1.45;
          float v = dot(pos,vec2(-.61,.79))*1.87 - seconds*.79 + drift*1.22;
          float w = dot(pos,vec2(.83,.56))*3.27 + seconds*1.77;
          vec3 observer = cameraPosition-worldPoint;
          float distanceToEye = length(observer);
          vec3 eye = normalize(observer);
          float detail = 1.-smoothstep(34.,200.,distanceToEye);
          vec3 normal = normalize(vec3((.07*cos(u)-.042*cos(v)+.02*sin(w))*detail,1.,
            (.1*cos(u)+.054*cos(v)+.019*sin(w))*detail));
          float reflection = pow(1.-clamp(dot(eye,normal),0.,1.),4.0);
          vec3 shallow = vec3(.11,.29,.26);
          vec3 deepSea = vec3(.035,.13,.19);
          vec3 color = mix(shallow,deepSea,nearWater);
          color *= 1. + detail*(sin(u)*.035+sin(v)*.024);
          color = mix(color,vec3(.39,.55,.63),reflection*.70);
          vec3 sun = normalize(vec3(-.44,.32,.75));
          color += vec3(.76,.67,.53)*pow(max(0.,dot(normal,normalize(eye+sun))),70.)*.32*detail;
          float wave = sin(depth*2.55 + drift*1.3 - seconds*1.18);
          float foam = smoothstep(.83,1.,wave)*smoothstep(-2.,0.,depth)*(1.-smoothstep(2.,6.5,depth));
          color = mix(color,vec3(.73,.80,.76),foam*(.42+.24*sin(u*2.+v)));
          color = mix(color,vec3(.53,.63,.66),smoothstep(120.,860.,distanceToEye)*.81);
          gl_FragColor = vec4(color,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    const sea = new THREE.Mesh(water, shader);
    sea.name = 'Café Sativa Atlantic water';
    return sea;
  }

  function makeSky() {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1350, 32, 18), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: surfaceVertex,
      fragmentShader: `
        varying vec3 worldPoint;
        float hash(vec2 p) { return fract(sin(dot(p,vec2(123.4,456.7)))*43758.54); }
        float noise(vec2 p) {
          vec2 i=floor(p), f=fract(p);
          vec2 t=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),t.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),t.x),t.y);
        }
        void main() {
          vec3 ray = normalize(worldPoint-cameraPosition);
          float altitude = max(0.,ray.y);
          vec3 sky = mix(vec3(.64,.73,.75),vec3(.19,.42,.67),pow(altitude,.48));
          vec2 plane = ray.xz/max(.06,altitude+.1);
          float clouds = noise(plane*2.7)*.56 + noise(plane*5.2)*.29 + noise(plane*11.7)*.15;
          float opacity = smoothstep(.50,.75,clouds)*smoothstep(.035,.19,altitude)*.72;
          vec3 sun = normalize(vec3(-.44,.32,.75));
          float halo = pow(max(0.,dot(ray,sun)),12.);
          sky = mix(sky,vec3(.84,.84,.79),opacity);
          sky += halo*vec3(.14,.11,.07);
          gl_FragColor = vec4(sky,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    }));
    sky.renderOrder = -10;
    sky.name = 'Café Sativa coastal sky';
    return sky;
  }

  AFRAME.registerComponent('cs-beach-view', {
    init() {
      const coast = new THREE.Group();
      const sand = makeBeach();
      coast.add(sand, makeSky(), makeShoreDetails(sand));
      this.sea = makeSea();
      coast.add(this.sea);
      this.el.setObject3D('coastline', coast);
      this.rig = document.getElementById('tour-rig');
      this.surf = new Audio('/environment/coastal-waves.opus');
      this.surf.loop = true;
      this.surf.volume = 0;
      this.surf.preload = 'none';
      this.trySurf = () => this.surf.play().then(() => {
        document.removeEventListener('pointerdown', this.trySurf);
        document.removeEventListener('keydown', this.trySurf);
      }).catch(() => {});
      this.stopSurf = () => this.surf.pause();
      document.addEventListener('pointerdown', this.trySurf);
      document.addEventListener('keydown', this.trySurf);
      window.addEventListener('pagehide', this.stopSurf);
    },
    tick(time) {
      this.sea.material.uniforms.seconds.value = time / 1000;
      if (time - (this.lastMix || 0) < 120) return;
      this.lastMix = time;
      const z = this.rig?.object3D.position.z;
      const duck = window.VoiceNarration?._currentAudio?.paused === false ? .22 : 1;
      const level = document.hidden ? 0 : THREE.MathUtils.smoothstep(z ?? -10, -.25, 4.5) * .075 * duck;
      this.surf.volume = THREE.MathUtils.lerp(this.surf.volume, level, .24);
    },
    remove() {
      document.removeEventListener('pointerdown', this.trySurf);
      document.removeEventListener('keydown', this.trySurf);
      window.removeEventListener('pagehide', this.stopSurf);
      this.stopSurf();
    },
  });
})();
