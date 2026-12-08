/* ═══════════════════════════════════════════════════════════════════
   TRU SKOOL MALL — Doorway Signs (v2, event-driven)

   v1 used a 500ms setInterval per sign to check for loaded GLB rooms.
   7 signs × 500ms polling contributed to INP jank.

   v2 uses one MutationObserver on store-room-container and updates
   sign visibility only when rooms actually load/unload.

   Load ORDER in index.html:
     <script src="js/store-rooms.js"></script>
     <script src="js/mall-tuner.js"></script>
     <script src="js/doorway-signs.js"></script>
     <script src="js/legacy-shim.js"></script>
   ═══════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var PRIMITIVES_TO_REMOVE = [
    'zone-concrete-rose',
    'zone-bijadi',
    'zone-faithfully-faded',
    'zone-hoe',
    'zone-wanderlust',
    'zone-cafe-sativa',
    'zone-verse-alkemist',
  ];

  var SIGNS = [
    { room: 'concrete-rose', label: 'Concrete Rose',       pos: [-10, 0, -8],   side: 'left',  color: '#c94060', sub: 'Fashion & Lifestyle',  name: 'CONCRETE ROSE' },
    { room: 'bijadi', label: 'BiJaDi',              pos: [10, 0, -8],    side: 'right', color: '#d4c0a8', sub: 'Beyond Enough.',     name: 'BiJaDi' },
    { room: 'faithfully-faded', label: 'Faithfully Faded',    pos: [-10, 0, -22],  side: 'left',  color: '#FFADED', sub: 'Just be Blunt.',     name: 'FAITHFULLY FADED' },
    { room: 'hoe', label: 'H.O.E.',              pos: [10, 0, -22],   side: 'right', color: '#ef986a', sub: 'Peace on Purpose',      name: 'H.O.E.' },
    { room: 'wanderlust', label: 'Wanderlust',          pos: [-10, 0, -38],  side: 'left',  color: '#60c890', sub: 'Travel · Adventure', name: 'WANDERLUST' },
    { label: 'The Verse Alkemist',  pos: [0, 0, -58],    side: 'back',  color: '#a060e0', sub: 'Walls of the World', name: 'THE VERSE ALKEMIST' },
  ];

  var signByLabel = {};

  function buildSign(def) {
    var root  = document.createElement('a-entity');
    root.className = 'doorway-sign clickable';
    root.setAttribute('position', def.pos.join(' '));
    root.setAttribute('data-store', def.label);
    if (def.room) root.addEventListener('click', function () {
      window.location.assign(def.room + '-showroom.html');
    });
    root.setAttribute('data-sign-label', def.label);

    var text  = document.createElement('a-text');
    var sub   = document.createElement('a-text');
    var strip = document.createElement('a-box');
    var lamp  = document.createElement('a-entity');

    if (def.side !== 'back') {
      var direction = def.side === 'left' ? 1 : -1;
      var face = direction * 5.02;
      var yaw = '0 ' + (direction * 90) + ' 0';
      text.setAttribute('position', (face + direction * .09) + ' 3.03 0');
      text.setAttribute('rotation', yaw);
      sub.setAttribute('position', (face + direction * .09) + ' 2.71 0');
      sub.setAttribute('rotation', yaw);
      strip.setAttribute('position', (face + direction * .01) + ' 2.5 0');
      strip.setAttribute('width', '.12');
      strip.setAttribute('depth', '2.5');
      lamp.setAttribute('position', (face + direction * .45) + ' 2.35 0');

      if (def.room) {
        function panel(x, y, z, width, height, depth, finish) {
          var part = document.createElement('a-box');
          part.setAttribute('position', [x, y, z].join(' '));
          part.setAttribute('width', width);
          part.setAttribute('height', height);
          part.setAttribute('depth', depth);
          part.setAttribute('material', finish);
          root.appendChild(part);
          return part;
        }
        var recess = direction * 4.12;
        var stone = 'src: assets/textures/Marble020_1K-PNG_Color.png; color: #777071; roughness: .8';
        var wall = 'src: assets/showrooms/materials/plaster-diff.jpg; color: #464044; roughness: .9';
        [-1, 1].forEach(function (side) {
          panel(face, 1.65, side * 2.26, .18, 3.3, 1.9, stone);
          panel((face + recess) / 2, 1.26, side * 1.24, .9, 2.52, .12, wall);
        });
        var portal = panel(recess, 1.24, 0, .14, 2.48, 2.46,
          'color: #211b20; roughness: .63');
        portal.classList.add('clickable');
        [-1.12, 1.12].forEach(function (z) {
          panel(recess + direction * .09, 1.24, z, .025, 2.32, .025,
            'shader: flat; color: ' + def.color);
        });
        panel((face + recess) / 2, 2.5, 0, .9, .14, 2.5, wall);
        panel((face + recess) / 2, .02, 0, .9, .04, 2.5, stone);
        const hardwareX = recess + direction * .11;
        const bronze = 'color: #ac8476; roughness: .36; metalness: .58';
        panel(recess + direction * .073, 1.24, 0, .012, 2.45, .012,
          'color: #766362; roughness: .8');
        for (const z of [-.16, .16]) {
          panel(hardwareX + direction * .027, 1.16, z, .04, .42, .038, bronze);
          panel(hardwareX, 1.32, z, .055, .025, .025, bronze);
          panel(hardwareX, 1.00, z, .055, .025, .025, bronze);
        }

        [-1.24, 1.24].forEach(function (z) {
          var jamb = document.createElement('a-box');
          jamb.setAttribute('position', face + ' 1.23 ' + z);
          jamb.setAttribute('width', '.13');
          jamb.setAttribute('height', '2.46');
          jamb.setAttribute('depth', '.10');
          jamb.setAttribute('material', 'color: #ac8476; roughness: .48; metalness: .35');
          root.appendChild(jamb);
        });
        var signboard = document.createElement('a-box');
        signboard.setAttribute('position', face + ' 2.88 0');
        signboard.setAttribute('width', '.12');
        signboard.setAttribute('height', '.61');
        signboard.setAttribute('depth', '3.2');
        signboard.setAttribute('material', 'color: #211e20; roughness: .78');
        root.appendChild(signboard);
      }
    } else {
      text.setAttribute('position', '0 7 -4.8');
      sub.setAttribute('position', '0 6.2 -4.8');
      strip.setAttribute('position', '0 5.5 -4.8');
      strip.setAttribute('width', '8');
      strip.setAttribute('depth', '0.02');
      lamp.setAttribute('position', '0 6 -3');
    }

    text.setAttribute('value', def.name);
    text.setAttribute('align', 'center');
    text.setAttribute('color', def.color);
    text.setAttribute('width', def.side === 'back' ? '12' : '5.1');
    text.setAttribute('font', 'mozillavr');

    sub.setAttribute('value', def.sub);
    sub.setAttribute('align', 'center');
    sub.setAttribute('color', def.color);
    sub.setAttribute('width', '3.6');
    sub.setAttribute('font', 'mozillavr');
    sub.setAttribute('opacity', '0.75');

    strip.setAttribute('height', '0.08');
    strip.setAttribute('material',
      'color: ' + def.color + '; emissive: ' + def.color + '; emissiveIntensity: 0.6');

    lamp.setAttribute('light',
      'type: point; color: ' + def.color + '; intensity: 0.6; distance: 10; decay: 1.5');

    root.appendChild(text);
    root.appendChild(sub);
    root.appendChild(strip);
    root.appendChild(lamp);
    return root;
  }

  function removePrimitives() {
    var n = 0;
    PRIMITIVES_TO_REMOVE.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode) { el.parentNode.removeChild(el); n++; }
    });
    if (n) console.log('[DoorwaySigns] Removed ' + n + ' store primitives');
  }

  function buildRetailWalls(scene) {
    var wall = 'src: assets/showrooms/materials/plaster-diff.jpg; color: #777071; roughness: .88';
    function wallBox(x, y, z, width, height, depth, solid) {
      var element = document.createElement('a-box');
      element.setAttribute('position', [x, y, z].join(' '));
      element.setAttribute('width', width);
      element.setAttribute('height', height);
      element.setAttribute('depth', depth);
      element.setAttribute('material', wall);
      if (solid) element.setAttribute('solid-wall', '');
      scene.appendChild(element);
    }
    function section(x, from, to, bottom, top) {
      wallBox(x, (bottom + top) / 2, (from + to) / 2, .18, top - bottom, to - from, true);
    }
    [-1, 1].forEach(function (side) {
      var x = side * 4.98;
      var openings = side < 0 ? [[-38, 3.2], [-22, 3.2], [-8, 3.2]]
        : [[-22, 3.2], [-18, .8], [-8, 3.2]];
      var end = -45;
      openings.forEach(function (opening) {
        var from = opening[0] - opening[1];
        var to = opening[0] + opening[1];
        if (from > end) section(x, end, from, 0, 4.4);
        section(x, from, to, 3.3, 4.4);
        end = to;
      });
      section(x, end, -2.5, 0, 4.4);
      // Close the retail volumes so their backs and ends read as finished walls.
      var rear = side * 6.35;
      if (side < 0) section(rear, -45, -2.5, 0, 4.4);
      else {
        section(rear, -45, -19.1, 0, 4.4);
        section(rear, -16.9, -2.5, 0, 4.4);
        section(rear, -19.1, -16.9, 3.3, 4.4);
      }
      var center = (x + rear) / 2;
      [-45, -2.5].forEach(function (z) {
        wallBox(center, 2.2, z, 1.55, 4.4, .18, true);
      });
      wallBox(center, 4.31, -23.75, 1.55, .18, 42.5, false);
    });
    [-18.89, -17.11].forEach(function (z) {
      wallBox(5.66, 1.65, z, 1.38, 3.3, .18, true);
    });
  }

  function injectSigns() {
    var scene = document.querySelector('a-scene');
    if (!scene) return;
    buildRetailWalls(scene);
    var cafe = document.createElement('a-text');
    cafe.setAttribute('value', 'CAFE SATIVA');
    cafe.setAttribute('position', '4.87 3.65 -18');
    cafe.setAttribute('rotation', '0 -90 0');
    cafe.setAttribute('align', 'center');
    cafe.setAttribute('width', '3.2');
    cafe.setAttribute('color', '#f4d4a9');
    scene.appendChild(cafe);
    SIGNS.forEach(function (def) {
      var sign = buildSign(def);
      scene.appendChild(sign);
      signByLabel[def.label] = sign;
    });
    console.log('[DoorwaySigns] Injected ' + SIGNS.length + ' doorway signs');
  }

  function refreshVisibility() {
    var container = document.getElementById('store-room-container');
    var loaded = {};
    if (container) {
      Array.prototype.forEach.call(
        container.querySelectorAll('[data-room-label]'),
        function (el) { loaded[el.getAttribute('data-room-label')] = true; }
      );
    }
    Object.keys(signByLabel).forEach(function (label) {
      signByLabel[label].setAttribute('visible', loaded[label] ? 'false' : 'true');
    });
  }

  function watchRoomContainer() {
    var tryObserve = function () {
      var container = document.getElementById('store-room-container');
      if (!container) { setTimeout(tryObserve, 250); return; }
      var observer = new MutationObserver(refreshVisibility);
      observer.observe(container, { childList: true, subtree: false });
      refreshVisibility();
      console.log('[DoorwaySigns] Watching store-room-container (event-driven)');
    };
    tryObserve();
  }

  function go() {
    removePrimitives();
    injectSigns();
    watchRoomContainer();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var scene = document.querySelector('a-scene');
    if (!scene) return;
    if (scene.hasLoaded) go();
    else scene.addEventListener('loaded', go);
  });
})();
