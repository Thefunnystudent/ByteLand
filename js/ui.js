// =============================================================
//  ByteLand – interfață: salvare, sunete, chat, dialoguri, quiz, magazin
// =============================================================
(function () {
  const G = window.G;
  const $ = s => document.querySelector(s);
  const ui = G.ui = {};

  // ---------- Salvare (localStorage, cu protecție) ----------
  const KEY = 'byteland-save-v1';
  G.state = { name: '', shirt: 0x2f80ed, pants: 0x253047, bytes: 0, badges: {}, collected: {}, owned: {}, perkOff: {}, equip: { hat: null, glasses: false }, binSolved: 0, muted: false };
  G.load = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) Object.assign(G.state, s); } catch (e) { /* stocare indisponibilă */ } };
  G.save = () => { try { localStorage.setItem(KEY, JSON.stringify(G.state)); } catch (e) { /* ignorăm */ } };
  G.resetSave = () => { try { localStorage.removeItem(KEY); } catch (e) { } location.reload(); };

  // ---------- Sunete (WebAudio, fără fișiere) ----------
  let ac = null;
  function tone(f, t, d, type, vol, f2) {
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + t;
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    g.gain.setValueAtTime(vol || 0.05, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
  }
  const SFX = {
    jump: () => tone(300, 0, 0.12, 'square', 0.03, 600),
    coin: () => { tone(988, 0, 0.07, 'square', 0.04); tone(1319, 0.07, 0.16, 'square', 0.04); },
    click: () => tone(620, 0, 0.05, 'square', 0.04),
    correct: () => { tone(523, 0, 0.1, 'triangle', 0.09); tone(659, 0.1, 0.1, 'triangle', 0.09); tone(784, 0.2, 0.2, 'triangle', 0.09); },
    wrong: () => tone(220, 0, 0.3, 'sawtooth', 0.05, 110),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.18, 'triangle', 0.09)),
    badge: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.25, 'square', 0.05)),
    hurt: () => tone(420, 0, 0.28, 'sawtooth', 0.05, 90),
    boing: () => tone(150, 0, 0.35, 'sine', 0.15, 700),
    teleport: () => tone(300, 0, 0.45, 'sine', 0.1, 1400),
    check: () => { tone(660, 0, 0.08, 'triangle', 0.08); tone(880, 0.08, 0.14, 'triangle', 0.08); },
    door: () => tone(110, 0, 0.7, 'sawtooth', 0.05, 55)
  };
  G.sfx = function (name) {
    if (G.state.muted || !SFX[name]) return;
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      SFX[name]();
    } catch (e) { /* fără sunet */ }
  };

  // ---------- Element helper ----------
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style') e.style.cssText = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(c => { if (c != null && c !== false) e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))); });
    return e;
  }
  ui.h = h;

  // ---------- HUD ----------
  ui.chat = function (msg, color) {
    const box = $('#chat');
    const line = h('div', { class: 'chat-line', style: color ? 'color:' + color : null }, msg);
    box.appendChild(line);
    while (box.children.length > 7) box.removeChild(box.firstChild);
    setTimeout(() => line.classList.add('old'), 14000);
  };
  ui.stats = function () {
    $('#st-name').textContent = G.state.name || 'Jucător';
    $('#st-bytes').textContent = G.state.bytes;
    $('#st-badges').textContent = Object.keys(G.state.badges).length + '/' + Object.keys(G.DATA.badges).length;
  };
  ui.bump = function () { const b = $('#st-bytes'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); };
  let bannerT = 0;
  ui.banner = function (text) {
    const b = $('#zone-banner'); b.textContent = text; b.classList.add('show');
    clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('show'), 2600);
  };
  ui.prompt = function (text) {
    const p = $('#prompt');
    if (!text) { p.classList.remove('show'); return; }
    $('#prompt-text').textContent = text; p.classList.add('show');
  };
  let toastT = 0;
  ui.toast = function (icon, title, sub) {
    const t = $('#toast'); t.innerHTML = '';
    t.append(h('div', { class: 'toast-icon' }, icon), h('div', { class: 'toast-title' }, title), h('div', { class: 'toast-sub' }, sub));
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3600);
  };

  G.addBytes = function (n) { G.state.bytes += n; ui.stats(); ui.bump(); G.save(); };
  G.awardBadge = function (id) {
    if (G.state.badges[id]) return;
    const b = G.DATA.badges[id]; if (!b) return;
    G.state.badges[id] = Date.now();
    G.state.bytes += b.reward;
    G.save(); ui.stats(); ui.bump();
    G.sfx('badge');
    ui.toast(b.icon, 'Insignă nouă: ' + b.name, '+' + b.reward + ' bytes');
    ui.chat(`🏅 ${G.state.name} a primit insigna „${b.name}”!`, '#facc15');
    const req = G.DATA.final.requires;
    if (req.includes(id) && req.every(r => G.state.badges[r]) && !G.state.badges.final)
      setTimeout(() => ui.chat('🎓 Ai toate insignele de quiz! Ada Lovelace te așteaptă în Piața Centrală pentru Examenul Final.', '#c4b5fd'), 1500);
  };

  // ---------- Fereastră modală ----------
  const modal = () => $('#modal'), card = () => $('#modal-card');
  ui.isOpen = () => !modal().classList.contains('hidden');
  ui.dialog = function ({ title, icon, text, body, buttons, wide }) {
    const c = card(); c.innerHTML = ''; c.className = 'card' + (wide ? ' wide' : '');
    c.append(h('div', { class: 'card-title' }, icon ? h('span', { class: 'card-icon' }, icon) : null, title));
    if (text) c.append(h('p', { class: 'card-text' }, text));
    if (body) c.append(body);
    if (buttons) c.append(h('div', { class: 'card-buttons' },
      buttons.map(([label, fn, cls, dis]) => h('button', { class: 'btn ' + (cls || ''), onclick: fn, disabled: !!dis }, label))));
    modal().classList.remove('hidden'); G.uiBlocking = true;
    const first = c.querySelector('.btn.primary'); if (first && !('ontouchstart' in window)) first.focus();
  };
  ui.close = function () { modal().classList.add('hidden'); card().innerHTML = ''; G.uiBlocking = !G.player.active; };
  ui.closeTop = function () { if (ui.isOpen()) ui.close(); };

  ui.info = (t, b) => ui.dialog({ title: t, icon: '📘', text: b, buttons: [['Am înțeles', ui.close, 'primary']] });

  ui.langCard = function (L) {
    const row = (k, v) => h('div', { class: 'kv' }, h('span', null, k), h('b', null, v));
    ui.dialog({
      title: L.name, icon: '💻', wide: true,
      body: h('div', null, row('Apărut în', L.year), row('Creator', L.author), row('Tip', L.kind), row('Folosit pentru', L.use),
        h('div', { class: 'code-label' }, 'Exemplu de cod:'), h('pre', { class: 'code' }, L.code)),
      buttons: [['Închide', ui.close, 'primary']]
    });
  };

  // ---------- Dialog cu NPC ----------
  ui.talk = function (o) {
    let i = 0;
    const page = () => {
      const btns = [];
      if (i < o.lines.length - 1) btns.push(['Mai departe ▸', () => { i++; page(); }, 'primary']);
      else {
        if (o.quiz) {
          const cfg = o.quiz === 'final' ? G.DATA.final : G.DATA.quizzes[o.quiz];
          btns.push([(G.state.badges[cfg.badge] ? '🔁 Reia: ' : '📝 ') + cfg.title, () => ui.quiz(o.quiz), 'primary']);
        }
        if (o.shop) btns.push(['🛒 Deschide magazinul', ui.shop, 'primary']);
        if (o.lines.length > 1) btns.push(['↺ De la capăt', () => { i = 0; page(); }]);
      }
      btns.push(['Pa!', ui.close, 'ghost']);
      ui.dialog({ title: o.name, icon: '💬', text: o.lines[i], buttons: btns });
    };
    page();
  };

  // ---------- Quiz ----------
  ui.quiz = function (id) {
    const isFinal = id === 'final';
    const cfg = isFinal ? G.DATA.final : G.DATA.quizzes[id];
    if (isFinal) {
      const miss = cfg.requires.filter(r => !G.state.badges[r]);
      if (miss.length) {
        ui.dialog({
          title: 'Examen blocat', icon: '🔒',
          text: `Ai ${cfg.requires.length - miss.length}/${cfg.requires.length} insigne de quiz. Îți mai lipsesc: ` + miss.map(r => G.DATA.badges[r].icon + ' ' + G.DATA.badges[r].name).join(', ') + '.',
          buttons: [['Am înțeles', ui.close, 'primary']]
        });
        return;
      }
    }
    const pool = isFinal ? Object.values(G.DATA.quizzes).flatMap(q => q.questions) : cfg.questions;
    const qs = G.shuffle(pool).slice(0, cfg.count);
    let i = 0, score = 0;
    const show = () => {
      const q = qs[i];
      const answers = G.shuffle(q.a.map((t, k) => ({ t, ok: k === 0 })));
      const fb = h('div', { class: 'feedback' });
      const next = h('button', { class: 'btn primary hidden', onclick: () => { i++; i < qs.length ? show() : result(); } }, i < qs.length - 1 ? 'Următoarea ▸' : 'Vezi rezultatul');
      const grid = h('div', { class: 'answers' });
      answers.forEach((a, k) => {
        const b = h('button', {
          class: 'answer', onclick: () => {
            grid.querySelectorAll('.answer').forEach((x, j) => { x.disabled = true; if (answers[j].ok) x.classList.add('right'); });
            if (a.ok) { score++; G.sfx('correct'); G.addBytes(2); fb.className = 'feedback ok'; fb.textContent = '✔ Corect! ' + q.ex; }
            else { b.classList.add('wrong'); G.sfx('wrong'); fb.className = 'feedback bad'; fb.textContent = '✘ Nu chiar. ' + q.ex; }
            next.classList.remove('hidden'); next.focus();
          }
        }, h('span', { class: 'akey' }, k + 1), a.t);
        grid.appendChild(b);
      });
      const prog = h('div', { class: 'progress' }, h('div', { style: `width:${(i / qs.length) * 100}%` }));
      ui.dialog({
        title: cfg.title, icon: isFinal ? '🎓' : '📝', wide: true,
        body: h('div', null, prog, h('div', { class: 'qnum' }, `Întrebarea ${i + 1} din ${qs.length}  •  Scor: ${score}`),
          h('p', { class: 'question' }, q.q), q.code ? h('pre', { class: 'code' }, q.code) : null, grid, fb, h('div', { class: 'card-buttons' }, next)),
        buttons: [['Renunță', ui.close, 'ghost']]
      });
    };
    const result = () => {
      const passed = score >= cfg.pass;
      ui.dialog({
        title: passed ? 'Felicitări!' : 'Aproape!', icon: passed ? '🏆' : '💪',
        text: `Ai răspuns corect la ${score} din ${qs.length} întrebări. ` + (passed ? 'Ai trecut quiz-ul!' : `Ai nevoie de cel puțin ${cfg.pass} răspunsuri corecte. Mai încearcă!`),
        buttons: passed ? [['Super!', ui.close, 'primary']] : [['🔁 Încearcă din nou', () => ui.quiz(id), 'primary'], ['Închide', ui.close, 'ghost']]
      });
      if (passed) { G.sfx('win'); setTimeout(() => G.awardBadge(cfg.badge), 300); }
    };
    show();
  };
  // Tastele 1–4 răspund la quiz
  window.addEventListener('keydown', e => {
    if (!ui.isOpen()) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 4) { const b = card().querySelectorAll('.answer')[n - 1]; if (b && !b.disabled) b.click(); }
  });

  // ---------- Magazin ----------
  G.applyGear = () => G.player.avatar && G.player.avatar.setGear({ hat: G.state.equip.hat, glasses: G.state.equip.glasses });
  ui.shop = function () {
    const S = G.state;
    const list = h('div', { class: 'shop' });
    G.DATA.shop.forEach(it => {
      const owned = !!S.owned[it.id];
      let label, fn, cls = 'btn', dis = false;
      if (!owned) { label = `Cumpără – ${it.price} B`; dis = S.bytes < it.price; cls += ' primary'; fn = () => { S.bytes -= it.price; S.owned[it.id] = true; if (it.slot === 'hat') S.equip.hat = it.id; if (it.slot === 'face') S.equip.glasses = true; G.sfx('coin'); G.save(); ui.stats(); G.applyGear(); ui.chat(`🛒 Ai cumpărat: ${it.name}`, '#fcd34d'); ui.shop(); }; }
      else if (it.slot === 'hat') { const on = S.equip.hat === it.id; label = on ? 'Scoate' : 'Echipează'; fn = () => { S.equip.hat = on ? null : it.id; G.save(); G.applyGear(); ui.shop(); }; }
      else if (it.slot === 'face') { label = S.equip.glasses ? 'Scoate' : 'Echipează'; fn = () => { S.equip.glasses = !S.equip.glasses; G.save(); G.applyGear(); ui.shop(); }; }
      else { const off = S.perkOff[it.id]; label = off ? 'Activează' : 'Activ ✔'; fn = () => { S.perkOff[it.id] = !off; G.save(); ui.shop(); }; }
      list.append(h('div', { class: 'shop-item' + (owned ? ' owned' : '') },
        h('span', { class: 'shop-icon' }, it.icon), h('div', { class: 'shop-name' }, it.name, h('small', null, owned ? 'Deținut' : it.price + ' bytes')),
        h('button', { class: cls, onclick: fn, disabled: dis }, label)));
    });
    ui.dialog({ title: 'Magazinul lui Bit', icon: '🛒', text: `Ai ${S.bytes} bytes.`, body: list, wide: true, buttons: [['Închide', ui.close, 'ghost']] });
  };

  // ---------- Insigne și ajutor ----------
  ui.badges = function () {
    const grid = h('div', { class: 'badges' });
    Object.entries(G.DATA.badges).forEach(([id, b]) => {
      const got = !!G.state.badges[id];
      grid.append(h('div', { class: 'badge' + (got ? ' got' : '') }, h('div', { class: 'badge-icon' }, got ? b.icon : '🔒'), h('b', null, b.name), h('small', null, b.desc)));
    });
    const total = G.coins.length, have = G.coins.filter(c => c.taken).length;
    ui.dialog({
      title: `Insigne ${Object.keys(G.state.badges).length}/${Object.keys(G.DATA.badges).length}`, icon: '🏅', wide: true,
      text: `Bytes găsiți în lume: ${have}/${total}`, body: grid, buttons: [['Închide', ui.close, 'primary']]
    });
  };
  ui.toggleBadges = () => { if (ui.isOpen()) ui.close(); else ui.badges(); };
  ui.help = function () {
    const li = (k, v) => h('div', { class: 'kv' }, h('span', null, k), h('b', null, v));
    ui.dialog({
      title: 'Cum se joacă', icon: '❓', wide: true,
      body: h('div', null,
        li('Mers', 'W A S D sau săgețile'), li('Săritură', 'Spațiu'), li('Cameră', 'Trage cu mouse-ul / degetul'),
        li('Zoom', 'Rotița mouse-ului'), li('Interacțiune', 'E (sau butonul E pe telefon)'), li('Insigne', 'B'), li('Răspuns rapid la quiz', 'Tastele 1–4'),
        h('p', { class: 'card-text' }, 'Scop: vizitează cele 5 zone, citește panourile, rezolvă puzzle-urile, treci quiz-urile și câștigă toate cele 12 insigne. Progresul se salvează automat în browser.')),
      buttons: [['Înapoi la joc', ui.close, 'primary'], ['Șterge progresul', () => ui.dialog({
        title: 'Sigur?', icon: '⚠️', text: 'Se vor șterge toate insignele, bytes și obiectele cumpărate. Nu se poate anula.',
        buttons: [['Da, șterge tot', G.resetSave, 'danger'], ['Nu', ui.help, 'ghost']]
      }), 'ghost']]
    });
  };

  // ---------- Ecranul de start ----------
  const SHIRTS = [0x2f80ed, 0xe53935, 0x22c55e, 0xf59e0b, 0x8b5cf6, 0xec4899, 0x14b8a6, 0x111827];
  const PANTS = [0x253047, 0x1e3a8a, 0x3f3f46, 0x7c2d12];
  ui.initStart = function () {
    const S = G.state;
    $('#name-input').value = S.name || '';
    const prev = () => { const p = $('.avatar-preview').style; p.setProperty('--shirt', hex(S.shirt)); p.setProperty('--pants', hex(S.pants)); };
    const swatches = (sel, arr, key) => {
      const box = $(sel); box.innerHTML = '';
      arr.forEach(c => box.append(h('button', {
        class: 'swatch' + (S[key] === c ? ' on' : ''), style: 'background:' + hex(c), 'aria-label': 'culoare',
        onclick: () => { S[key] = c; swatches(sel, arr, key); prev(); }
      })));
    };
    swatches('#shirt-swatches', SHIRTS, 'shirt'); swatches('#pants-swatches', PANTS, 'pants'); prev();
    $('#play-btn').onclick = () => {
      S.name = ($('#name-input').value || '').trim().slice(0, 16) || 'Jucător' + Math.floor(Math.random() * 900 + 100);
      G.save(); $('#start').classList.add('hidden'); G.startGame();
    };
    $('#name-input').addEventListener('keydown', e => { if (e.key === 'Enter') $('#play-btn').click(); });
    $('#b-badges').onclick = ui.toggleBadges;
    $('#b-help').onclick = ui.help;
    const snd = $('#b-sound');
    const sndLabel = () => { snd.textContent = S.muted ? '🔇' : '🔊'; };
    snd.onclick = () => { S.muted = !S.muted; G.save(); sndLabel(); }; sndLabel();
    if (Object.keys(S.badges).length || S.bytes) $('#play-btn').textContent = '▶ Continuă';
  };
  const hex = n => '#' + n.toString(16).padStart(6, '0');
})();
