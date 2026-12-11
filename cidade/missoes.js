// =====================================================================================
//  MISSÕES INICIAIS — o NPC "Instrutor Rafael" (o personagem 3D do Mixamo) fica perto de onde você nasce
//  e dá uma sequência de missões pra o caçador novato ganhar nível.
// =====================================================================================
(function () {
  const J = window.__jogo; if (!J) return; const T = THREE, S = J.S, $ = id => document.getElementById(id);
  const NOME = 'Instrutor Rafael';
  const MISSOES = [
    { id: 'abate3', tit: 'Primeiro sangue', txt: 'Derrote 3 monstros (de um portal ou de uma quebra de dungeon).', ev: 'abate', meta: 3, xp: 300, ouro: 100, fala: 'Novato, né? Todo caçador começa assim. Mostra o que você sabe: derrota 3 monstros.' },
    { id: 'medir', tit: 'Quem é você?', txt: 'Faça a Medição de Poder na Associação dos Caçadores.', ev: 'medicao', meta: 1, xp: 250, ouro: 150, guia: 'assoc', fala: 'Agora vai na Associação ali do lado e mede seu poder. Quero saber a sua classe.' },
    { id: 'gps', tit: 'Olhos no radar', txt: 'Abra o celular 📱 e marque 1 portal no app GPS Portais.', ev: 'marcado', meta: 1, xp: 250, ouro: 100, item: ['pocao', 2], fala: 'Caçador bom não anda às cegas. Abre o GPS no celular e marca um portal.' },
    { id: 'dgD', tit: 'Primeira dungeon', txt: 'Entre num portal e feche ele (derrote as ondas e o chefe).', ev: 'dgfim', meta: 1, xp: 700, ouro: 400, fala: 'Hora da verdade. Entra num portal e fecha ele. Começa pelos de Classe D.' },
    { id: 'erguer', tit: 'Exército das sombras', txt: 'Derrote um monstro e use ERGUER pra transformar ele em soldado das sombras.', ev: 'erguer', meta: 1, xp: 500, ouro: 200, fala: 'Tem caçador que levanta os mortos… Derrota um monstro e usa o ERGUER nele.' },
    { id: 'pk', tit: 'Caçador de recompensas', txt: 'Abata 1 procurado (veja no app ☠️ Procurados).', ev: 'procurado', meta: 1, xp: 900, ouro: 500, item: ['algema', 1], fala: 'Tem criminoso PK solto na cidade. Abre o app Procurados, escolhe um e traz ele pra justiça.' },
    { id: 'abate20', tit: 'Limpeza da cidade', txt: 'Derrote 20 monstros.', ev: 'abate', meta: 20, xp: 1500, ouro: 800, item: ['mana', 3], fala: 'Você aprende rápido. Agora derrota 20 monstros e aí sim te considero um caçador de verdade.' },
  ];
  S.miss = S.miss || { i: 0, aceita: false, prog: 0 };
  const atual = () => MISSOES[S.miss.i];
  // ---------- NPC ----------
  const npc = { g: new T.Group(), ossos: {}, pos: new T.Vector3(J.p0.x + 12, 0, J.p0.z - 6 + 7.8) }; npc.g.position.copy(npc.pos); npc.g.rotation.y = -Math.PI * 0.75; J.scene.add(npc.g);
  const _q = new T.Quaternion(), _e = new T.Euler(); const pose = (b, x, y, z) => { if (b) b.quaternion.copy(b.userData.rest).multiply(_q.setFromEuler(_e.set(x, y, z))); };
  J.carrega('../modelos/heroi/Heroi.glb').then(g => { const o = g.scene; o.updateMatrixWorld(true); const hv = new T.Vector3(); o.getObjectByName('mixamorigHead').getWorldPosition(hv); o.scale.setScalar(1.62 / hv.y);
    o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } }); npc.g.add(o);
    ['Spine', 'Spine2', 'Head', 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm'].forEach(n => { const k = o.getObjectByName('mixamorig' + n); if (k) { k.userData.rest = k.quaternion.clone(); npc.ossos[n] = k; } }); }).catch(e => console.warn('npc', e));
  // marca em cima da cabeça (! = missão nova, ? = pronta pra entregar, … = em andamento)
  const mc = document.createElement('canvas'); mc.width = 128; mc.height = 128; const mt = new T.CanvasTexture(mc); const marca = new T.Sprite(new T.SpriteMaterial({ map: mt, transparent: true, depthWrite: false })); marca.scale.set(0.9, 0.9, 1); marca.position.y = 2.35; npc.g.add(marca);
  const nc = document.createElement('canvas'); nc.width = 512; nc.height = 72; const ng = nc.getContext('2d'); ng.font = '900 40px system-ui'; ng.textAlign = 'center'; ng.lineWidth = 7; ng.strokeStyle = '#05070d'; ng.strokeText(NOME, 256, 50); ng.fillStyle = '#ffd23c'; ng.fillText(NOME, 256, 50);
  const nt = new T.CanvasTexture(nc); nt.colorSpace = T.SRGBColorSpace; const nome = new T.Sprite(new T.SpriteMaterial({ map: nt, transparent: true, depthWrite: false })); nome.scale.set(2.4, 0.34, 1); nome.position.y = 1.98; npc.g.add(nome);
  let marcaAtual = '';
  function desenhaMarca() { const m = atual(); const s = !m ? '' : !S.miss.aceita ? '!' : S.miss.prog >= m.meta ? '?' : '…'; if (s === marcaAtual) return; marcaAtual = s; const g = mc.getContext('2d'); g.clearRect(0, 0, 128, 128); if (!s) { mt.needsUpdate = true; return; }
    g.font = '900 96px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#05070d'; g.strokeText(s, 64, 68); g.fillStyle = s === '…' ? '#cbd5e1' : '#ffd23c'; g.shadowColor = '#ffd23c'; g.shadowBlur = s === '…' ? 0 : 20; g.fillText(s, 64, 68); mt.needsUpdate = true; }
  // ---------- progresso pelos eventos do jogo ----------
  ['abate', 'medicao', 'marcado', 'dgfim', 'erguer', 'procurado'].forEach(ev => J.EV.addEventListener(ev, () => { const m = atual(); if (!m || !S.miss.aceita || m.ev !== ev || S.miss.prog >= m.meta) return; S.miss.prog++; J.salva(); atualizaRastreio();
    if (S.miss.prog >= m.meta) J.sistema(`Missão <b>${m.tit}</b> concluída! Volte e fale com o <b>${NOME}</b> pra pegar a recompensa.`, false, '📜 MISSÃO'); }));
  // ---------- rastreador de missão na tela ----------
  const rast = document.createElement('div'); rast.id = 'missRast'; rast.style.cssText = 'position:fixed;left:12px;top:142px;z-index:5;max-width:min(46vw,300px);pointer-events:none;font-family:system-ui;text-shadow:0 2px 5px #000;color:#e8f4ff';
  document.body.appendChild(rast); const css = document.createElement('style'); css.textContent = `@media (orientation: portrait) { #missRast { top: 104px !important; } } #missRast b { color: #ffd23c; } #missRast small { display: block; font-size: 11px; opacity: .9; }`; document.head.appendChild(css);
  function atualizaRastreio() { const m = atual(); if (!m) { rast.innerHTML = ''; return; } rast.innerHTML = !S.miss.aceita ? `<div style="font-size:12px">📜 <b>Missão nova!</b><small>Fale com o ${NOME}.</small></div>` : `<div style="font-size:12px">📜 <b>${m.tit}</b> ${Math.min(S.miss.prog, m.meta)}/${m.meta}<small>${S.miss.prog >= m.meta ? '✅ Volte ao ' + NOME + '.' : m.txt}</small></div>`; desenhaMarca(); }
  // ---------- janela de diálogo ----------
  const jan = document.createElement('div'); jan.className = 'sis'; jan.id = 'missJan'; jan.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:13;width:min(92vw,420px);padding:14px 16px;display:none;text-align:left';
  document.body.appendChild(jan); ['touchstart', 'mousedown'].forEach(e => jan.addEventListener(e, ev => ev.stopPropagation(), { passive: true }));
  function abre() { const m = atual(); jan.style.display = 'block';
    if (!m) { jan.innerHTML = `<h3>${NOME}</h3><p style="font-size:14px;line-height:1.4">Você já é um caçador de verdade. Não tenho mais nada pra te ensinar. Agora é com você!</p><button class="fx" id="mFecha" style="margin-top:12px;width:100%;padding:10px;border-radius:6px;border:1.5px solid #58c8ff;background:transparent;color:#e8f4ff;font-weight:800">Valeu!</button>`; }
    else { const pronta = S.miss.aceita && S.miss.prog >= m.meta, rec = `⭐ ${m.xp} XP · 🪙 ${m.ouro}` + (m.item ? ` · ${m.item[1]}x ${({ pocao: 'Poção', algema: 'Algema', mana: 'Pedra de Mana' })[m.item[0]]}` : '');
      jan.innerHTML = `<h3>${NOME}</h3><p style="font-size:14px;line-height:1.4;font-style:italic">"${pronta ? 'Mandou bem! Aqui está a sua recompensa.' : m.fala}"</p>
        <div style="margin-top:10px;padding:10px;border-radius:8px;background:rgba(255,210,60,.08);border:1px solid rgba(255,210,60,.35)"><b style="color:#ffd23c">📜 Missão ${S.miss.i + 1}/${MISSOES.length}: ${m.tit}</b><div style="font-size:13px;margin-top:4px">${m.txt}</div><div style="font-size:12px;margin-top:6px;opacity:.9">Progresso: <b>${Math.min(S.miss.prog, m.meta)}/${m.meta}</b> · Recompensa: ${rec}</div></div>
        <div style="display:flex;gap:8px;margin-top:12px">${pronta ? '<button id="mOk" style="flex:1;padding:11px;border-radius:6px;border:0;background:linear-gradient(180deg,#ffd23c,#c8901a);color:#1a1004;font-weight:900">ENTREGAR</button>' : S.miss.aceita ? '' : '<button id="mOk" style="flex:1;padding:11px;border-radius:6px;border:0;background:linear-gradient(180deg,#6a7aff,#3a2ad0);color:#fff;font-weight:900">ACEITAR</button>'}<button id="mFecha" style="flex:1;padding:11px;border-radius:6px;border:1.5px solid #58c8ff;background:transparent;color:#e8f4ff;font-weight:800">Fechar</button></div>`;
      const ok = $('mOk'); if (ok) ok.addEventListener('click', () => { if (pronta) entrega(); else { S.miss.aceita = true; S.miss.prog = 0; J.salva(); J.sistema(`Missão aceita: <b>${m.tit}</b>.`, false, '📜 MISSÃO'); if (m.guia === 'assoc') { const [x, z] = J.portaAssoc(); J.guia(x, z); } } atualizaRastreio(); abre(); }); }
    $('mFecha').addEventListener('click', () => { jan.style.display = 'none'; }); }
  function entrega() { const m = atual(); S.moedas = (S.moedas || 0) + m.ouro; if (m.item) S.inv[m.item[0]] = (S.inv[m.item[0]] || 0) + m.item[1]; J.ganhaXp(m.xp); J.bip(1300); J.particulas(J.jog.g.position.x, 1.2, J.jog.g.position.z, '#ffd23c', 26, 4, 1);
    J.sistema(`Recompensa: <b>${m.xp} XP</b> e <b>${m.ouro} de ouro</b>${m.item ? ' + itens na mochila' : ''}.`, false, '🎁 ' + m.tit.toUpperCase()); S.miss = { i: S.miss.i + 1, aceita: false, prog: 0 }; J.salva(); }
  // ---------- botão "Falar" e laço ----------
  const bt = document.createElement('button'); bt.className = 'bt sis'; bt.id = 'bFalar'; bt.style.cssText = 'left:50%;bottom:210px;transform:translateX(-50%);width:auto;height:auto;border-radius:8px;padding:10px 22px;font-size:15px;display:none'; bt.textContent = '💬 Falar com ' + NOME; document.body.appendChild(bt);
  bt.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); abre(); }, { passive: false }); bt.addEventListener('mousedown', e => { e.stopPropagation(); abre(); });
  let t = 0, last = performance.now();
  (function laco() { requestAnimationFrame(laco); const agora = performance.now(), dt = Math.min(0.05, (agora - last) / 1000); last = agora; t += dt; const q = J.jog.g.position, o = npc.ossos;
    npc.g.visible = !J.jog.emDG && !J.emSala; const d = Math.hypot(q.x - npc.pos.x, q.z - npc.pos.z);
    // fica parado respirando, de braços cruzados pra trás, e olha pra você quando chega perto
    pose(o.LeftArm, 1.15, 0, -0.25); pose(o.RightArm, 1.15, 0, 0.25); pose(o.LeftForeArm, 0, 0, 0.6); pose(o.RightForeArm, 0, 0, -0.6); pose(o.Spine, 0.02 + Math.sin(t * 1.3) * 0.025, 0, 0); pose(o.Head, Math.sin(t * 0.7) * 0.05, 0, 0);
    if (d < 9) { const alvo = Math.atan2(q.x - npc.pos.x, q.z - npc.pos.z); npc.g.rotation.y += Math.atan2(Math.sin(alvo - npc.g.rotation.y), Math.cos(alvo - npc.g.rotation.y)) * Math.min(1, dt * 4); }
    if (d < 0.9 && d > 0.001) { q.x = npc.pos.x + (q.x - npc.pos.x) / d * 0.9; q.z = npc.pos.z + (q.z - npc.pos.z) / d * 0.9; }
    marca.position.y = 2.35 + Math.sin(t * 3) * 0.08; bt.style.display = d < 3.2 && npc.g.visible && jan.style.display !== 'block' ? 'block' : 'none'; if (d > 5 && jan.style.display === 'block') jan.style.display = 'none'; })();
  atualizaRastreio(); setInterval(atualizaRastreio, 2000);
  if (!S.miss.vistoGuia) { S.miss.vistoGuia = 1; J.salva(); setTimeout(() => { J.guiaObj(npc.pos); J.sistema(`O <b>${NOME}</b> tem missões pra você ganhar nível. Siga a seta até ele!`, false, '📜 MISSÕES'); }, 12000); }
  window.__missao = { npc, abre, MISSOES };
})();
