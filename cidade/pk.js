// =====================================================================================
//  SISTEMA PK & PROCURADOS — outros caçadores andando pela cidade (NPCs)
//  • Caçadores comuns (nome azul): atacar e abater um deles fora do portal = crime (+10 de Perigo, nome vermelho)
//  • Procurados (nome vermelho): criminosos PK com recompensa. Abatidos, vão presos e o ouro cai no chão
//    (protegido pra você por 2 minutos; depois qualquer caçador pode pegar)
//  • Se você morrer com Perigo > 0, vai pra cadeia: 2 minutos por nível de perigo (cada abate = 1 nível)
// =====================================================================================
(function () {
  const J = window.__jogo; if (!J) return; const T = THREE, S = J.S, $ = id => document.getElementById(id);
  if (S.perigo == null) S.perigo = 0; if (S.inv && S.inv.algema == null) S.inv.algema = 1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const NPC = [], OURO = []; let ANIMS = [], MODELOS = {}, pronto = false;
  const KK = '../modelos/kaykit/';
  const PROCURADOS = [['Kael Sombrio', 'C', 18, 40, 2400], ['Vex Carniceiro', 'B', 31, 80, 6500], ['Draven Rubro', 'B', 27, 60, 4800], ['Sasha Navalha', 'C', 21, 30, 2000], ['Korr Ossudo', 'A', 45, 90, 9800], ['Nyx Faminta', 'A', 52, 100, 12000]];
  const CACADORES = [['Caçador Igor', 'C', 22], ['Caçadora Bia', 'B', 34], ['Caçador Téo', 'D', 12], ['Caçadora Lia', 'C', 19], ['Caçador Davi', 'B', 30]];
  const FORCA = { D: [350, 18], C: [700, 28], B: [1400, 42], A: [2600, 65] };
  // ---------- etiqueta com nome e vida ----------
  function etiqueta(n) { const c = document.createElement('canvas'); c.width = 512; c.height = 112; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(2.6, 0.57, 1); s.position.y = 2.35; s.renderOrder = 5; n.et = { c, t, s }; desenha(n); return s; }
  function desenha(n) { const { c, t } = n.et, g = c.getContext('2d'); g.clearRect(0, 0, 512, 112); const pk = n.tipo === 'pk', cor = pk ? '#ff4a5a' : n.hostil ? '#ffb03a' : '#7ecfff';
    g.font = '900 40px system-ui'; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#05070d'; const txt = (pk ? '☠ ' : '') + n.nome + ' · ' + n.rank; g.strokeText(txt, 256, 44); g.fillStyle = cor; g.fillText(txt, 256, 44);
    g.fillStyle = 'rgba(5,7,13,.85)'; g.fillRect(96, 66, 320, 22); g.fillStyle = pk ? '#ff3a4a' : '#3ad07a'; g.fillRect(99, 69, 314 * clamp(n.hp / n.max, 0, 1), 16); t.needsUpdate = true; }
  // ---------- carregar modelos ----------
  Promise.all([J.carrega(KK + 'animacoes/Rig_Medium_MovementBasic.glb'), J.carrega(KK + 'animacoes/Rig_Medium_General.glb')]).then(async ([a, b]) => { ANIMS = [...a.animations, ...b.animations];
    const nomes = ['Knight', 'Barbarian', 'Mage', 'Ranger', 'Rogue', 'Rogue_Hooded', 'Druid', 'Engineer'];
    (await Promise.all(nomes.map(n => J.carrega(KK + n + '.glb').catch(() => null)))).forEach((g, i) => { if (g) MODELOS[nomes[i]] = g.scene; });
    pronto = true; for (let i = 0; i < 3; i++) criaPK(); for (let i = 0; i < 4; i++) criaCacador(); }).catch(e => console.warn('pk', e));
  function lugar(perto) { const q = J.jog.g.position, R = Math.random; for (let k = 0; k < 40; k++) { const qx = clamp(Math.floor((q.x + J.MEIO) / J.BL + (R() - 0.5) * (perto ? 4 : 8)), 0, J.NB - 1), qz = clamp(Math.floor((q.z + J.MEIO) / J.BL + (R() - 0.5) * (perto ? 4 : 8)), 0, J.NB - 1);
      const x0 = qx * J.BL + J.RUA - J.MEIO + 1.6, z0 = qz * J.BL + J.RUA - J.MEIO + 1.6, L = J.BL - J.RUA - 3.2; if (Math.hypot(x0 - q.x, z0 - q.z) < 25) continue; return { x0, z0, L }; } return { x0: q.x + 40, z0: q.z + 40, L: 30 }; }
  function criaNPC(tipo, dados, modelo, tinta) { const base = MODELOS[modelo] || Object.values(MODELOS)[0]; if (!base || !window.SkeletonUtils) return null;
    const o = SkeletonUtils.clone(base), bx = new T.Box3().setFromObject(base), k = 1.8 / (bx.max.y - bx.min.y); o.scale.setScalar(k);
    o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; if (tinta) { m.material = m.material.clone(); m.material.color.multiplyScalar(0.45); m.material.emissive = new T.Color(tinta); m.material.emissiveIntensity = 0.25; } } });
    const g = new T.Group(); g.add(o); J.scene.add(g); const mix = new T.AnimationMixer(o), A = {}; ANIMS.forEach(c => { A[c.name] = mix.clipAction(c); }); ['Throw', 'Hit_A', 'Death_A'].forEach(n => { if (A[n]) { A[n].setLoop(T.LoopOnce, 1); A[n].clampWhenFinished = true; } });
    // espada na mão
    const osso = o.getObjectByName('handslotr'); if (osso) { o.updateMatrixWorld(true); const ws = new T.Vector3(); osso.getWorldScale(ws); const e = new T.Group(); e.scale.setScalar(1 / ws.x); osso.add(e); const lam = new T.Mesh(new T.BoxGeometry(0.06, 0.8, 0.02), new T.MeshStandardMaterial({ color: tipo === 'pk' ? '#8a1a2a' : '#c8d2e8', metalness: 0.8, roughness: 0.3 })); lam.position.y = 0.5; e.add(lam); const cb = new T.Mesh(new T.BoxGeometry(0.2, 0.04, 0.05), new T.MeshStandardMaterial({ color: '#3a2a1a' })); cb.position.y = 0.1; e.add(cb); }
    const [F0, F1] = FORCA[dados.rank] || FORCA.C, mult = tipo === 'pk' ? 1.2 : 1; const tr = lugar(tipo === 'pk');
    const n = Object.assign({ tipo, g, o, mix, A, atual: null, hp: F0 * mult, max: F0 * mult, dano: F1 * mult, t: Math.random() * tr.L * 4, v: 1.4 + Math.random() * 0.3, tr, hostil: false, hostilT: 0, cd: 1, morto: false, id: Math.random().toString(36).slice(2, 8), presoT: 0 }, dados);
    g.add(etiqueta(n)); toca(n, 'Walking_A'); NPC.push(n); return n; }
  function criaPK() { const livres = PROCURADOS.filter(p => !NPC.some(n => n.nome === p[0])); if (!livres.length) return; const p = livres[Math.floor(Math.random() * livres.length)];
    return criaNPC('pk', { nome: p[0], rank: p[1], nivel: p[2], perigo: p[3], recompensa: p[4], area: ['Setor Norte', 'Zona Industrial', 'Centro', 'Setor Leste', 'Setor Sul'][Math.floor(Math.random() * 5)] }, ['Rogue_Hooded', 'Druid', 'Engineer', 'Barbarian'][Math.floor(Math.random() * 4)], '#5a0a14'); }
  function criaCacador() { const livres = CACADORES.filter(p => !NPC.some(n => n.nome === p[0])); if (!livres.length) return; const p = livres[Math.floor(Math.random() * livres.length)];
    return criaNPC('cacador', { nome: p[0], rank: p[1], nivel: p[2] }, ['Knight', 'Mage', 'Ranger', 'Rogue'][Math.floor(Math.random() * 4)]); }
  function toca(n, nome, vel) { const a = n.A[nome]; if (!a || (n.atual === a && !vel)) return; if (n.atual && n.atual !== a) n.atual.fadeOut(0.15); a.reset().setEffectiveTimeScale(vel || 1).fadeIn(0.15).play(); n.atual = a; }
  // ---------- combate ----------
  function fere(n, d) { if (n.morto) return; n.hp -= d; n.hitT = 0; J.numero(n.g.position.x, 2.6, n.g.position.z, Math.round(d), '#ffd23c'); if (n.A.Hit_A && n.hp > 0 && Math.random() < 0.4) { toca(n, 'Hit_A', 1.6); n.atkT = 0.5; }
    if (!n.hostil) { n.hostil = true; if (n.tipo === 'cacador') J.sistema(`Você atacou <b>${n.nome}</b> fora de um portal! Se abater, vira <b>crime</b>.`, true, '⚠ ZONA EXTERNA'); }
    n.hostilT = 25; desenha(n); if (n.hp <= 0) morre(n); }
  function morre(n) { n.morto = true; toca(n, 'Death_A'); J.particulas(n.g.position.x, 1, n.g.position.z, n.tipo === 'pk' ? '#ff3a4a' : '#7ecfff', 16, 3, 0.8);
    if (n.tipo === 'pk') { J.emite('procurado', n.nome); J.sistema(`<b>${n.nome}</b> foi abatido e levado pra <b>prisão</b>! <b>${n.recompensa.toLocaleString('pt-BR')}</b> de ouro caíram no chão (protegido pra você por 2 minutos).`, false, '☠ PROCURADO CAPTURADO'); solta(n); setTimeout(criaPK, 120000); }
    else { S.perigo = Math.min(100, (S.perigo || 0) + 10); J.salva(); J.sistema(`Você abateu <b>${n.nome}</b> fora do portal. <b>Perigo ${S.perigo}/100</b> — seu nome ficou <b>vermelho</b>. Se morrer assim, vai preso por ${S.perigo / 10 * 2} min.`, true, '🩸 CRIME (PK)'); J.EV.dispatchEvent(new CustomEvent('crime', { detail: n.nome })); setTimeout(criaCacador, 90000); }
    setTimeout(() => { J.scene.remove(n.g); const i = NPC.indexOf(n); if (i >= 0) NPC.splice(i, 1); }, 2500); }
  J.GANCHOS.ataque.push((p, ry, r, arco, dano) => { NPC.forEach(n => { if (n.morto) return; const dx = n.g.position.x - p.x, dz = n.g.position.z - p.z, d = Math.hypot(dx, dz); if (d > r + 0.5) return; const a = Math.atan2(dx, dz); if (Math.abs(Math.atan2(Math.sin(a - ry), Math.cos(a - ry))) > arco) return; fere(n, dano * (0.9 + Math.random() * 0.2)); }); });
  J.GANCHOS.mira.push((p, r) => { let best = null, bd = r; NPC.forEach(n => { if (n.morto || !(n.hostil || n.tipo === 'pk')) return; const d = Math.hypot(n.g.position.x - p.x, n.g.position.z - p.z); if (d < bd) { bd = d; best = n.g.position; } }); return best; });
  // ---------- ouro no chão ----------
  function solta(n) { const g = new T.Group(); g.position.set(n.g.position.x, 0, n.g.position.z); for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.05, 12), new T.MeshStandardMaterial({ color: '#ffd23c', emissive: '#a07010', metalness: 0.9, roughness: 0.25 })); m.position.set((Math.random() - 0.5) * 0.4, 0.03 + i * 0.05, (Math.random() - 0.5) * 0.4); g.add(m); }
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const t = new T.CanvasTexture(c); const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(2.2, 0.55, 1); sp.position.y = 1.2; g.add(sp);
    J.scene.add(g); OURO.push({ g, c, t, valor: n.recompensa, de: n.nome, protegidoAte: Date.now() + 120000, pegaT: 0 }); }
  function ouroFrame(dt) { const q = J.jog.g.position, agora = Date.now(); OURO.slice().forEach(o => { o.g.rotation.y += dt * 2; const s = Math.max(0, Math.ceil((o.protegidoAte - agora) / 1000)), g = o.c.getContext('2d');
      g.clearRect(0, 0, 256, 64); g.font = '900 26px system-ui'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#05070d'; const tx = `💰 ${o.valor.toLocaleString('pt-BR')} ${s ? '🔒' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : '🔓'}`; g.strokeText(tx, 128, 40); g.fillStyle = '#ffe08a'; g.fillText(tx, 128, 40); o.t.needsUpdate = true;
      const d = Math.hypot(o.g.position.x - q.x, o.g.position.z - q.z); if (d < 2 && !J.jog.morto) return coleta(o);
      if (!s && d > 20) { o.pegaT += dt; if (o.pegaT > 20 && Math.random() < dt * 0.05) { J.scene.remove(o.g); OURO.splice(OURO.indexOf(o), 1); J.sistema(`Outro caçador pegou os <b>${o.valor.toLocaleString('pt-BR')}</b> de ouro de ${o.de} que ficaram no chão.`, true); } } }); }
  function coleta(o) { S.moedas = (S.moedas || 0) + o.valor; J.salva(); J.scene.remove(o.g); OURO.splice(OURO.indexOf(o), 1); J.bip(1400); J.particulas(o.g.position.x, 0.6, o.g.position.z, '#ffd23c', 20, 3, 0.8); J.sistema(`Você pegou <b>${o.valor.toLocaleString('pt-BR')}</b> de ouro da recompensa!`, false, '💰 RECOMPENSA'); }
  // ---------- cadeia ----------
  const cad = document.createElement('div'); cad.id = 'cadeia'; cad.style.cssText = 'position:fixed;inset:0;z-index:45;background:rgba(9,12,20,.94);display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;color:#e8f4ff;font-family:system-ui';
  cad.innerHTML = '<div style="font-size:52px;letter-spacing:6px">⛓️🏛️⛓️</div><div style="color:#ef4444;font-size:24px;font-weight:900;margin:8px 0;letter-spacing:2px;text-shadow:0 0 14px rgba(239,68,68,.7)">VOCÊ FOI PRESO!</div><p id="cadMotivo" style="font-size:13px;color:#cbd5e1;max-width:420px"></p><div id="cadTempo" style="font-size:40px;font-weight:900;color:#ef4444;margin:12px 0;font-variant-numeric:tabular-nums">00:00</div><p style="font-size:11px;color:#94a3b8;margin-bottom:16px">Pena: 2 minutos por nível de periculosidade (cada abate = 1 nível).</p><button id="cadFianca" style="padding:12px 20px;border-radius:12px;border:0;background:#334155;color:#fff;font-weight:800;font-size:14px"></button>';
  document.body.appendChild(cad); ['touchstart', 'mousedown'].forEach(e => cad.addEventListener(e, ev => ev.stopPropagation(), { passive: true }));
  const fianca = () => Math.round((S.perigo || 10) / 10 * 800);
  function prende() { const niv = Math.max(1, (S.perigo || 0) / 10), min = niv * 2; S.presoAte = Date.now() + min * 60000; S.presoMin = min; J.salva(); mostraCadeia(); }
  function mostraCadeia() { cad.style.display = 'flex'; $('cadMotivo').innerHTML = `Você foi abatido com o nome vermelho (PK).<br>Periculosidade <b>${S.perigo}</b> → pena de <b>${S.presoMin} minutos</b> na prisão da Associação.`; }
  function solta2() { S.presoAte = 0; S.perigo = 0; J.salva(); cad.style.display = 'none'; const [x, z] = J.portaAssoc(); J.jog.g.position.set(x, 0, z); J.sistema('Você cumpriu a pena e foi solto. Sua ficha está limpa.', false, '🏛 ASSOCIAÇÃO'); }
  $('cadFianca').addEventListener('click', () => { const v = fianca(); if ((S.moedas || 0) < v) { J.sistema(`Você precisa de <b>${v.toLocaleString('pt-BR')}</b> de ouro pra pagar a fiança.`, true); return; } S.moedas -= v; solta2(); });
  J.GANCHOS.preso = prende; if (S.presoAte > Date.now()) setTimeout(mostraCadeia, 500);
  setInterval(() => { if (cad.style.display !== 'flex') return; const s = Math.max(0, Math.ceil((S.presoAte - Date.now()) / 1000)); $('cadTempo').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); $('cadFianca').textContent = `Pagar fiança (${fianca().toLocaleString('pt-BR')} de ouro)`; if (!s) solta2(); const [x, z] = J.portaAssoc(); J.jog.g.position.set(x + 3, 0, z + 3); }, 500);
  // ---------- algema rúnica ----------
  function algema() { const q = J.jog.g.position; const n = NPC.filter(n => !n.morto && n.tipo === 'pk').sort((a, b) => Math.hypot(a.g.position.x - q.x, a.g.position.z - q.z) - Math.hypot(b.g.position.x - q.x, b.g.position.z - q.z))[0];
    if (!n || Math.hypot(n.g.position.x - q.x, n.g.position.z - q.z) > 8) return 'Nenhum procurado a menos de 8 m.'; n.presoT = 6; J.onda(n.g.position.x, n.g.position.z, '#b46aff', 3); return `${n.nome} está imobilizado por 6 segundos!`; }
  // ---------- comportamento ----------
  let t0 = performance.now();
  function frame() { requestAnimationFrame(frame); const agora = performance.now(), dt = Math.min(0.05, (agora - t0) / 1000); t0 = agora; if (!pronto) return; const q = J.jog.g.position, longe = J.emSala || cad.style.display === 'flex';
    ouroFrame(dt);
    NPC.forEach(n => { const p = n.g.position, perto = Math.hypot(p.x - q.x, p.z - q.z) < 110; n.g.visible = perto && !J.jog.emDG && !J.emSala; if (n.morto) { n.mix.update(dt); return; }
      n.hitT = (n.hitT || 0) + dt; n.cd -= dt; n.hostilT -= dt; if (n.atkT > 0) n.atkT -= dt; if (n.presoT > 0) { n.presoT -= dt; n.mix.update(dt * 0.1); return; }
      const dj = Math.hypot(q.x - p.x, q.z - p.z); const alvoJog = !longe && !J.jog.morto && !J.jog.emDG && ((n.tipo === 'pk' && dj < 13) || (n.hostil && n.hostilT > 0 && dj < 30) || (n.tipo === 'cacador' && S.perigo > 0 && dj < 10));
      if (n.hostil && n.hostilT <= 0 && n.tipo === 'cacador') { n.hostil = false; desenha(n); }
      if (alvoJog) { const ang = Math.atan2(q.x - p.x, q.z - p.z); n.g.rotation.y = ang;
        if (dj > 1.7) { if (!(n.atkT > 0)) { p.x += Math.sin(ang) * 4.2 * dt; p.z += Math.cos(ang) * 4.2 * dt; J.colide(p, 0.45); toca(n, 'Running_A'); } }
        else if (n.cd <= 0) { n.cd = 1.4; n.atkT = 0.6; toca(n, 'Throw', 1.6); J.corte(p.x + Math.sin(ang), 1.1, p.z + Math.cos(ang), ang, n.tipo === 'pk' ? '#ff3a4a' : '#ffb03a', 1.4); setTimeout(() => { if (!n.morto && Math.hypot(q.x - n.g.position.x, q.z - n.g.position.z) < 2.3) J.danoJogador(n.dano); }, 280); }
        else if (!(n.atkT > 0)) toca(n, 'Idle_A'); }
      else if (perto) { // passeia na calçada em volta do quarteirão
        const tr = n.tr, L = tr.L; n.t = (n.t + dt * n.v) % (L * 4); const sd = Math.floor(n.t / L), u = n.t % L; const alvo = [[tr.x0 + u, tr.z0], [tr.x0 + L, tr.z0 + u], [tr.x0 + L - u, tr.z0 + L], [tr.x0, tr.z0 + L - u]][sd];
        const dx = alvo[0] - p.x, dz = alvo[1] - p.z, d = Math.hypot(dx, dz); if (d > 3) { p.x += dx / d * 4 * dt; p.z += dz / d * 4 * dt; n.g.rotation.y = Math.atan2(dx, dz); J.colide(p, 0.45); toca(n, 'Running_A'); } else { p.x = alvo[0]; p.z = alvo[1]; n.g.rotation.y = [Math.PI / 2, 0, -Math.PI / 2, Math.PI][sd]; toca(n, 'Walking_A'); } }
      if (perto) n.mix.update(dt); }); }
  frame();
  // ---------- interface pro celular ----------
  window.__pk = { NPC, OURO, algema, procurados: () => NPC.filter(n => n.tipo === 'pk' && !n.morto), prende,
    rastrear(id) { const n = NPC.find(n => n.id === id); if (!n) return; J.guiaObj(n.g.position); return n; } };
})();
