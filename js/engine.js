// =============================================================
//  ByteLand – motor: scenă, blocuri cu coliziuni, panouri, monede
// =============================================================
(function () {
  const G = window.G = window.G || {};
  const V3 = THREE.Vector3;

  G.solids = [];        // cutii de coliziune {min, max, type, mesh, delta}
  G.interactables = []; // {pos, radius, prompt, action, enabled}
  G.updaters = [];      // funcții apelate în fiecare cadru: (dt, t)
  G.coins = [];         // monede (bytes) colectabile
  G.triggers = [];      // zone invizibile {min, max, onEnter, inside}
  G.zones = [];         // regiuni cu nume (pentru banner)

  // ---------- Renderer, scenă, cameră, lumini ----------
  const canvas = document.getElementById('game');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const SKY_TOP = '#3d8fe0', SKY_HORIZON = '#bfe6ff';
  {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, SKY_TOP); g.addColorStop(1, SKY_HORIZON);
    x.fillStyle = g; x.fillRect(0, 0, 4, 256);
    scene.background = new THREE.CanvasTexture(c);
  }
  scene.fog = new THREE.Fog(SKY_HORIZON, 140, 420);

  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1200);
  camera.position.set(0, 30, 60);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x556677, 0.7));
  const sun = new THREE.DirectionalLight(0xfff4e0, 0.8);
  sun.position.set(60, 120, 40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 1; sc.far = 400;
  sun.shadow.bias = -0.0005;
  scene.add(sun); scene.add(sun.target);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  Object.assign(G, { renderer, scene, camera, sun, V3 });

  // ---------- Textura „plastic cu știfturi” ----------
  const tileTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = '#e9e9e9'; x.fillRect(0, 0, 64, 64);
    x.fillStyle = 'rgba(0,0,0,0.10)'; x.fillRect(0, 0, 64, 2); x.fillRect(0, 0, 2, 64);
    x.lineWidth = 3;
    x.strokeStyle = 'rgba(0,0,0,0.13)'; x.beginPath(); x.arc(33.5, 33.5, 12, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.arc(31, 31, 12, Math.PI * 0.9, Math.PI * 1.6); x.stroke();
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  })();

  const matCache = {};
  G.mat = function (color, textured = true, extra) {
    const key = color + '|' + textured + '|' + (extra ? JSON.stringify(extra) : '');
    if (!matCache[key]) {
      matCache[key] = new THREE.MeshLambertMaterial(Object.assign({ color, map: textured ? tileTex : null }, extra || {}));
    }
    return matCache[key];
  };

  // BoxGeometry cu UV scalat după dimensiune → știfturile au mereu aceeași mărime
  function boxGeo(w, h, d) {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * dims[f][0] / 2, uv.getY(k) * dims[f][1] / 2);
    }
    uv.needsUpdate = true;
    return g;
  }

  // Bloc: (x, z) = centru, y = baza; o = {solid, type, tex, shadow, material, emissive}
  G.box = function (x, y, z, w, h, d, color, o = {}) {
    const material = o.material || G.mat(color, o.tex !== false, o.emissive ? { emissive: o.emissive } : null);
    const mesh = new THREE.Mesh(boxGeo(w, h, d), material);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = o.shadow !== false;
    mesh.receiveShadow = true;
    (o.parent || scene).add(mesh);
    if (o.solid !== false) {
      const s = { mesh, w, h, d, type: o.type || 'solid', delta: new V3(), min: new V3(), max: new V3() };
      G.refreshSolid(s);
      G.solids.push(s);
      mesh.userData.solid = s;
    }
    return mesh;
  };
  G.refreshSolid = function (s) {
    const p = s.mesh.position;
    s.min.set(p.x - s.w / 2, p.y - s.h / 2, p.z - s.d / 2);
    s.max.set(p.x + s.w / 2, p.y + s.h / 2, p.z + s.d / 2);
  };

  // ---------- Text pe canvas ----------
  function roundRect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function wrapLines(c, text, maxW) {
    const out = [];
    String(text).split('\n').forEach(par => {
      if (c.measureText(par).width <= maxW) { out.push(par); return; }
      let line = '';
      par.split(' ').forEach(word => {
        const test = line ? line + ' ' + word : word;
        if (c.measureText(test).width > maxW && line) { out.push(line); line = word; } else line = test;
      });
      out.push(line);
    });
    return out;
  }
  // Desenează un panou: titlu + corp (cu font auto-ajustat)
  G.drawPanel = function (cv, title, body, o = {}) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, lw = Math.max(4, W * 0.012);
    c.clearRect(0, 0, W, H);
    c.fillStyle = o.bg || '#16213a'; roundRect(c, 0, 0, W, H, Math.min(W, H) * 0.08); c.fill();
    if (o.border !== null) { c.lineWidth = lw; c.strokeStyle = o.border || '#5eead4'; roundRect(c, lw / 2, lw / 2, W - lw, H - lw, Math.min(W, H) * 0.07); c.stroke(); }
    c.textBaseline = 'top';
    const pad = W * 0.06;
    let y = H * 0.07;
    if (title) {
      let fs = (o.titleSize || 0.2) * H;
      c.font = `700 ${fs}px Fredoka, Nunito, sans-serif`;
      while (c.measureText(title).width > W - pad * 2 && fs > 8) { fs *= 0.92; c.font = `700 ${fs}px Fredoka, Nunito, sans-serif`; }
      c.fillStyle = o.titleColor || o.border || '#5eead4'; c.textAlign = 'center';
      c.fillText(title, W / 2, body ? y : (H - fs) / 2);
      y += fs * 1.2;
    }
    if (body) {
      const fam = o.mono ? 'Consolas, "Courier New", monospace' : 'Nunito, sans-serif';
      let fs = (o.bodySize || 0.11) * H, lines;
      for (let i = 0; i < 30; i++) {
        c.font = `${o.mono ? 600 : 700} ${fs}px ${fam}`;
        lines = wrapLines(c, body, W - pad * 2);
        if (lines.length * fs * 1.25 <= H - y - H * 0.06) break;
        fs *= 0.92;
      }
      c.fillStyle = o.fg || '#ffffff';
      c.textAlign = o.align || (o.mono ? 'left' : 'center');
      const x = c.textAlign === 'left' ? pad : W / 2;
      if (!title) y = Math.max(y, (H - lines.length * fs * 1.25) / 2);
      lines.forEach(l => { c.fillText(l, x, y); y += fs * 1.25; });
    }
  };

  // Panou 3D (pe un stâlp opțional). Returnează {mesh, set(title, body)}
  G.sign = function (title, body, x, y, z, o = {}) {
    const w = o.w || 8, h = o.h || 4.5, ppu = o.ppu || 64;
    const cv = document.createElement('canvas');
    cv.width = Math.min(1024, Math.round(w * ppu)); cv.height = Math.min(1024, Math.round(h * ppu));
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, fog: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    const group = new THREE.Group();
    group.add(mesh);
    const lift = o.post !== false ? (o.lift != null ? o.lift : 1.8) : 0;
    if (lift > 0) {
      const L = lift + h / 2;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, L, 0.5), G.mat(0x6b4f2a, false));
      post.position.set(0, -L / 2, -0.15); post.castShadow = true;
      group.add(post);
    }
    group.position.set(x, y + lift + h / 2, z);
    group.rotation.y = o.rotY || 0;
    scene.add(group);
    const api = {
      mesh, group, canvas: cv,
      set(t, b, opt) { G.drawPanel(cv, t, b, Object.assign({}, o, opt || {})); tex.needsUpdate = true; }
    };
    api.set(title, body);
    return api;
  };

  // Etichetă care stă mereu cu fața la cameră
  G.label = function (text, o = {}) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d');
    c.font = `700 64px Fredoka, Nunito, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 10; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.strokeText(text, 256, 64);
    c.fillStyle = o.color || '#ffffff'; c.fillText(text, 256, 64);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthWrite: false, transparent: true }));
    const s = o.size || 4; sp.scale.set(s, s / 4, 1);
    return sp;
  };

  // ---------- Interacțiuni, zone, triggere ----------
  G.addInteract = function (o) {
    const it = Object.assign({ radius: 5, enabled: () => true }, o);
    G.interactables.push(it); return it;
  };
  G.addZone = function (name, x1, x2, z1, z2, o) { G.zones.push(Object.assign({ name, x1, x2, z1, z2 }, o || {})); };
  G.addTrigger = function (x, y, z, w, h, d, onEnter) {
    const t = { min: new V3(x - w / 2, y, z - d / 2), max: new V3(x + w / 2, y + h, z + d / 2), onEnter, inside: false };
    G.triggers.push(t); return t;
  };

  // ---------- Monede (bytes) ----------
  const coinGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.3, 20);
  coinGeo.rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshLambertMaterial({ color: 0xffc928, emissive: 0x6b4a00 });
  const coinFace = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d'); c.fillStyle = '#ffd84d'; c.fillRect(0, 0, 64, 64);
    c.fillStyle = '#a86b00'; c.font = '800 40px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('B', 32, 35);
    return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cv), emissive: 0x4a3300 });
  })();
  G.coin = function (id, x, y, z) {
    const mesh = new THREE.Mesh(coinGeo, [coinMat, coinFace, coinFace]);
    mesh.position.set(x, y + 1.6, z); mesh.castShadow = true;
    scene.add(mesh);
    const c = { id, mesh, base: y + 1.6, phase: Math.random() * 6, taken: false };
    G.coins.push(c); return c;
  };
  // Un șir de monede între două puncte
  G.coinLine = function (prefix, x1, y1, z1, x2, y2, z2, n) {
    for (let i = 0; i < n; i++) {
      const k = n === 1 ? 0.5 : i / (n - 1);
      G.coin(prefix + i, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, z1 + (z2 - z1) * k);
    }
  };

  // ---------- Decor: cuburi plutitoare cu 0 și 1 ----------
  const bitMats = ['0', '1'].map(d => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d'); c.fillStyle = '#0f172a'; c.fillRect(0, 0, 64, 64);
    c.strokeStyle = '#22d3ee'; c.lineWidth = 4; c.strokeRect(2, 2, 60, 60);
    c.fillStyle = '#67e8f9'; c.font = '800 44px Consolas, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d, 32, 35);
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) });
  });
  G.bitCube = function (x, y, z, s) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), bitMats[Math.random() < 0.5 ? 0 : 1]);
    m.position.set(x, y, z);
    m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    scene.add(m);
    const sp = 0.2 + Math.random() * 0.4, ph = Math.random() * 6;
    G.updaters.push((dt, t) => { m.rotation.y += dt * sp; m.position.y = y + Math.sin(t * 0.6 + ph) * 1.5; });
    return m;
  };

  // Utilitare mici
  G.rand = (a, b) => a + Math.random() * (b - a);
  G.shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
})();
