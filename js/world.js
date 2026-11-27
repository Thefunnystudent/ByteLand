// =============================================================
//  ByteLand – lumea (partea 1): utilitare, Hub, Zona CPU, Turnul Memoriei
// =============================================================
(function () {
  const G = window.G;
  const V3 = THREE.Vector3;
  const W = G.W = {};

  // ---------- Utilitare de construcție ----------
  W.island = function (cx, cz, w, d, color, rock) {
    G.box(cx, -2, cz, w, 2, d, color);
    G.box(cx, -7, cz, w - 4, 5, d - 4, rock || 0x6b5a48, { solid: false, shadow: false });
    G.box(cx, -11, cz, w - 14, 4, d - 14, 0x54453a, { solid: false, shadow: false });
  };
  W.bridge = function (x1, z1, x2, z2, w, color) {
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, vert = x1 === x2;
    const lx = vert ? w : Math.abs(x2 - x1), lz = vert ? Math.abs(z2 - z1) : w;
    G.box(cx, -1.2, cz, lx, 1.2, lz, color || 0xa0703f);
    const rail = 0x7a5230;
    if (vert) { G.box(cx - w / 2 + 0.3, 0, cz, 0.6, 2, lz, rail); G.box(cx + w / 2 - 0.3, 0, cz, 0.6, 2, lz, rail); }
    else { G.box(cx, 0, cz - w / 2 + 0.3, lx, 2, 0.6, rail); G.box(cx, 0, cz + w / 2 - 0.3, lx, 2, 0.6, rail); }
  };
  W.tree = function (x, z, s = 1, y = 0) {
    G.box(x, y, z, 1.4 * s, 5 * s, 1.4 * s, 0x7c4a21);
    G.box(x, y + 5 * s - 0.5, z, 6 * s, 4 * s, 6 * s, 0x2fa84f);
    G.box(x, y + 8.5 * s, z, 3.4 * s, 2 * s, 3.4 * s, 0x3cc463);
  };
  W.info = function (key, x, y, z, radius) {
    const d = G.DATA.info[key];
    return G.addInteract({ pos: new V3(x, y, z), radius: radius || 6, prompt: 'Citește: ' + d.t, action: () => G.ui.info(d.t, d.b) });
  };

  // NPC: {name, x, y, z, rotY, shirt, pants, skin, gear, lines, quiz, buttons}
  W.npc = function (o) {
    const y = o.y || 0;
    const av = G.makeAvatar(o);
    av.group.position.set(o.x, y, o.z); av.group.rotation.y = o.rotY || 0;
    G.scene.add(av.group);
    const tag = G.label(o.name, { size: 6 }); tag.position.set(o.x, y + 6.8, o.z); G.scene.add(tag);
    const mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), new THREE.MeshLambertMaterial({ color: 0xffd43b, emissive: 0x806000 }));
    mark.position.set(o.x, y + 8, o.z); G.scene.add(mark);
    G.solids.push({ type: 'solid', h: 5, delta: new V3(), min: new V3(o.x - 1.2, y, o.z - 0.8), max: new V3(o.x + 1.2, y + 5.3, o.z + 0.8) });
    const base = o.rotY || 0, ph = Math.random() * 6;
    G.updaters.push((dt, t) => {
      mark.position.y = y + 8 + Math.sin(t * 2.5 + ph) * 0.3; mark.rotation.y += dt * 2;
      av.armL.rotation.x = Math.sin(t * 1.4 + ph) * 0.08; av.armR.rotation.x = -Math.sin(t * 1.4 + ph) * 0.08;
      const P = G.player, dx = P.pos.x - o.x, dz = P.pos.z - o.z;
      const want = (P.active && dx * dx + dz * dz < 200) ? Math.atan2(dx, dz) : base;
      let d = want - av.group.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      av.group.rotation.y += d * Math.min(1, dt * 4);
    });
    const it = G.addInteract({ pos: new V3(o.x, y, o.z), radius: 7, prompt: 'Vorbește cu ' + o.name, action: () => G.ui.talk(o) });
    return { avatar: av, interact: it, mark };
  };

  // Teleportor: platformă strălucitoare care te mută la dest
  W.teleporter = function (x, y, z, dest, title, color) {
    color = color || 0x22d3ee;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.4, 24), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.5 }));
    pad.position.set(x, y + 0.2, z); G.scene.add(pad);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 8, 32), new THREE.MeshBasicMaterial({ color }));
    ring.rotation.x = Math.PI / 2; G.scene.add(ring);
    G.updaters.push((dt, t) => { ring.position.set(x, y + 1 + ((t * 1.5) % 4), z); ring.material.opacity = 1; });
    const lab = G.label(title, { size: 7, color: '#a5f3fc' }); lab.position.set(x, y + 5.5, z); G.scene.add(lab);
    G.addTrigger(x, y, z, 3.4, 3, 3.4, () => {
      G.teleport(dest.x, dest.y, dest.z);
      if (dest.spawn) G.player.spawn.set(dest.x, dest.y, dest.z);
      G.sfx('teleport'); G.ui.chat('✨ Teleportat: ' + title, '#a5f3fc');
    });
  };

  // Checkpoint: zonă invizibilă deasupra unei platforme care setează punctul de respawn
  W.checkpoint = function (x, y, z, w, d, name, silent) {
    G.addTrigger(x, y, z, w, 5, d, () => {
      const S = G.player.spawn;
      if (Math.abs(S.x - x) + Math.abs(S.y - y) + Math.abs(S.z - z) < 0.5) return;
      S.set(x, y + 0.1, z);
      if (!silent) { G.ui.chat('✅ Checkpoint: ' + name, '#86efac'); G.sfx('check'); }
    });
  };

  // ---------- HUB ----------
  function buildHub() {
    W.island(0, 0, 64, 64, 0xd6dbe3);
    G.addZone('Piața Centrală', -32, 32, -32, 32, { spawn: new V3(0, 0.4, 14) });
    G.box(0, 0, 14, 6, 0.3, 6, 0x2dd4bf); // spawn
    // Piațeta Adei
    G.box(0, 0, -6, 14, 0.6, 14, 0x94a3b8);
    G.box(0, 0.6, -6, 10, 0.6, 10, 0xcbd5e1);
    G.sign('BYTELAND', 'Insula Calculatorului', 0, 10, -14, { w: 18, h: 6, post: false, border: '#facc15', titleColor: '#facc15', titleSize: 0.38 });
    W.npc({
      name: 'Ada Lovelace', x: 0, y: 1.2, z: -6, shirt: 0x7c3aed, pants: 0x4c1d95, skin: 0xf2c6a0, gear: { hat: 'wizard' }, hatColor: 0x5b21b6,
      lines: ['Bună! Eu sunt Ada Lovelace – am scris primul algoritm pentru o mașină de calcul, în 1843.',
        'Explorează cele 5 zone ale insulei, vorbește cu profesorii și adună insigne.',
        'Când ai toate cele 6 insigne de quiz, revino la mine pentru Examenul Final!'],
      quiz: 'final'
    });
    G.sign('Bine ai venit!', 'WASD / săgeți – mers\nSpațiu – săritură\nTrage cu mouse-ul – rotește camera\nRotița – zoom    E – interacțiune\nB – insignele tale',
      -16, 0, 12, { w: 9, h: 6, rotY: 0.7 });
    G.sign('Ce faci aici?', 'Vorbește cu personajele (❗) pentru quiz-uri. Adună bytes 🪙 și cumpără obiecte de la magazin!',
      16, 0, 12, { w: 9, h: 6, rotY: -0.7, border: '#facc15', titleColor: '#facc15' });
    // Magazin
    G.box(22, 0, 4, 8, 2.2, 2.2, 0x8b5a2b);
    G.box(18.4, 0, 1.5, 0.5, 6, 0.5, 0x6b4423); G.box(25.6, 0, 1.5, 0.5, 6, 0.5, 0x6b4423);
    G.box(22, 6, 2.5, 9, 0.5, 5, 0xef4444, { solid: false });
    G.sign('MAGAZIN', null, 22, 6.6, 4.9, { w: 6, h: 1.6, post: false, bg: '#7f1d1d', border: '#fecaca', titleColor: '#fff', titleSize: 0.6 });
    W.npc({ name: 'Negustorul Bit', x: 22, z: 1.5, rotY: Math.PI, shirt: 0xf59e0b, pants: 0x78350f, gear: { hat: 'cap' }, lines: ['Salutare! Am obiecte rare pentru programatori adevărați.', 'Plătești cu bytes – îi găsești prin lume și primești când răspunzi corect.'], shop: true });
    // Indicatoare spre zone
    const sg = { w: 7, h: 3 };
    G.sign('↑ Zona CPU', 'Placa de bază', -7, 0.2, -28, sg);
    G.sign('Turnul Memoriei →', 'și Traseul Pipeline', 28, 0.2, 7, Object.assign({ rotY: -Math.PI / 2 }, sg));
    G.sign('↓ Zona Binară', 'Biți și becuri', 7, 0.2, 28, Object.assign({ rotY: Math.PI }, sg));
    G.sign('← Limbaje', 'și Laboratorul Logic', -28, 0.2, -7, Object.assign({ rotY: Math.PI / 2 }, sg));
    [[-25, -25], [25, -25], [-25, 25], [25, 25]].forEach(([x, z]) => W.tree(x, z));
    G.coinLine('hub', -6, 0, 20, 6, 0, 20, 4);
    G.coin('hub_tree', 25, 11, -25);
    // poduri spre zone
    W.bridge(0, -32, 0, -62, 8); W.bridge(32, 0, 62, 0, 8); W.bridge(0, 32, 0, 65, 8); W.bridge(-32, 0, -62, 0, 8);
  }

  // ---------- ZONA CPU (placa de bază) ----------
  function buildCPU() {
    const cz = -90;
    W.island(0, cz, 76, 56, 0x1d6b45, 0x3f4a3a);
    G.addZone('Zona CPU – Placa de bază', -38, 38, -118, -62, { spawn: new V3(0, 0.1, -66) });
    // trasee aurii (magistrale) pe placă
    const trace = (x, z, w, d) => G.box(x, 0, z, w, 0.06, d, 0xf5c542, { solid: false, shadow: false, tex: false });
    trace(0, -80, 1.2, 22); trace(-11, -80, 22, 1.2); trace(11, -80, 22, 1.2);
    trace(-11, -102, 22, 1.2); trace(11, -102, 22, 1.2); trace(-22, -91, 1.2, 22); trace(22, -91, 1.2, 22);
    for (let i = -3; i <= 3; i++) trace(i * 1.6 - 26, -91, 0.3, 30);
    // CPU
    G.box(0, 0, -95, 16, 2.5, 16, 0x2b2b2b);
    G.box(0, 2.5, -95, 12, 0.6, 12, 0xc0c4cc);
    for (let i = -7; i <= 7; i += 1.4) { trace(i, -86.6, 0.4, 0.8); trace(i, -103.4, 0.4, 0.8); trace(-8.4, -95 + i, 0.8, 0.4); trace(8.4, -95 + i, 0.8, 0.4); }
    G.sign('CPU', 'Procesorul', 0, 3.6, -95, { w: 7, h: 3.5, post: false, bg: '#111827', border: '#e5e7eb', titleColor: '#e5e7eb' });
    W.info('cpu', 0, 0, -86);
    G.coinLine('cpu_top', -4, 3.1, -95, 4, 3.1, -95, 3);
    // ALU și UC
    G.box(-18, 0, -78, 9, 5, 6, 0xdc2626); G.sign('ALU', '+ − × AND OR', -18, 5.2, -75, { w: 6, h: 3, post: false, border: '#fca5a5', titleColor: '#fecaca' });
    W.info('alu', -18, 0, -74);
    G.box(18, 0, -78, 9, 5, 6, 0x2563eb); G.sign('UC', 'Unitatea de Control', 18, 5.2, -75, { w: 6, h: 3, post: false, border: '#93c5fd', titleColor: '#dbeafe' });
    W.info('cu', 18, 0, -74);
    // Registre
    ['AX', 'BX', 'CX', 'PC'].forEach((r, i) => {
      G.box(-24 + i * 4, 0, -104, 3, 3 + i * 0.01, 3, 0xa855f7);
      G.sign(r, null, -24 + i * 4, 3.2, -102.4, { w: 2.6, h: 1.3, post: false, bg: '#3b0764', border: '#e9d5ff', titleColor: '#fff', titleSize: 0.7 });
    });
    G.sign('Registre', 'Memoria ultra-rapidă din CPU', -18, 0.2, -98, { w: 7, h: 3 });
    W.info('reg', -18, 0, -100);
    // Ceas (oscilator) cu lumină pulsantă
    const clk = G.box(18, 0, -104, 6, 2.2, 3.4, 0xd1d5db, { material: new THREE.MeshLambertMaterial({ color: 0xd1d5db, emissive: 0x22c55e, emissiveIntensity: 0 }) });
    G.updaters.push((dt, t) => { clk.material.emissiveIntensity = (Math.sin(t * 6) > 0) ? 0.45 : 0; });
    G.sign('Ceas', '3.0 GHz – tic, tac!', 18, 0.2, -98, { w: 7, h: 3 });
    W.info('clock', 18, 0, -100);
    // RAM: plăcuțe
    for (let i = 0; i < 3; i++) {
      G.box(-33 + i * 3, 0, -91, 1, 4, 22, 0x15803d);
      for (let k = 0; k < 4; k++) G.box(-33 + i * 3 + 0.6, 1, -100 + k * 6, 0.25, 2.2, 3.4, 0x111827, { solid: false });
    }
    G.sign('RAM', '16 GB', -29.5, 4.4, -78, { w: 5, h: 2.4, post: false, border: '#86efac', titleColor: '#bbf7d0' });
    W.info('ram', -28, 0, -80, 7);
    // GPU
    G.box(30, 0, -92, 7, 3.4, 16, 0x1f2937);
    [-97, -87].forEach(z => {
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.3, 20), G.mat(0x4b5563, false));
      fan.position.set(30, 3.6, z); G.scene.add(fan);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 0.7), G.mat(0x9ca3af, false));
      blade.position.set(30, 3.85, z); G.scene.add(blade);
      G.updaters.push(dt => { blade.rotation.y += dt * 9; });
    });
    G.sign('GPU', 'Placa video', 30, 4.2, -82.5, { w: 5, h: 2.4, post: false, border: '#fca5a5', titleColor: '#fecaca' });
    W.info('gpu', 30, 0, -80, 7);
    // SSD
    G.box(28, 0, -110, 8, 0.8, 4, 0x0f172a); G.sign('SSD', '1 TB', 28, 0.8, -108, { w: 4, h: 1.6, post: false });
    W.info('ssd', 28, 0, -107);
    W.info('bus', 0, 0, -72);
    // Profesorul Neumann
    G.sign('Arhitectura von Neumann', 'CPU (ALU + UC + registre) ⇄ magistrale ⇄ memorie comună pentru date și program ⇄ intrări/ieșiri',
      -9, 0.2, -66, { w: 10, h: 5 });
    W.info('vn', -9, 0, -67);
    W.npc({
      name: 'Prof. Neumann', x: 9, z: -68, shirt: 0x334155, pants: 0x1e293b, skin: 0xf1c27d, gear: { glasses: true },
      lines: ['Bun venit pe placa de bază! Tot ce vezi aici e un calculator „la scară mare”.',
        'Apasă E lângă fiecare componentă (CPU, ALU, UC, RAM, GPU...) ca să afli ce face.',
        'Apoi arată-mi ce ai învățat!'],
      quiz: 'cpu'
    });
    G.coinLine('cpu_a', -10, 0, -110, 10, 0, -110, 5);
    G.coin('cpu_gpu', 30, 3.8, -92); G.coin('cpu_alu', -18, 5, -78); G.coin('cpu_uc', 18, 5, -78);
  }

  // ---------- TURNUL MEMORIEI ----------
  function buildMemory() {
    const cx = 90, cz = 0;
    W.island(cx, cz, 56, 56, 0x5b4bb7, 0x4a3f6b);
    G.addZone('Turnul Memoriei', 62, 118, -28, 28, { spawn: new V3(66, 0.1, 0) });
    G.box(cx, 0, cz, 8, 60, 8, 0x3b3561);
    G.box(cx, 59, cz, 17, 1, 17, 0xf43f5e); // vârful: registre
    // platane de HDD la bază
    for (let i = 0; i < 3; i++) {
      const disk = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.25, 32), new THREE.MeshLambertMaterial({ color: 0xd1d5db, emissive: 0x111111 }));
      disk.position.set(cx - 16, 1 + i * 0.9, cz + 16); G.scene.add(disk);
    }
    G.box(cx - 16, 0, cz + 16, 8, 0.8, 8, 0x374151);
    G.sign('Turnul Memoriei', 'Urcă de la DISC până la REGISTRE. Sus memoria e mai mică, dar mult mai rapidă!', 70, 0.2, -8, { w: 9, h: 5, rotY: -Math.PI / 2 });
    W.info('t_disk', cx - 16, 0, cz + 11);

    const tiers = [
      { key: 't_ram', name: 'RAM', color: 0x22c55e }, { key: 't_l3', name: 'Cache L3', color: 0x06b6d4 },
      { key: 't_l2', name: 'Cache L2', color: 0x3b82f6 }, { key: 't_l1', name: 'Cache L1', color: 0x8b5cf6 },
      { key: 't_reg', name: 'Registre', color: 0xf43f5e }
    ];
    const R = 11.5; let ang = Math.PI; // pornește din partea dinspre hub
    const at = a => [cx + Math.cos(a) * R, cz + Math.sin(a) * R];
    let coinN = 0;
    tiers.forEach((tier, k) => {
      const base = 12 * k;
      for (let j = 1; j <= 4; j++) {
        ang += 0.56;
        const [x, z] = at(ang);
        G.box(x, base + 2.4 * j - 1, z, 4.4, 1, 4.4, 0x9ca3af);
        if (j === 2) G.coin('mem' + (coinN++), x, base + 2.4 * j, z);
      }
      ang += 0.7;
      const [x, z] = at(ang), top = 12 * (k + 1);
      G.box(x, top - 1, z, 7, 1, 7, tier.color);
      const rot = Math.atan2(x - cx, z - cz);
      G.sign(tier.name, null, x - Math.sin(rot) * 2.6, top + 0.2, z - Math.cos(rot) * 2.6, { w: 5, h: 2, rotY: rot, titleSize: 0.55, post: false });
      W.checkpoint(x, top, z, 7, 7, tier.name);
      W.info(tier.key, x, top, z, 5);
      ang += 0.7;
    });
    // vârf
    G.addTrigger(cx, 60, cz, 17, 6, 17, () => G.awardBadge('climb'));
    W.checkpoint(cx, 60, cz, 17, 17, 'Vârful turnului', true);
    W.npc({
      name: 'Doamna Cache', x: cx + 3, y: 60, z: cz - 3, rotY: -Math.PI / 2, shirt: 0xf43f5e, pants: 0x881337, skin: 0xe0ac69,
      lines: ['Felicitări, ai urcat toată ierarhia memoriei!', 'Ai observat? Cu cât urcai, platformele erau mai mici – exact ca memoriile: mai rapide, dar mai mici.', 'Hai să vedem ce ai reținut... în cache!'],
      quiz: 'mem'
    });
    W.teleporter(cx - 4, 60, cz + 4, { x: 70, y: 0.2, z: 6, spawn: true }, 'Coborâre rapidă', 0xf472b6);
    G.coin('mem_top', cx + 5, 60, cz + 5);
    W.bridge(90, 28, 90, 48, 8); // spre traseul Pipeline
  }

  // ---------- Marea de Date + decor ----------
  function buildSea() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const c = cv.getContext('2d'); c.fillStyle = '#1d4ed8'; c.fillRect(0, 0, 128, 128);
    c.fillStyle = 'rgba(147,197,253,0.35)'; c.font = '700 22px Consolas, monospace';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) c.fillText(Math.random() < 0.5 ? '0' : '1', i * 22 + 4, j * 22 + 20);
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(120, 120);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ map: tex, transparent: true, opacity: 0.92 }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -13; G.scene.add(sea);
    G.updaters.push(dt => { tex.offset.x += dt * 0.01; tex.offset.y += dt * 0.006; });
    // cuburi 0/1 plutitoare, dar nu deasupra insulelor sau a traseului
    const busy = [[-45, 45, -45, 45], [-50, 50, -128, -52], [52, 128, -40, 40], [-42, 42, 55, 125], [-128, -52, -128, 42], [60, 120, 40, 270]];
    for (let i = 0, n = 0; n < 40 && i < 400; i++) {
      const a = Math.random() * Math.PI * 2, r = G.rand(60, 280), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (busy.some(([x1, x2, z1, z2]) => x > x1 && x < x2 && z > z1 && z < z2)) continue;
      G.bitCube(x, G.rand(6, 45), z, G.rand(1.5, 4)); n++;
    }
    // nori din blocuri
    for (let i = 0; i < 14; i++) {
      const x = G.rand(-250, 250), z = G.rand(-250, 250), y = G.rand(70, 110);
      const n = 2 + Math.floor(Math.random() * 3);
      for (let k = 0; k < n; k++) G.box(x + k * 7, y + (k % 2), z + (k % 2) * 3, 10, 3, 7, 0xffffff, { solid: false, shadow: false, tex: false });
    }
  }

  G.buildWorld1 = function () { buildHub(); buildCPU(); buildMemory(); buildSea(); };
})();
