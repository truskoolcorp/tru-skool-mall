(() => {
  const xStart = -55;
  const xEnd = 99;
  const terraceEdge = 6;
  const seaLevel = -1.08;

  function shoreline(x) {
    return 23 + Math.sin(x * .075) * 2.4 + Math.sin(x * .20 + .7) * .75;
  }

  function sandElevation(x, z, slope) {
    const ripples = Math.sin(x * .43 + z * .68) * Math.sin(z * .42 - x * .26) * .075;
    const dune = Math.max(0, Math.sin(x * .12 + .7)) * Math.exp(-((z - 9.5) ** 2) / 15) * .29;
    return -.09 - slope * 1.05 + ripples * THREE.MathUtils.clamp(slope * 4, 0, 1) + dune;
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
      positions.setY(i, sandElevation(x, z, slope));
      uvs.setXY(i, x / 2.15, z / 2.15);
      const variation = .97 + .03 * Math.sin(x * .65 + z * .41) + .025 * Math.sin(x * 1.83 - z * 1.37);
      color.set('#fff2d6').lerp(wet, THREE.MathUtils.smoothstep(slope, .68, 1)).multiplyScalar(variation);
      colors.push(color.r, color.g, color.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const finish = window.MallCoastalMaterials.sandMaterial({ vertexColors: true });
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

    const basalt = window.MallCoastalMaterials.basaltGeometry();
    const stones = new THREE.InstancedMesh(basalt, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: .93,
    }), 24);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < stones.count; i++) {
      const cluster = i % 2 ? 39 : 2;
      const x = cluster + Math.sin(i * 2.4) * (1.3 + i * .12);
      const z = 13 + Math.cos(i * 1.94) * (1 + i * .09);
      const slope = (z - terraceEdge) / (shoreline(x) - terraceEdge);
      const height = sandElevation(x, z, slope);
      const scale = .11 + .16 * (1 + Math.cos(i * 5.2));
      dummy.position.set(x, height + scale * .04, z);
      dummy.rotation.set(i * .15, i * 1.13, i * .24);
      dummy.scale.set(scale * 1.9, scale * .66, scale);
      dummy.updateMatrix();
      stones.setMatrixAt(i, dummy.matrix);
      // Geometry already carries charcoal and weathering tones; tint modestly.
      stones.setColorAt(i, new THREE.Color().setScalar(.77 + i % 6 * .038));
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

  // The sky and water share one horizon palette and sun direction.
  const coastalLight = `
    vec3 coastalSun() { return normalize(vec3(-.44,.32,.75)); }
    vec3 clearSky(vec3 ray) {
      float altitude = clamp(ray.y, 0., 1.);
      vec3 color = mix(vec3(.64,.73,.75),vec3(.19,.42,.67),pow(altitude,.48));
      float halo = pow(max(0.,dot(ray,coastalSun())),12.);
      return color + halo*vec3(.20,.13,.07);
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
        ${coastalLight}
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
          float reflection = .02 + .98 * pow(1.-clamp(dot(eye,normal),0.,1.),5.0);
          vec3 shallow = vec3(.11,.29,.26);
          vec3 deepSea = vec3(.035,.13,.19);
          vec3 color = mix(shallow,deepSea,nearWater);
          color *= 1. + detail*(sin(u)*.035+sin(v)*.024);
          vec3 reflectedRay = reflect(-eye,normal);
          color = mix(color,clearSky(reflectedRay),reflection*.86);
          float glint = pow(max(0.,dot(reflectedRay,coastalSun())),105.);
          color += vec3(1.,.72,.44)*glint*(.16+.50*detail);
          // Incoming breakers fragment along the curve of the beach.
          float crest = sin(depth * 2.55 + drift * 1.3 + seconds * 1.18 + .28 * sin(pos.x * 1.6));
          float breakup = .53 + .30 * sin(pos.x * 3.2 + depth * 2.9) * cos(pos.x * 6.7 - depth * 4.1 + seconds * .4);
          float wash = smoothstep(-1.6, -.15, depth) * (1. - smoothstep(2., 6.5, depth));
          float foam = smoothstep(.68, .96, crest) * breakup + smoothstep(.92, .99, crest) * .28;
          color = mix(color, vec3(.73,.80,.76), foam * wash * .64);
          color = mix(color,clearSky(normalize(vec3(-eye.x,0.,-eye.z))),smoothstep(120.,860.,distanceToEye)*.87);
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
        ${coastalLight}
        float hash(vec2 p) { return fract(sin(dot(p,vec2(123.4,456.7)))*43758.54); }
        float noise(vec2 p) {
          vec2 i=floor(p), f=fract(p);
          vec2 t=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),t.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),t.x),t.y);
        }
        void main() {
          vec3 ray = normalize(worldPoint-cameraPosition);
          float altitude = max(0.,ray.y);
          vec3 sky = clearSky(ray);
          vec2 plane = ray.xz/max(.06,altitude+.1);
          float clouds = noise(plane*2.7)*.56 + noise(plane*5.2)*.29 + noise(plane*11.7)*.15;
          float opacity = smoothstep(.50,.75,clouds)*smoothstep(.035,.19,altitude)*.72;
          sky = mix(sky,vec3(.84,.84,.79),opacity);
          float disk = smoothstep(.99994,.99998,dot(ray,coastalSun()));
          sky += disk * vec3(1.7,1.35,.9);
          gl_FragColor = vec4(sky,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    }));
    // Let opaque room geometry fill the depth buffer before shading the sky.
    sky.renderOrder = 100;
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
