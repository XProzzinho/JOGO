// =====================================================================================
//  LOJA DE ARMAS — a NPC "Armeira Yuna" fica atrás do balcão dentro da Associação dos Caçadores
// =====================================================================================
(function () {
  const J = window.__jogo; if (!J) return; const T = THREE, S = J.S, $ = id => document.getElementById(id);
  const NOME = 'Armeira Yuna', VENDE = ['laminaArcoIris', 'laminaCeleste', 'laminaAbissal', 'laminaEsmeralda', 'laminaSombria', 'lancaCrepusculo', 'lancaSolar', 'espadaGelo'];
  const base = J.SALA.g.position, L = J.SALA.loja; const pos = new T.Vector3(base.x + L.x, 0, base.z + L.z);
  // ---------- NPC ----------
  const g = new T.Group(); g.position.copy(pos); J.scene.add(g); let mix = null;
  Promise.all([J.carrega('../modelos/kaykit/Mage.glb'), J.carrega('../modelos/kaykit/animacoes/Rig_Medium_General.glb')]).then(([m, a]) => { const o = m.scene, b = new T.Box3().setFromObject(o); o.scale.setScalar(1.75 / (b.max.y - b.min.y)); o.traverse(x => { if (x.isMesh) { x.castShadow = true; x.frustumCulled = false; } }); g.add(o);
    mix = new T.AnimationMixer(o); const idle = a.animations.find(c => c.name === 'Idle_B') || a.animations.find(c => c.name === 'Idle_A'); if (idle) mix.clipAction(idle).play(); }).catch(e => console.warn('loja', e));
  const c = document.createElement('canvas'); c.width = 512; c.height = 120; const cg = c.getContext('2d'); cg.textAlign = 'center'; cg.lineWidth = 7; cg.strokeStyle = '#05070d';
  cg.font = '900 40px system-ui'; cg.strokeText(NOME, 256, 46); cg.fillStyle = '#ffd23c'; cg.fillText(NOME, 256, 46); cg.font = '700 30px system-ui'; cg.strokeText('⚔️ Loja de Armas', 256, 98); cg.fillStyle = '#9ad8ff'; cg.fillText('⚔️ Loja de Armas', 256, 98);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(2.6, 0.61, 1); sp.position.y = 2.35; g.add(sp);
  // armas expostas em cima do balcão (girando)
  const vitrine = []; ['laminaAbissal', 'lancaSolar', 'laminaSombria'].forEach((id, i) => { const A = J.ARMAS[id]; J.carrega(A.arq).then(r => { const e = r.scene.clone(true); const tx = new T.TextureLoader().load('../modelos/armas/pride/cor_' + A.tex + '.jpg'); tx.flipY = false; tx.colorSpace = T.SRGBColorSpace;
      e.traverse(m => { if (m.isMesh) m.material = new T.MeshStandardMaterial({ map: tx, roughness: 0.5, emissive: A.cor, emissiveIntensity: 0.15 }); }); const k = 0.9 / (A.ponta - A.base); e.scale.setScalar(k); const p = new T.Group(); p.add(e); e.position.y = -((A.ponta + A.base) / 2) * k; e.rotation.y = Math.PI / 2;
      p.position.set(base.x - 11 + i * 2, 1.4, base.z - 6); p.rotation.z = 0.15; J.scene.add(p); vitrine.push(p); }).catch(() => {}); });
  // ---------- janela da loja ----------
  const jan = document.createElement('div'); jan.className = 'sis'; jan.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:13;width:min(94vw,460px);max-height:90vh;overflow:auto;padding:14px 16px;display:none';
  document.body.appendChild(jan); ['touchstart', 'mousedown', 'wheel'].forEach(e => jan.addEventListener(e, ev => ev.stopPropagation(), { passive: true }));
  function abre() { jan.style.display = 'block'; const ouro = S.moedas || 0;
    jan.innerHTML = `<h3>${NOME} · Loja de Armas</h3><p style="font-size:13px;font-style:italic;margin:0 0 8px">"Bem-vindo, caçador! Armas forjadas com pedras de mana dos portais. Escolha a sua."</p><div style="text-align:right;font-size:13px;margin-bottom:6px">🪙 <b style="color:#ffd23c">${ouro.toLocaleString('pt-BR')}</b> de ouro</div>` +
      VENDE.map(id => { const A = J.ARMAS[id], tem = (S.inv[id] || 0) > 0, na = S.equip === id, pode = ouro >= A.preco;
        return `<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;margin-bottom:7px;border-radius:8px;background:rgba(255,255,255,.04);border:1px solid ${na ? A.cor : 'rgba(88,200,255,.2)'}">
          <div style="width:42px;height:42px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:22px;background:radial-gradient(circle,${A.cor}55,transparent 70%);border:1px solid ${A.cor}">${A.ic || '⚔️'}</div>
          <div style="flex:1;font-size:13px"><b style="color:${A.cor}">${A.nome}</b><div style="font-size:11px;opacity:.85">${A.tipo || 'Espada'} · ⚔️ +${A.atk} de ataque</div></div>
          ${tem ? `<button data-eq="${id}" style="padding:8px 12px;border-radius:6px;border:1.5px solid ${A.cor};background:${na ? A.cor + '33' : 'transparent'};color:#fff;font-weight:800;font-size:12px">${na ? 'Na mão' : 'Empunhar'}</button>`
                : `<button data-c="${id}" ${pode ? '' : 'disabled'} style="padding:8px 12px;border-radius:6px;border:0;background:${pode ? 'linear-gradient(180deg,#ffd23c,#c8901a)' : '#3a4458'};color:${pode ? '#1a1004' : '#8a94a8'};font-weight:900;font-size:12px">🪙 ${A.preco.toLocaleString('pt-BR')}</button>`}</div>`; }).join('') +
      `<button id="lFecha" style="margin-top:6px;width:100%;padding:11px;border-radius:6px;border:1.5px solid #58c8ff;background:transparent;color:#e8f4ff;font-weight:800">Fechar</button>`;
    jan.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => compra(b.dataset.c))); jan.querySelectorAll('[data-eq]').forEach(b => b.addEventListener('click', async () => { const id = b.dataset.eq; await J.equipaArma(S.equip === id ? null : id); abre(); }));
    $('lFecha').addEventListener('click', () => { jan.style.display = 'none'; }); }
  async function compra(id) { const A = J.ARMAS[id]; if ((S.moedas || 0) < A.preco) return; S.moedas -= A.preco; S.inv[id] = 1; J.salva(); J.bip(1300); J.sistema(`Você comprou a <b>${A.nome}</b>! Ela já está na sua mão (e na mochila do celular).`, false, '⚔️ LOJA DE ARMAS'); await J.equipaArma(id); abre(); }
  // ---------- botão e laço ----------
  const bt = document.createElement('button'); bt.className = 'bt sis'; bt.style.cssText = 'left:50%;bottom:210px;transform:translateX(-50%);width:auto;height:auto;border-radius:8px;padding:10px 22px;font-size:15px;display:none'; bt.textContent = '⚔️ Falar com ' + NOME; document.body.appendChild(bt);
  bt.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); abre(); }, { passive: false }); bt.addEventListener('mousedown', e => { e.stopPropagation(); abre(); });
  let last = performance.now(), tt = 0;
  (function laco() { requestAnimationFrame(laco); const agora = performance.now(), dt = Math.min(0.05, (agora - last) / 1000); last = agora; tt += dt; if (!J.emSala) { bt.style.display = 'none'; jan.style.display = 'none'; return; }
    if (mix) mix.update(dt); vitrine.forEach((p, i) => { p.rotation.y = tt * 0.8 + i; }); const q = J.jog.g.position, d = Math.hypot(q.x - pos.x, q.z - (pos.z + 3));
    const alvo = Math.atan2(q.x - pos.x, q.z - pos.z); g.rotation.y += Math.atan2(Math.sin(alvo - g.rotation.y), Math.cos(alvo - g.rotation.y)) * Math.min(1, dt * 3);
    bt.style.display = d < 2.6 && jan.style.display !== 'block' ? 'block' : 'none'; if (d > 4.5) jan.style.display = 'none'; })();
  window.__loja = { abre, pos };
})();
