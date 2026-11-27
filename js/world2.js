// =============================================================
//  ByteLand – lumea (partea 2): Zona Binară, Limbaje, Laborator Logic, Pipeline
// =============================================================
(function () {
  const G = window.G;
  const V3 = THREE.Vector3;
  const hex = n => '#' + n.toString(16).padStart(6, '0');

  // ---------- ZONA BINARĂ ----------
  function buildBinary() {
    const W = G.W;
    W.island(0, 90, 64, 50, 0x1e293b, 0x334155);
    G.addZone('Zona Binară', -32, 32, 65, 115, { spawn: new V3(0, 0.1, 68) });
    G.box(0, 0, 111, 46, 10, 2, 0x0f172a);
    const vals = [128, 64, 32, 16, 8, 4, 2, 1], bits = [0, 0, 0, 0, 0, 0, 0, 0], lamps = [];
    const display = G.sign('Țintă', '', 0, 10.2, 109.9, { w: 16, h: 4.6, post: false, rotY: Math.PI, bg: '#020617', border: '#22d3ee', titleColor: '#facc15', mono: true, align: 'center' });
    const value = () => bits.reduce((s, b, i) => s + b * vals[i], 0);
    const newTarget = () => {
      const n = G.state.binSolved || 0;
      return n < 1 ? 1 + Math.floor(Math.random() * 15) : n < 2 ? 16 + Math.floor(Math.random() * 48) : 64 + Math.floor(Math.random() * 192);
    };
    let target = newTarget(), locked = false;
    function refresh() {
      bits.forEach((b, i) => { lamps[i].color.setHex(b ? 0xfde047 : 0x334155); lamps[i].emissive.setHex(b ? 0xb45309 : 0x000000); });
      const v = value();
      display.set('Țintă: ' + target, 'Biți: ' + bits.join('') + '\nValoare: ' + v + (v === target ? '  ✔' : ''));
    }
    function toggle(i) {
      if (locked) return;
      bits[i] ^= 1; G.sfx('click'); refresh();
      if (value() !== target) return;
      locked = true; G.sfx('win');
      G.state.binSolved = (G.state.binSolved || 0) + 1;
      G.addBytes(10);
      G.ui.chat(`💡 Corect! ${target} = ${bits.join('')}₂  (${Math.min(3, G.state.binSolved)}/3)`, '#fde047');
      if (G.state.binSolved >= 3) G.awardBadge('binPuzzle');
      G.save();
      setTimeout(() => { bits.fill(0); target = newTarget(); locked = false; refresh(); }, 1800);
    }
    vals.forEach((v, i) => {
      const x = 17.5 - i * 5; // jucătorul privește spre +z, deci 128 apare în stânga
      const mat = new THREE.MeshLambertMaterial({ color: 0x334155 });
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, 0.8), mat);
      lamp.position.set(x, 4.5, 109.6); G.scene.add(lamp); lamps.push(mat);
      G.sign(String(v), null, x, 6.6, 109.95, { w: 3.2, h: 1.4, post: false, rotY: Math.PI, titleSize: 0.7, border: '#22d3ee', titleColor: '#fff' });
      G.box(x, 0, 104, 2.6, 0.5, 2.6, 0x0ea5e9);
      G.addInteract({ pos: new V3(x, 0, 104), radius: 2.6, prompt: 'Comută bitul de valoare ' + v, action: () => toggle(i) });
    });
    refresh();
    W.info('binwall', 0, 0, 99, 4);
    G.sign('Binar → Zecimal', '0001 = 1\n0010 = 2\n0100 = 4\n1000 = 8\n1010 = 10\n1111 = 15', -26, 0.2, 90, { w: 7, h: 6, rotY: Math.PI / 2, mono: true, align: 'center' });
    G.sign('Hexazecimal', '0–9, apoi A=10 B=11 C=12 D=13 E=14 F=15\n0xFF = 255\n0x1A = 26\n1 cifră hexa = 4 biți', 26, 0.2, 90, { w: 7, h: 6, rotY: -Math.PI / 2 });
    W.npc({
      name: 'Bitu', x: -12, z: 72, shirt: 0x0ea5e9, pants: 0x0c4a6e, skin: 0xffd29a,
      lines: ['Salut! Eu sunt Bitu și vorbesc doar în 0 și 1. Glumesc... cam.', 'Calculatoarele folosesc baza 2 pentru că un tranzistor are două stări: închis (0) și deschis (1).', 'Încearcă zidul cu becuri din spatele meu, apoi dă quiz-ul!'],
      quiz: 'bin'
    });
    // trambulină spre o platformă secretă
    G.box(26, 0, 74, 4, 0.5, 4, 0xa3e635, { type: 'bounce', emissive: 0x2d4a00 });
    G.sign('Trambulină!', 'Sari pe ea ↑', 20, 0, 70, { w: 4, h: 2.2, rotY: Math.PI });
    G.box(26, 12, 83, 6, 1, 6, 0x22d3ee);
    G.coinLine('bin_sky', 24, 13, 83, 28, 13, 83, 3);
    G.coinLine('bin_a', -20, 0, 80, -20, 0, 100, 4);
  }

  // ---------- ORAȘUL LIMBAJELOR ----------
  function buildLangs() {
    const W = G.W;
    W.island(-90, 0, 56, 64, 0xe9b872, 0x7a5a3a);
    G.addZone('Orașul Limbajelor', -118, -62, -32, 32, { spawn: new V3(-66, 0.1, 0) });
    const spots = [[-80, -14], [-95, -14], [-110, -14], [-80, 14], [-95, 14], [-110, 14]];
    G.DATA.langs.forEach((L, i) => {
      const [x, z] = spots[i];
      G.box(x, 0, z, 6, 1.6, 6, L.color);
      G.box(x, 1.6, z, 4.4, 0.5, 4.4, 0xf8fafc);
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const c = cv.getContext('2d');
      c.fillStyle = hex(L.color); c.fillRect(0, 0, 128, 128);
      c.strokeStyle = hex(L.accent); c.lineWidth = 8; c.strokeRect(6, 6, 116, 116);
      let fs = 52; c.font = `800 ${fs}px Fredoka, sans-serif`;
      while (c.measureText(L.name).width > 108) { fs -= 2; c.font = `800 ${fs}px Fredoka, sans-serif`; }
      c.fillStyle = hex(L.accent); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L.name, 64, 68);
      const cube = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cv) }));
      cube.position.set(x, 5, z); cube.castShadow = true; G.scene.add(cube);
      G.updaters.push((dt, t) => { cube.rotation.y += dt * 0.8; cube.position.y = 5 + Math.sin(t * 1.5 + i) * 0.4; });
      const lab = G.label(L.name, { size: 6 }); lab.position.set(x, 8.2, z); G.scene.add(lab);
      G.addInteract({ pos: new V3(x, 0, z), radius: 5.5, prompt: 'Despre ' + L.name, action: () => G.ui.langCard(L) });
      G.coin('lang_' + L.id, x, 2.1, z + 4.5);
    });
    G.sign('Niveluri de limbaje', 'Nivel înalt: Python, Java, JavaScript\nNivel mediu: C, C++\nNivel jos: Assembly\nCod mașină: 10110000 00000101', -66, 0.2, 11, { w: 8, h: 5, rotY: Math.PI / 2 });
    G.sign('De la cod la CPU', 'Cod sursă → Compilator / Interpretor → Cod mașină → Procesor', -66, 0.2, -11, { w: 8, h: 5, rotY: Math.PI / 2, border: '#facc15', titleColor: '#facc15' });
    // terminal
    G.box(-72, 0, -26, 6, 1.2, 3, 0x374151);
    G.box(-72, 1.2, -26.6, 5, 3.6, 0.6, 0x111827);
    G.sign(null, '> print("Salut!")\nSalut!\n> _', -72, 1.55, -26.25, { w: 4.4, h: 2.9, post: false, bg: '#022c22', border: '#22c55e', fg: '#4ade80', mono: true });
    W.npc({
      name: 'Terminalul', x: -70, z: -19, rotY: Math.PI / 2, shirt: 0x111827, pants: 0x14532d, skin: 0xc68642, gear: { glasses: true },
      lines: ['> Salut, utilizatorule! Eu traduc ce scrii tu în limbajul procesorului.', '> Fiecare limbaj are stilul lui. Apasă E la standuri și citește exemplele de cod.', '> Apoi îți arăt bucăți de cod – tu ghicești limbajul!'],
      quiz: 'lang'
    });
    W.tree(-112, 28, 0.8); W.tree(-112, -28, 0.8);
    W.bridge(-90, -32, -90, -62, 8);
  }

  // ---------- LABORATORUL LOGIC ----------
  function buildLogic() {
    const W = G.W;
    W.island(-90, -90, 56, 56, 0x3f3f46, 0x52525b);
    G.addZone('Laboratorul Logic', -118, -62, -118, -62, { spawn: new V3(-90, 0.1, -66) });
    G.box(-107, 0, -104, 22, 9, 1.5, 0x27272a); G.box(-73, 0, -104, 22, 9, 1.5, 0x27272a);
    const door = G.box(-90, 0, -104, 12, 9, 1.5, 0xdc2626);
    const doorSolid = door.userData.solid;
    G.sign('UȘA LOGICĂ', 'Se deschide când IEȘIREA = 1', -90, 9.2, -103.1, { w: 10, h: 3, post: false, border: '#fca5a5', titleColor: '#fecaca' });

    const sig = { A: 0, B: 0, C: 1, X: 0, N: 0, O: 0 }; // C pornește pe 1 – ca puzzle-ul să ceară gândire
    const mats = {};
    Object.keys(sig).forEach(k => { mats[k] = new THREE.MeshLambertMaterial({ color: 0x52525b }); });
    const wire = (k, x, z, w, d) => G.box(x, 0, z, w, 0.08, d, 0, { solid: false, shadow: false, material: mats[k] });
    wire('A', -100, -80, 0.7, 8); wire('B', -96, -80, 0.7, 8); wire('C', -78, -80, 0.7, 8);
    wire('X', -98, -92, 0.7, 8); wire('X', -95.5, -96, 5, 0.7);
    wire('N', -78, -92, 0.7, 8); wire('N', -82.5, -96, 9, 0.7);
    wire('O', -90, -100.4, 0.7, 6);
    const gate = (name, x, z, w, color) => {
      G.box(x, 0, z, w, 2.4, 3.4, color);
      G.sign(name, null, x, 2.5, z + 1.75, { w: w - 0.4, h: 1.5, post: false, titleSize: 0.7, bg: '#18181b', border: '#fde047', titleColor: '#fde047' });
    };
    gate('XOR', -98, -86, 6, 0x7c3aed); gate('NOT', -78, -86, 4, 0x0891b2); gate('AND', -90, -96, 6, 0xea580c);

    const display = G.sign('Circuitul', '', -108, 0.2, -70, { w: 9, h: 5.5, rotY: 0.35, mono: true, align: 'center', border: '#fde047', titleColor: '#fde047' });
    let opened = false;
    function evaluate() {
      sig.X = sig.A ^ sig.B; sig.N = 1 - sig.C; sig.O = sig.X & sig.N;
      Object.keys(sig).forEach(k => { mats[k].color.setHex(sig[k] ? 0xfde047 : 0x52525b); mats[k].emissive.setHex(sig[k] ? 0x8a6d00 : 0); });
      display.set('(A XOR B) AND (NOT C)', `A=${sig.A}  B=${sig.B}  C=${sig.C}\nA XOR B = ${sig.X}\nNOT C = ${sig.N}\nIEȘIRE = ${sig.O}`);
      if (sig.O && !opened) {
        opened = true; doorSolid.disabled = true;
        G.sfx('door'); G.ui.chat('🚪 IEȘIREA este 1 – ușa logică se deschide!', '#fde047');
      }
    }
    G.updaters.push(dt => { if (opened && door.position.y > -5) door.position.y -= dt * 5; });
    [['A', -100], ['B', -96], ['C', -78]].forEach(([k, x]) => {
      G.box(x, 0, -75, 2.4, 1, 2.4, 0x71717a);
      const lever = new THREE.Group(); lever.position.set(x, 1, -75); G.scene.add(lever);
      const stick = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.2, 0.4), G.mat(0xe4e4e7, false)); stick.position.y = 1.1; lever.add(stick);
      const knob = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), mats[k]); knob.position.y = 2.3; lever.add(knob);
      lever.rotation.x = sig[k] ? -0.6 : 0.6;
      const lab = G.label(k, { size: 5, color: '#fde047' }); lab.position.set(x, 4.6, -75); G.scene.add(lab);
      G.addInteract({
        pos: new V3(x, 0, -75), radius: 3.2, prompt: 'Comută întrerupătorul ' + k,
        action: () => { sig[k] ^= 1; lever.rotation.x = sig[k] ? -0.6 : 0.6; G.sfx('click'); evaluate(); }
      });
    });
    evaluate();
    W.info('gates', -88, 0, -70, 4);
    G.sign('Tabele de adevăr', 'AND: 1 doar dacă ambele sunt 1\nOR: 1 dacă măcar una e 1\nXOR: 1 dacă sunt diferite\nNOT: inversează bitul', -114, 0.2, -86, { w: 7, h: 5.5, rotY: Math.PI / 2 });
    W.npc({
      name: 'George Boole', x: -74, z: -70, rotY: Math.PI, shirt: 0x1f2937, pants: 0x111827, skin: 0xf1c27d,
      lines: ['Bună ziua! În 1847 am inventat o algebră cu doar două valori: adevărat și fals.', 'Azi, fiecare procesor este făcut din miliarde de porți logice care folosesc algebra mea.', 'Pune întrerupătoarele A, B și C astfel încât ușa să se deschidă. Sau răspunde la quiz-ul meu!'],
      quiz: 'logic'
    });
    // camera comorii
    G.box(-90, 0, -112, 4, 2, 3, 0xb45309); G.box(-90, 2, -112, 4.2, 0.8, 3.2, 0xfacc15);
    G.addTrigger(-90, 0, -112, 7, 4, 6, () => G.awardBadge('logicDoor'));
    G.coinLine('logic_t', -100, 0, -114, -80, 0, -114, 5);
    G.coin('logic_g', -98, 2.4, -86);
  }

  // ---------- TRASEUL PIPELINE (obby) ----------
  function buildObby() {
    const W = G.W;
    G.addZone('Traseul Pipeline', 68, 112, 48, 262);
    G.box(90, -1, 55, 14, 1, 14, 0x64748b);
    W.checkpoint(90, 0, 55, 14, 14, 'Start Pipeline');
    G.sign('TRASEUL PIPELINE', 'IF → ID → EX → MEM → WB\nEvită blocurile roșii BUG!', 84, 0, 59, { w: 9, h: 5, rotY: Math.PI * 0.85 });
    W.info('obby', 96, 0, 52, 4);
    const P = (x, y, z, s, color) => G.box(x, y - 1, z, s, 1, s, color || 0x94a3b8);
    const stage = (name, sub, x, y, z) => {
      P(x, y, z, 8, 0x22c55e);
      W.checkpoint(x, y, z, 8, 8, name);
      G.sign(name, sub, x, y + 6, z + 3.6, { w: 9, h: 3.6, post: false, rotY: Math.PI, border: '#86efac', titleColor: '#bbf7d0' });
    };
    const bug = (x, y, z, w, h, d) => {
      const m = G.box(x, y, z, w, h, d, 0xef4444, { type: 'kill', emissive: 0x7f1d1d });
      G.updaters.push((dt, t) => { m.material.emissiveIntensity = 0.6 + Math.sin(t * 5) * 0.4; });
    };
    const mover = (x, y, z, s, amp, speed, phase) => {
      const m = G.box(x, y - 1, z, s, 1, s, 0x38bdf8); const sd = m.userData.solid; const prev = new V3();
      G.updaters.push((dt, t) => { prev.copy(m.position); m.position.x = x + Math.sin(t * speed + phase) * amp; sd.delta.subVectors(m.position, prev); G.refreshSolid(sd); });
    };
    // → IF
    P(90, 0, 66, 4); P(90, 1, 73, 4); P(90, 2, 80, 4);
    G.coin('ob1', 90, 1, 73);
    stage('IF – Fetch', 'Adu instrucțiunea din memorie', 90, 3, 90);
    // → ID: bârnă cu bug-uri
    G.box(90, 2, 105, 3, 1, 22, 0x94a3b8);
    bug(90, 3, 100, 3, 1.2, 1); bug(90, 3, 107, 3, 1.2, 1);
    G.coin('ob2', 90, 3, 103.5); G.coin('ob3', 90, 3, 111);
    stage('ID – Decode', 'Află ce operație trebuie făcută', 90, 3, 120);
    // → EX: platforme mobile
    mover(90, 3, 132, 6, 6, 1.4, 0); mover(90, 3, 144, 6, 6, 1.4, Math.PI);
    G.coin('ob4', 90, 4.5, 138);
    stage('EX – Execute', 'ALU calculează rezultatul', 90, 3, 156);
    // → MEM: scară în zig-zag
    P(86, 5.5, 166, 4); P(94, 8, 172, 4); P(86, 10.5, 178, 4); P(94, 13, 184, 4);
    bug(86, 10.5, 180.4, 4, 0.8, 0.6);
    G.coin('ob5', 94, 8, 172); G.coin('ob6', 94, 13, 184);
    stage('MEM – Memory', 'Citește / scrie în memorie', 90, 15, 194);
    // → WB: trambulină și coborâre
    G.box(90, 14.5, 202, 4, 1, 4, 0xa3e635, { type: 'bounce', emissive: 0x2d4a00 });
    P(90, 27, 214, 6); G.coin('ob7', 90, 27, 214);
    P(90, 25.5, 222, 2.6); P(91, 24, 229, 2.6); P(89, 22.5, 236, 2.6);
    G.coin('ob8', 91, 24, 229);
    // WB – final
    G.box(90, 21, 246, 12, 1, 12, 0xfacc15);
    W.checkpoint(90, 22, 246, 12, 12, 'WB – Write Back');
    G.sign('WB – Write Back', 'Rezultatul ajunge în registru. FINAL!', 90, 28, 251.6, { w: 10, h: 3.6, post: false, rotY: Math.PI, border: '#fde047', titleColor: '#fde047' });
    G.addTrigger(90, 22, 246, 12, 5, 12, () => G.awardBadge('obby'));
    const gold = new THREE.MeshLambertMaterial({ color: 0xffc928, emissive: 0x553300 });
    G.box(90, 22, 250, 2, 1, 2, 0, { material: gold }); G.box(90, 23, 250, 0.8, 1.5, 0.8, 0, { material: gold, solid: false });
    G.box(90, 24.5, 250, 2.6, 2, 2.6, 0, { material: gold, solid: false });
    W.npc({
      name: 'Inginera Pipeline', x: 94.5, y: 22, z: 248, rotY: Math.PI, shirt: 0x16a34a, pants: 0x14532d, skin: 0x8d5524, gear: { hat: 'cap' },
      lines: ['Bravo! Ai trecut prin toate cele 5 etape ale unui pipeline clasic.', 'Un procesor real face asta pentru mai multe instrucțiuni simultan: când una e în EX, următoarea e în ID, iar alta în IF.', 'Ești gata pentru quiz?'],
      quiz: 'pipe'
    });
    W.teleporter(85, 22, 250, { x: 0, y: 0.5, z: 14, spawn: true }, 'Înapoi în Piață', 0x22d3ee);
  }

  G.buildWorld2 = function () { buildBinary(); buildLangs(); buildLogic(); buildObby(); };
})();
