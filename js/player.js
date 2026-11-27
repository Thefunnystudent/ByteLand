// =============================================================
//  ByteLand – avatar din blocuri, controale, fizică, cameră
// =============================================================
(function () {
  const G = window.G;
  const V3 = THREE.Vector3;

  // ---------- Avatar ----------
  function faceMaterial(skinHex, happy) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d');
    c.fillStyle = '#' + skinHex.toString(16).padStart(6, '0'); c.fillRect(0, 0, 64, 64);
    c.fillStyle = '#1b1b1b';
    c.fillRect(19, 22, 7, 11); c.fillRect(38, 22, 7, 11);
    c.strokeStyle = '#1b1b1b'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath();
    if (happy !== false) c.arc(32, 36, 12, 0.2 * Math.PI, 0.8 * Math.PI); else { c.moveTo(22, 46); c.lineTo(42, 46); }
    c.stroke();
    return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cv) });
  }

  G.makeAvatar = function (o = {}) {
    const group = new THREE.Group();
    const skin = o.skin != null ? o.skin : 0xffcf9e;
    const mShirt = new THREE.MeshLambertMaterial({ color: o.shirt || 0x2f80ed });
    const mPants = new THREE.MeshLambertMaterial({ color: o.pants || 0x253047 });
    const mSkin = new THREE.MeshLambertMaterial({ color: skin });
    const part = (w, h, d, mat, parent, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
    };
    const pivot = (x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); group.add(p); return p; };

    const legL = pivot(-0.5, 2, 0), legR = pivot(0.5, 2, 0);
    part(0.96, 2, 1, mPants, legL, 0, -1, 0); part(0.96, 2, 1, mPants, legR, 0, -1, 0);
    part(2, 2, 1, mShirt, group, 0, 3, 0);
    const armL = pivot(-1.47, 3.9, 0), armR = pivot(1.47, 3.9, 0);
    part(0.92, 2, 1, o.sleeveless ? mSkin : mShirt, armL, 0, -0.9, 0);
    part(0.92, 2, 1, o.sleeveless ? mSkin : mShirt, armR, 0, -0.9, 0);
    const headMats = [mSkin, mSkin, mSkin, mSkin, faceMaterial(skin, o.happy), mSkin];
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), headMats);
    head.position.set(0, 4.68, 0); head.castShadow = true; group.add(head);

    const gear = new THREE.Group(); group.add(gear);
    let phase = 0;

    const api = {
      group, head, legL, legR, armL, armR,
      setColors(shirt, pants) { mShirt.color.setHex(shirt); mPants.color.setHex(pants); },
      setGear(eq) {
        while (gear.children.length) gear.remove(gear.children[0]);
        if (!eq) return;
        if (eq.hat === 'cap') {
          part(1.42, 0.4, 1.42, G.mat(0xe53935, false), gear, 0, 5.45, 0);
          part(1.42, 0.12, 0.8, G.mat(0xe53935, false), gear, 0, 5.3, 1.05);
        } else if (eq.hat === 'crown') {
          const gold = new THREE.MeshLambertMaterial({ color: 0xffc928, emissive: 0x553300 });
          part(1.42, 0.35, 1.42, gold, gear, 0, 5.5, 0);
          [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55], [0, 0.6], [0, -0.6]].forEach(([x, z]) => part(0.3, 0.45, 0.3, gold, gear, x, 5.85, z));
        } else if (eq.hat === 'wizard') {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.8, 8), G.mat(o.hatColor || 0x6d28d9, false));
          cone.position.set(0, 6.2, 0); cone.castShadow = true; gear.add(cone);
        }
        if (eq.glasses) {
          part(1.36, 0.36, 0.1, G.mat(0x111111, false), gear, 0, 4.82, 0.68);
          const lens = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
          part(0.42, 0.22, 0.04, lens, gear, -0.32, 4.82, 0.74); part(0.42, 0.22, 0.04, lens, gear, 0.32, 4.82, 0.74);
        }
      },
      // speed = viteza orizontală, grounded = pe sol
      animate(dt, speed, grounded) {
        let tl = 0, ta = 0, tr = 0;
        if (!grounded) { ta = -2.7; tr = -2.7; tl = 0.25; }
        else if (speed > 0.5) {
          phase += dt * speed * 0.6;
          const s = Math.sin(phase) * 0.9 * Math.min(1, speed / 16);
          tl = s; ta = -s; tr = s;
        }
        const k = Math.min(1, dt * 14);
        legL.rotation.x += (tl - legL.rotation.x) * k;
        legR.rotation.x += (-tl - legR.rotation.x) * k;
        armL.rotation.x += (ta - armL.rotation.x) * k;
        armR.rotation.x += ((grounded ? -ta : tr) - armR.rotation.x) * k;
      }
    };
    if (o.gear) api.setGear(o.gear);
    return api;
  };

  // ---------- Starea jucătorului ----------
  const HX = 0.8, HZ = 0.8, H = 5.2, STEP = 1.6, GRAV = 70, JUMP = 24;
  const P = G.player = {
    pos: new V3(0, 0, 8), vel: new V3(), facing: Math.PI, grounded: false, ground: null,
    spawn: new V3(0, 0.4, 14), usedDouble: false, prevJump: false, active: false, avatar: null
  };
  const input = G.input = { keys: {}, joyX: 0, joyY: 0, jump: false };
  const cam = G.cam = { yaw: 0, pitch: 0.38, dist: 20 };

  // ---------- Tastatură ----------
  window.addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    input.keys[e.code] = true;
    if (e.code === 'KeyE' && !e.repeat) G.onInteract && G.onInteract();
    if (e.code === 'Escape') G.ui && G.ui.closeTop();
    if (e.code === 'KeyB' && !e.repeat && P.active) G.ui && G.ui.toggleBadges();
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', e => { input.keys[e.code] = false; });
  window.addEventListener('blur', () => { input.keys = {}; input.jump = false; });

  // ---------- Mouse: trage pentru a roti camera, rotița pentru zoom ----------
  const canvas = G.renderer.domElement;
  let drag = false, lx = 0, ly = 0;
  canvas.addEventListener('mousedown', e => { drag = true; lx = e.clientX; ly = e.clientY; });
  window.addEventListener('mouseup', () => { drag = false; });
  window.addEventListener('mousemove', e => {
    if (!drag) return;
    rotateCam(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY;
  });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => {
    cam.dist = Math.max(7, Math.min(45, cam.dist * (e.deltaY > 0 ? 1.1 : 0.9))); e.preventDefault();
  }, { passive: false });
  function rotateCam(dx, dy) {
    cam.yaw -= dx * 0.006;
    cam.pitch = Math.max(-0.25, Math.min(1.35, cam.pitch + dy * 0.005));
  }

  // ---------- Touch: joystick, butoane, rotire cameră ----------
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  if (isTouch) document.body.classList.add('touch');
  const joy = document.getElementById('joy'), knob = document.getElementById('joy-knob');
  let joyId = null, joyCx = 0, joyCy = 0, camId = null, camX = 0, camY = 0;
  function moveJoy(t) {
    let dx = t.clientX - joyCx, dy = t.clientY - joyCy; const R = 48, l = Math.hypot(dx, dy);
    if (l > R) { dx *= R / l; dy *= R / l; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    input.joyX = dx / R; input.joyY = -dy / R;
  }
  if (joy) joy.addEventListener('touchstart', e => {
    const t = e.changedTouches[0]; joyId = t.identifier;
    const r = joy.getBoundingClientRect(); joyCx = r.left + r.width / 2; joyCy = r.top + r.height / 2;
    moveJoy(t); e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchstart', e => {
    const t = e.changedTouches[0]; if (camId === null) { camId = t.identifier; camX = t.clientX; camY = t.clientY; }
  }, { passive: true });
  window.addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) moveJoy(t);
      else if (t.identifier === camId) { rotateCam((t.clientX - camX) * 1.3, (t.clientY - camY) * 1.3); camX = t.clientX; camY = t.clientY; }
    }
  }, { passive: true });
  const endTouch = e => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) { joyId = null; input.joyX = input.joyY = 0; knob.style.transform = ''; }
      if (t.identifier === camId) camId = null;
    }
  };
  window.addEventListener('touchend', endTouch); window.addEventListener('touchcancel', endTouch);
  const bJump = document.getElementById('btn-jump'), bAct = document.getElementById('btn-act');
  if (bJump) {
    bJump.addEventListener('touchstart', e => { input.jump = true; e.preventDefault(); }, { passive: false });
    bJump.addEventListener('touchend', () => { input.jump = false; });
  }
  if (bAct) bAct.addEventListener('touchstart', e => { G.onInteract && G.onInteract(); e.preventDefault(); }, { passive: false });

  // ---------- Fizică ----------
  function overlaps(s) {
    const p = P.pos;
    return p.x + HX > s.min.x && p.x - HX < s.max.x && p.z + HZ > s.min.z && p.z - HZ < s.max.z && p.y + H > s.min.y && p.y < s.max.y;
  }
  function resolve(axis, wasGrounded) {
    for (const s of G.solids) {
      if (s.disabled || !overlaps(s)) continue;
      if (s.type === 'kill') { G.respawn('bug'); return true; }
      if (axis === 'y') {
        const up = s.max.y - P.pos.y, down = P.pos.y + H - s.min.y;
        if (up < down) {
          P.pos.y = s.max.y;
          if (P.vel.y <= 0) {
            P.vel.y = 0; P.grounded = true; P.ground = s; P.usedDouble = false;
            if (s.type === 'bounce') { P.vel.y = 46; P.grounded = false; G.sfx && G.sfx('boing'); }
          }
        } else { P.pos.y = s.min.y - H; if (P.vel.y > 0) P.vel.y = 0; }
      } else {
        const stepH = s.max.y - P.pos.y;
        if (stepH > 0 && stepH <= STEP && wasGrounded) { P.pos.y = s.max.y + 0.001; continue; }
        const h = axis === 'x' ? HX : HZ;
        const p1 = P.pos[axis] + h - s.min[axis], p2 = s.max[axis] - (P.pos[axis] - h);
        if (p1 < p2) P.pos[axis] -= p1 + 1e-4; else P.pos[axis] += p2 + 1e-4;
      }
    }
    return false;
  }

  G.hasPerk = id => !!(G.state && G.state.owned[id] && !(G.state.perkOff && G.state.perkOff[id]));

  G.updatePlayer = function (dt) {
    if (!P.active) return;
    if (P.ground && P.ground.delta) P.pos.add(P.ground.delta);

    let ix = 0, iy = 0;
    if (!G.uiBlocking) {
      const k = input.keys;
      if (k.KeyW || k.ArrowUp) iy += 1;
      if (k.KeyS || k.ArrowDown) iy -= 1;
      if (k.KeyA || k.ArrowLeft) ix -= 1;
      if (k.KeyD || k.ArrowRight) ix += 1;
      ix += input.joyX; iy += input.joyY;
    }
    const len = Math.hypot(ix, iy); if (len > 1) { ix /= len; iy /= len; }
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    const mx = fx * iy + rx * ix, mz = fz * iy + rz * ix;
    const speed = 16 * (G.hasPerk('speed') ? 1.3 : 1);
    P.vel.x = mx * speed; P.vel.z = mz * speed;

    const jumpHeld = !G.uiBlocking && (!!input.keys.Space || input.jump);
    const jumpEdge = jumpHeld && !P.prevJump; P.prevJump = jumpHeld;
    if (jumpHeld && P.grounded) { P.vel.y = JUMP; G.sfx && G.sfx('jump'); }
    else if (jumpEdge && !P.grounded && !P.usedDouble && G.hasPerk('djump')) { P.vel.y = JUMP * 0.9; P.usedDouble = true; G.sfx && G.sfx('jump'); }
    P.vel.y = Math.max(-90, P.vel.y - GRAV * dt);

    const wasGrounded = P.grounded;
    P.grounded = false; P.ground = null;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(P.vel.x), Math.abs(P.vel.y), Math.abs(P.vel.z)) * dt / 0.4));
    const sdt = dt / steps;
    for (let i = 0; i < steps; i++) {
      P.pos.x += P.vel.x * sdt; if (resolve('x', wasGrounded)) return;
      P.pos.z += P.vel.z * sdt; if (resolve('z', wasGrounded)) return;
      P.pos.y += P.vel.y * sdt; if (resolve('y', wasGrounded)) return;
    }
    if (P.pos.y < -14) { G.respawn('fall'); return; }

    const hs = Math.hypot(P.vel.x, P.vel.z);
    if (hs > 0.5) {
      const target = Math.atan2(P.vel.x, P.vel.z);
      let d = target - P.facing; d = Math.atan2(Math.sin(d), Math.cos(d));
      P.facing += d * Math.min(1, dt * 12);
    }
    const av = P.avatar;
    av.group.position.copy(P.pos); av.group.rotation.y = P.facing;
    av.animate(dt, hs, P.grounded);
  };

  G.respawn = function (reason) {
    if (performance.now() - (P.lastRespawn || 0) < 400) return;
    P.lastRespawn = performance.now();
    P.pos.copy(P.spawn); P.vel.set(0, 0, 0); P.ground = null;
    if (G.ui) {
      if (reason === 'bug') G.ui.chat('🐞 Ai atins un BUG! Înapoi la checkpoint.', '#f87171');
      else if (reason === 'fall') G.ui.chat('🌊 Ai căzut în Marea de Date! Respawn...', '#93c5fd');
    }
    G.sfx && G.sfx('hurt');
  };

  G.teleport = function (x, y, z) { P.pos.set(x, y, z); P.vel.set(0, 0, 0); P.ground = null; };

  // ---------- Cameră la persoana a treia (cu anti-perete) ----------
  const ray = new THREE.Raycaster(), tgt = new V3(), dir = new V3();
  G.updateCamera = function (dt) {
    const c = G.camera;
    if (!P.active) { // meniu: rotire lentă în jurul hub-ului
      cam.yaw += dt * 0.08;
      tgt.set(0, 4, 0);
      c.position.set(Math.sin(cam.yaw) * 75, 38, Math.cos(cam.yaw) * 75);
      c.lookAt(tgt); return;
    }
    tgt.set(P.pos.x, P.pos.y + 4.3, P.pos.z);
    const cp = Math.cos(cam.pitch);
    dir.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp);
    let dist = cam.dist;
    ray.set(tgt, dir); ray.far = dist;
    if (!G._camMeshes) G._camMeshes = G.solids.filter(s => s.mesh && s.h > 1.5 && s.type !== 'kill').map(s => s.mesh);
    const hit = ray.intersectObjects(G._camMeshes, false)[0];
    if (hit) dist = Math.max(3, hit.distance - 0.6);
    c.position.copy(tgt).addScaledVector(dir, dist);
    c.lookAt(tgt);
  };
})();
