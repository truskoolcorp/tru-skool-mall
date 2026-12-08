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
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const shore = shoreline(x);
      const slope = (z - terraceEdge) / (shore - terraceEdge);
      const detail = Math.sin(x * .43 + z * .68) * Math.sin(z * .42 - x * .26) * .075;
      positions.setY(i, -.09 - slope * 1.05 + detail * Math.min(1, Math.max(0, slope * 4)));
      uvs.setXY(i, x / 2.15, z / 2.15);
      color.set('#fff2d6').lerp(new THREE.Color('#a78e69'), THREE.MathUtils.smoothstep(slope, .68, 1));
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
    });
    const beach = new THREE.Mesh(geometry, finish);
    beach.name = 'Café Sativa sloping sand shore';
    return beach;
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
          float u = dot(pos,vec2(.34,.94))*1.12 + seconds*1.35 + drift;
          float v = dot(pos,vec2(-.61,.79))*1.87 - seconds*.79 + drift*.8;
          float w = dot(pos,vec2(.83,.56))*3.27 + seconds*1.77;
          vec3 observer = cameraPosition-worldPoint;
          float distanceToEye = length(observer);
          vec3 eye = normalize(observer);
          float detail = 1.-smoothstep(80.,290.,distanceToEye);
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
          float wave = sin(depth*2.9 + drift - seconds*1.35);
          float foam = smoothstep(.83,1.,wave)*smoothstep(-2.,0.,depth)*(1.-smoothstep(2.,6.5,depth));
          color = mix(color,vec3(.73,.80,.76),foam*(.37+.20*sin(u*2.)));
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
      coast.add(makeBeach(), makeSky());
      this.sea = makeSea();
      coast.add(this.sea);
      this.el.setObject3D('coastline', coast);
    },
    tick(time) {
      this.sea.material.uniforms.seconds.value = time / 1000;
    },
  });
})();
