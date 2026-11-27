// =============================================================
//  ByteLand – pornire și bucla principală
// =============================================================
(function () {
  const G = window.G;
  const P = G.player;
  let current = null, zone = null, built = false;

  G.load();
  G.ui.initStart();
  G.ui.stats();
  G.uiBlocking = true;

  function build() {
    if (built) return; built = true;
    G.buildWorld1();
    G.buildWorld2();
    G.coins.forEach(c => { if (G.state.collected[c.id]) { c.taken = true; c.mesh.visible = false; } });
    P.avatar = G.makeAvatar({ shirt: G.state.shirt, pants: G.state.pants });
    P.avatar.group.visible = false;
    G.scene.add(P.avatar.group);
  }

  G.startGame = function () {
    if (P.active) return;
    P.avatar.setColors(G.state.shirt, G.state.pants);
    G.applyGear();
    P.avatar.group.visible = true;
    P.pos.copy(P.spawn); P.vel.set(0, 0, 0);
    P.active = true; G.uiBlocking = false;
    G.cam.yaw = 0; G.cam.pitch = 0.38; G.cam.dist = 20;
    G.ui.stats();
    G.ui.chat(`👋 Bine ai venit în ByteLand, ${G.state.name}!`, '#5eead4');
    G.ui.chat('Apasă E lângă personajele cu ❗ ca să vorbești cu ele.', '#e2e8f0');
    G.sfx('teleport');
    document.body.classList.add('playing');
  };

  G.onInteract = function () {
    if (!P.active || G.uiBlocking || !current) return;
    G.sfx('click');
    current.action();
  };

  function nearestInteract() {
    const p = P.pos; let best = null, bd = 1e9;
    for (const it of G.interactables) {
      if (!it.enabled()) continue;
      const dy = p.y - it.pos.y; if (dy < -2 || dy > 6) continue;
      const d = Math.hypot(it.pos.x - p.x, it.pos.z - p.z);
      if (d < it.radius && d < bd) { bd = d; best = it; }
    }
    return best;
  }

  function checkCoins() {
    const p = P.pos;
    for (const c of G.coins) {
      if (c.taken) continue;
      const m = c.mesh.position, dx = m.x - p.x, dy = m.y - (p.y + 2.6), dz = m.z - p.z;
      if (dx * dx + dy * dy + dz * dz < 7.5) {
        c.taken = true; c.mesh.visible = false; G.state.collected[c.id] = 1;
        G.sfx('coin'); G.addBytes(2);
        const left = G.coins.filter(k => !k.taken).length;
        if (left === 0) G.awardBadge('coins');
        else if (left % 10 === 0) G.ui.chat(`🪙 Mai sunt ${left} bytes ascunși prin lume.`, '#fde68a');
      }
    }
  }

  function checkTriggers() {
    const p = P.pos;
    for (const tr of G.triggers) {
      const inside = p.x > tr.min.x && p.x < tr.max.x && p.z > tr.min.z && p.z < tr.max.z && p.y + 2.6 > tr.min.y && p.y < tr.max.y;
      if (inside && !tr.inside) { tr.inside = true; tr.onEnter(); }
      else tr.inside = inside;
    }
  }

  function checkZone() {
    const p = P.pos; let z = null;
    for (const zz of G.zones) if (p.x >= zz.x1 && p.x <= zz.x2 && p.z >= zz.z1 && p.z <= zz.z2) { z = zz; break; }
    if (z && z !== zone) { zone = z; G.ui.banner(z.name); if (z.spawn) P.spawn.copy(z.spawn); }
  }

  const clock = new THREE.Clock();
  let t = 0;
  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05); t += dt;
    for (let i = 0; i < G.updaters.length; i++) G.updaters[i](dt, t);
    for (const c of G.coins) if (!c.taken) { c.mesh.rotation.y += dt * 2.5; c.mesh.position.y = c.base + Math.sin(t * 2 + c.phase) * 0.25; }
    if (P.active) {
      G.updatePlayer(dt);
      checkCoins(); checkTriggers(); checkZone();
      const it = G.uiBlocking ? null : nearestInteract();
      if (it !== current) { current = it; G.ui.prompt(it ? it.prompt : null); }
      G.sun.position.set(P.pos.x + 60, P.pos.y + 120, P.pos.z + 40);
      G.sun.target.position.copy(P.pos);
    }
    G.updateCamera(dt);
    G.renderer.render(G.scene, G.camera);
  }

  // Așteptăm fonturile (cu limită de timp) ca textele de pe panouri să arate bine
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fonts = document.fonts && document.fonts.load
    ? Promise.race([Promise.all([document.fonts.load('700 32px Fredoka'), document.fonts.load('700 32px Nunito')]), wait(2500)])
    : Promise.resolve();
  fonts.catch(() => { }).then(() => {
    build();
    loop();
    const l = document.getElementById('loading'); if (l) l.remove();
    document.getElementById('play-btn').disabled = false;
  });
})();
