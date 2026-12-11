  // ===================== PERSONAGENS 3D PRONTOS (KayKit Adventurers, CC0) — escolhidos na tela "Edite seu personagem" =====================
  // O herói pode trocar o boneco de sempre por um modelo 3D com esqueleto e animações de verdade (parado, andar, correr, pular, golpe, morrer).
  const KK = [['classico', 'Clássico'], ['Knight', 'Cavaleiro'], ['Barbarian', 'Bárbaro'], ['Mage', 'Maga'], ['Rogue', 'Ladina'], ['Rogue_Hooded', 'Encapuzada'], ['Ranger', 'Patrulheiro'], ['Druid', 'Druida'], ['Engineer', 'Engenheiro']];
  const KKD = { gltf: {}, anims: null, alt: {} }; const kkLoader = typeof GLTFLoader === 'function' ? new GLTFLoader() : null;
  const kkCarrega = url => new Promise((ok, erro) => kkLoader.load(url, ok, undefined, erro));
  function kkAnims() { return KKD.anims || (KKD.anims = Promise.all(['Rig_Medium_MovementBasic', 'Rig_Medium_General'].map(n => kkCarrega('modelos/kaykit/animacoes/' + n + '.glb'))).then(l => l.flatMap(g => g.animations))); }
  function kkModelo(nome) { return KKD.gltf[nome] || (KKD.gltf[nome] = kkCarrega('modelos/kaykit/' + nome + '.glb')); }
  const KKH = { rotArma: [-Math.PI / 2, 0, 0], nome: null, obj: null, mix: null, acoes: {}, atual: null, ult: new T3.Vector3(), vel: 0, pedido: 0, golpeT: 0, atkAnt: 9, escondidos: new Set(), maoPai: null };
  // o boneco de sempre some (camada 31), menos a arma na mão e os brilhos
  function kkEscondeCorpo() { if (!KKH.obj) return; heroi.traverse(m => { if (!(m.isMesh || m.isLine || m.isPoints) || m.layers.mask !== 1) return; let o = m; while (o && o !== heroi) { if (o === KKH.obj || o === maoG || o === maoE || o === costasG) return; o = o.parent; } m.layers.set(31); KKH.escondidos.add(m); }); }
  function kkMostraCorpo() { KKH.escondidos.forEach(m => m.layers.set(0)); KKH.escondidos.clear(); }
  // escala que deixa o objeto do tamanho certo dentro do osso (o esqueleto do modelo tem outra escala)
  function kkEscala(g, osso) { heroi.updateMatrixWorld(true); const ws = new T3.Vector3(); osso.getWorldScale(ws); g.scale.setScalar(heroi.scale.x / (ws.x || 1)); }
  function kkPoeNaMao() { if (!KKH.obj) return; [[maoG, 'handslotr'], [maoE, 'handslotl']].forEach(([g, n]) => { const osso = KKH.obj.getObjectByName(n) || KKH.obj.getObjectByName(n.slice(0, -1) + '.' + n.slice(-1)); if (!osso) return; osso.add(g); g.position.set(0, 0.02, 0); g.rotation.set(KKH.rotArma[0], KKH.rotArma[1], KKH.rotArma[2]); kkEscala(g, osso); }); }
  poeNaMao = (orig => function () { orig(); kkPoeNaMao(); })(poeNaMao);
  function kkTira() { if (KKH.obj) { if (maoG.parent && maoG.parent !== heroi.userData.P.elR && maoG.parent !== costasG) { [maoG, maoE].forEach(g => g.scale.setScalar(1)); const P0 = heroi.userData.P; P0.elR.add(maoG); maoG.position.set(0, -0.33, 0.05); maoG.quaternion.identity(); P0.elL.add(maoE); maoE.position.set(0, -0.33, 0.05); maoE.quaternion.identity(); } if (KKH.costasPai && costasG.parent !== KKH.costasPai) { KKH.costasPai.add(costasG); costasG.position.set(0, 0, 0); costasG.scale.setScalar(1); } heroi.remove(KKH.obj); KKH.obj = null; KKH.mix = null; KKH.acoes = {}; KKH.atual = null; } KKH.nome = null; kkMostraCorpo(); }
  async function kkVeste(nome) { const pedido = ++KKH.pedido; if (nome === KKH.nome && KKH.obj) return; kkTira(); if (!nome || nome === 'classico' || !kkLoader || typeof SkeletonUtils === 'undefined') return;
    try { const [g, anims] = await Promise.all([kkModelo(nome), kkAnims()]); if (pedido !== KKH.pedido) return;
      const o = SkeletonUtils.clone(g.scene); if (!KKD.alt[nome]) { const b = new T3.Box3().setFromObject(g.scene); KKD.alt[nome] = Math.max(0.5, b.max.y - b.min.y); }
      const S = 1.75 / KKD.alt[nome]; o.scale.setScalar(S); o.userData.naoVis = true;
      o.traverse(m => { m.userData.naoVis = true; m.userData.naoBloco = m.userData.mcVest = true; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; if (m.material && m.material.map) m.material.map.anisotropy = 4; } });
      heroi.add(o); KKH.obj = o; KKH.nome = nome; KKH.ult.copy(heroi.position);
      KKH.mix = new T3.AnimationMixer(o); anims.forEach(c => { KKH.acoes[c.name] = KKH.mix.clipAction(c); });
      ['Throw', 'Use_Item', 'Hit_A', 'PickUp', 'Interact', 'Jump_Start', 'Jump_Land'].forEach(k => { const a = KKH.acoes[k]; if (a) { a.setLoop(T3.LoopOnce, 1); a.clampWhenFinished = true; } });
      ['Death_A'].forEach(k => { const a = KKH.acoes[k]; if (a) { a.setLoop(T3.LoopOnce, 1); a.clampWhenFinished = true; } });
      kkToca('Idle_A', 0);
      // as armas vão pras mãos do modelo e as costas passam a ser o peito dele
      KKH.costasPai = KKH.costasPai || costasG.parent; const peito = o.getObjectByName('chest'); if (peito) { peito.add(costasG); kkEscala(costasG, peito); costasG.position.set(0, -0.35, 0.02); }
      if (naMao) kkPoeNaMao();
      kkEscondeCorpo(); setTimeout(() => { try { fazRetrato(); } catch (e) {} }, 300);
    } catch (e) { console.warn('modelo 3D', e); if (pedido === KKH.pedido) { aviso('Não consegui carregar o personagem 3D. Ficou o clássico.', '#ff8a6a'); kkTira(); } } }
  function kkToca(nome, fade) { const a = KKH.acoes[nome]; if (!a || KKH.atual === a) return; if (KKH.atual) KKH.atual.fadeOut(fade == null ? 0.2 : fade); a.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(fade == null ? 0.2 : fade).play(); KKH.atual = a; }
  // animação certa a cada momento (parado / andando / correndo / no ar / golpe / caído)
  let kkT0 = performance.now(), kkEsc = 0;
  (function kkLaco(agora) { requestAnimationFrame(kkLaco); const dt = Math.min(0.1, (agora - kkT0) / 1000); kkT0 = agora; if (!KKH.obj || !KKH.mix) return;
    const p = heroi.position, d = Math.hypot(p.x - KKH.ult.x, p.z - KKH.ult.z); KKH.ult.copy(p); const v = dt > 0 && d < 3 ? d / dt : 0; KKH.vel += (v - KKH.vel) * Math.min(1, dt * 10);
    if (atkT < KKH.atkAnt && atkT < 0.2) { KKH.golpeT = 0.55; const a = KKH.acoes.Throw; if (a) { if (KKH.atual) KKH.atual.fadeOut(0.08); a.reset().setEffectiveTimeScale(1.9).setEffectiveWeight(1).fadeIn(0.06).play(); KKH.atual = a; } } KKH.atkAnt = atkT;
    if (KKH.golpeT > 0) KKH.golpeT -= dt;
    else if (vida <= 0 || desmaiado) kkToca('Death_A', 0.15);
    else if (!noChao) kkToca('Jump_Idle', 0.15);
    else if (KKH.vel > 4.3) kkToca('Running_A');
    else if (KKH.vel > 0.35) kkToca('Walking_A');
    else kkToca('Idle_A', 0.3);
    if (KKH.atual === KKH.acoes.Walking_A) KKH.atual.setEffectiveTimeScale(clamp(KKH.vel / 2.6, 0.7, 1.6)); else if (KKH.atual === KKH.acoes.Running_A) KKH.atual.setEffectiveTimeScale(clamp(KKH.vel / 6, 0.8, 1.5));
    KKH.mix.update(dt); kkEsc -= dt; if (kkEsc <= 0) { kkEsc = 0.5; kkEscondeCorpo(); } })(kkT0);
  // tela "Edite seu personagem": fileira com os personagens 3D
  function kkDesenhaEscolha() { const el = $('cr-kk'); if (!el) return; const V = AR.visual; el.innerHTML = ''; const atual = V.modelo || 'classico';
    KK.forEach(([k, nm]) => { const b = document.createElement('button'); b.className = 'crb kk' + (k === atual ? ' on' : ''); b.innerHTML = (k === 'classico' ? '<span class="kk-cl">🧍</span>' : `<img src="icones/kk_${k}.png" alt="">`) + `<b>${nm}</b>`;
      tapBtn(b, () => { V.modelo = k; salvaAR(); kkVeste(k); kkDesenhaEscolha(); aviso(k === 'classico' ? '🧍 Personagem clássico' : '✨ Personagem: ' + nm, '#7ad8ff'); }); el.appendChild(b); }); }
  desenhaCriar = (orig => function (passo) { orig(passo); if (passo === 2) kkDesenhaEscolha(); })(desenhaCriar);
  if (AR.visual && AR.visual.modelo && AR.visual.modelo !== 'classico') kkVeste(AR.visual.modelo);
  window.__kk = { veste: kkVeste, H: KKH };
  // ===================== MONSTROS 3D REALISTAS (gerados no Hunyuan3D, simplificados pra rodar no celular) =====================
  // o modelo entra no lugar do boneco do bicho; as patas andam por um truque no shader (as partes perto do chão balançam em diagonal)
  const M3D = { lobo: { url: 'modelos/monstros/predador.glb', alt: 1.2, quad: 1 }, goblin: { url: 'modelos/monstros/alien.glb', alt: 1.3 }, esqueleto: { url: 'modelos/monstros/esqueleto.glb', alt: 2.0 }, troll: { url: 'modelos/monstros/rocha.glb', alt: 2.6, quad: 1 }, cogumelo: { url: 'modelos/monstros/ciclope.glb', alt: 2.2 }, espectro: { url: 'modelos/monstros/espirito.glb', alt: 2.3 }, gosma: { url: 'modelos/monstros/mimico.glb', alt: 1.3, quad: 1 } }; const M3DC = {}; // os que ainda não existem continuam no visual low poly
  function m3dVeste(e) { const cfg = M3D[e.tipo]; if (!cfg || e.m3d || !kkLoader) return; e.m3d = 'carregando';
    (M3DC[e.tipo] || (M3DC[e.tipo] = kkCarrega(cfg.url))).then(g => { if (!e.g.parent) return;
      const o = g.scene.clone(true); const bb = new T3.Box3().setFromObject(g.scene), S = cfg.alt / Math.max(0.01, bb.max.y - bb.min.y); o.scale.setScalar(S); o.position.y = -bb.min.y * S;
      const U = { uFase: { value: Math.random() * 6.28 }, uAmp: { value: 0 }, uChao: { value: bb.min.y }, uTopo: { value: bb.min.y + (bb.max.y - bb.min.y) * 0.5 }, uQuad: { value: cfg.quad ? 1 : 0 } };
      o.traverse(m => { m.userData.naoBloco = m.userData.mcVest = true; if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true;
        const mt = m.material.clone(); mt.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'uniform float uFase, uAmp, uChao, uTopo, uQuad;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          float pe = clamp((uTopo - position.y) / (uTopo - uChao), 0.0, 1.0); pe *= pe;
          float d = uQuad > 0.5 ? abs(step(0.0, position.z) - step(0.0, position.x)) : step(0.0, position.x); float ph = uFase + 3.14159 * d;
          transformed.z += sin(ph) * uAmp * pe; transformed.y += max(0.0, cos(ph)) * uAmp * 0.6 * pe;`); }; mt.customProgramCacheKey = () => 'm3d-anda'; m.material = mt; });
      e.b.children.forEach(c => c.traverse(m => { if (m.isMesh || m.isSprite) m.visible = false; })); e.b.add(o); e.m3d = o; e.m3dU = U; e.m3dUlt = e.g.position.clone(); e.m3dVel = 0;
    }).catch(err => { console.warn('monstro 3D', err); e.m3d = 'erro'; }); }
  let m3dT0 = performance.now();
  (function m3dLaco(agora) { requestAnimationFrame(m3dLaco); const dt = Math.min(0.1, (agora - m3dT0) / 1000); m3dT0 = agora; if (typeof FERAS === 'undefined') return;
    FERAS.forEach(e => { if (!M3D[e.tipo]) return; if (!e.m3d) { m3dVeste(e); return; } if (!e.m3dU) return; const p = e.g.position, d = Math.hypot(p.x - e.m3dUlt.x, p.z - e.m3dUlt.z); e.m3dUlt.copy(p);
      const v = dt > 0 && d < 2 ? d / dt : 0; e.m3dVel += (v - e.m3dVel) * Math.min(1, dt * 8); const anda = e.morto ? 0 : clamp(e.m3dVel / 3, 0, 1.4);
      e.m3dU.uFase.value += dt * (4 + e.m3dVel * 2.2); e.m3dU.uAmp.value += ((anda > 0.05 ? 0.09 + anda * 0.05 : 0) - e.m3dU.uAmp.value) * Math.min(1, dt * 8); }); })(m3dT0);
  // ===================== PETS 3D (os mesmos personagens KayKit, em miniatura) — à venda na loja da Elysia (aba Pets) =====================
  // andam do seu lado, correm atrás quando você corre e atacam os bichos perto, cada um do seu jeito
  const KKPET = { Knight: ['Mini Cavaleiro', 'corta com a espada (onda de corte)', '#e8eef8', 1.0, 6, 1.6], Barbarian: ['Mini Bárbaro', 'golpe pesado que deixa o bicho tonto', '#ffb060', 1.15, 5, 2.0],
    Mage: ['Mini Maga', 'bola de magia roxa de longe', '#c070ff', 0.9, 14, 1.8], Rogue: ['Mini Ladina', 'adagas rápidas', '#d8dce8', 0.6, 11, 1.0], Rogue_Hooded: ['Mini Encapuzada', 'adaga envenenada', '#7aff6a', 0.75, 11, 1.3],
    Ranger: ['Mini Patrulheiro', 'flechas de longe', '#ffe08a', 0.8, 16, 1.4], Druid: ['Mini Druida', 'espinhos da floresta e cura você um pouco', '#6aff9a', 0.8, 12, 2.2], Engineer: ['Mini Engenheiro', 'bomba que explode em área', '#ff8a3a', 1.2, 10, 2.6] };
  Object.keys(KKPET).forEach((k, i) => { const [nome, jeito] = KKPET[k]; PETS['kk_' + k] = { nome, preco: 1200 + i * 150, desc: 'Pet 3D: anda do seu lado e ataca os bichos — ' + jeito + '.', icone: `<img class="ico big" src="icones/kk_${k}.png" alt="" draggable="false">` }; });
  const PK = { nome: null, obj: null, mix: null, acoes: {}, atual: null, pedido: 0, cd: 1, golpeT: 0, ult: new T3.Vector3(), vel: 0, cura: 0 };
  function pkToca(n, f) { const a = PK.acoes[n]; if (!a || PK.atual === a) return; if (PK.atual) PK.atual.fadeOut(f == null ? 0.2 : f); a.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(f == null ? 0.2 : f).play(); PK.atual = a; }
  function pkTira() { if (PK.obj) world.remove(PK.obj); PK.obj = null; PK.mix = null; PK.acoes = {}; PK.atual = null; PK.nome = null; }
  async function pkVeste(k) { const pedido = ++PK.pedido; pkTira(); const nome = k && k.startsWith('kk_') ? k.slice(3) : null; if (!nome || !kkLoader) return;
    try { const [g, anims] = await Promise.all([kkModelo(nome), kkAnims()]); if (pedido !== PK.pedido) return; const o = SkeletonUtils.clone(g.scene);
      if (!KKD.alt[nome]) { const b = new T3.Box3().setFromObject(g.scene); KKD.alt[nome] = Math.max(0.5, b.max.y - b.min.y); } o.scale.setScalar(0.85 / KKD.alt[nome]);
      o.traverse(m => { m.userData.naoBloco = m.userData.mcVest = m.userData.naoVis = true; if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
      const p = heroi.position; o.position.set(p.x - 1, p.y, p.z - 1); world.add(o); PK.obj = o; PK.nome = nome; PK.ult.copy(o.position);
      PK.mix = new T3.AnimationMixer(o); anims.forEach(c => { PK.acoes[c.name] = PK.mix.clipAction(c); }); ['Throw', 'Use_Item'].forEach(n => { const a = PK.acoes[n]; if (a) { a.setLoop(T3.LoopOnce, 1); a.clampWhenFinished = true; } }); pkToca('Idle_A', 0);
    } catch (e) { console.warn('pet 3D', e); } }
  petChama = (orig => function (k) { orig(k); pkVeste(AR.pet); })(petChama);
  let pkT0 = performance.now();
  (function pkLaco(agora) { requestAnimationFrame(pkLaco); const dt = Math.min(0.1, (agora - pkT0) / 1000); pkT0 = agora;
    const quer = AR.pet && AR.pet.startsWith('kk_') && AR.pets.includes(AR.pet) ? AR.pet.slice(3) : null; if (quer !== PK.nome && PK.pedido === PK.pedidoVisto) { PK.pedidoVisto = -1; } if (quer && quer !== PK.nome && PK.esperando !== quer) { PK.esperando = quer; pkVeste('kk_' + quer).then(() => { PK.esperando = null; }); } if (!quer && PK.obj) pkTira();
    if (!PK.obj || !PK.mix) return; const o = PK.obj; o.visible = !dentro; const p = heroi.position;
    // vai pro lado de trás do herói; se ficar longe demais, aparece do lado
    const tx = p.x + Math.cos(facing) * -1.2 - Math.sin(facing) * 0.5, tz = p.z - Math.sin(facing) * -1.2 - Math.cos(facing) * 0.5; const dx = tx - o.position.x, dz = tz - o.position.z, dd = Math.hypot(dx, dz);
    if (dd > 25) { o.position.set(tx, p.y, tz); } else if (dd > 0.25 && PK.golpeT <= 0) { const v = Math.min(dd * 3.2, 9) * dt; o.position.x += dx / dd * v; o.position.z += dz / dd * v; o.rotation.y += Math.atan2(Math.sin(Math.atan2(dx, dz) - o.rotation.y), Math.cos(Math.atan2(dx, dz) - o.rotation.y)) * Math.min(1, dt * 10); }
    o.position.y += (p.y - o.position.y) * Math.min(1, dt * 10);
    const vv = Math.hypot(o.position.x - PK.ult.x, o.position.z - PK.ult.z) / Math.max(dt, 0.001); PK.ult.copy(o.position); PK.vel += (vv - PK.vel) * Math.min(1, dt * 10);
    // ataque
    const [, , cor, tam, alc, cd] = KKPET[PK.nome]; PK.cd -= dt; if (PK.golpeT > 0) PK.golpeT -= dt;
    if (PK.cd <= 0 && !dentro) { const alvo = maisPerto(alc); PK.cd = alvo ? cd : 0.4;
      if (alvo) { const ang = Math.atan2(alvo.g.position.x - o.position.x, alvo.g.position.z - o.position.z); o.rotation.y = ang; PK.golpeT = 0.45; const a = PK.acoes.Throw; if (a) { if (PK.atual) PK.atual.fadeOut(0.05); a.reset().setEffectiveTimeScale(1.8).fadeIn(0.05).play(); PK.atual = a; }
        const op = { tam }; if (PK.nome === 'Barbarian') op.stun = 1.2; if (PK.nome === 'Rogue_Hooded') op.veneno = true; if (PK.nome === 'Engineer') op.explode = { r: 2.6, dano: 16 * atkMult(), tipo: 'fogo' }; if (PK.nome === 'Mage') op.fura = true;
        setTimeout(() => { if (!PK.obj) return; const q = PK.obj.position; proj(q.x, q.y + 0.55, q.z, ang, cor, (PK.nome === 'Barbarian' ? 16 : PK.nome === 'Rogue' ? 7 : 11) * atkMult(), 20, alc + 2, op); try { som('clique', 0.25, 1.6); } catch (e) {} }, 180);
        if (PK.nome === 'Druid') { const c = Math.round(VIDA_MAX * 0.03); vida = Math.min(VIDA_MAX, vida + c); } } }
    if (PK.golpeT > 0) {} else if (PK.vel > 4) pkToca('Running_A'); else if (PK.vel > 0.3) pkToca('Walking_A'); else pkToca('Idle_A', 0.3);
    PK.mix.update(dt); })(pkT0);
