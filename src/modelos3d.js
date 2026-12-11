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
  const M3D = { lobo: { url: 'modelos/monstros/predador.glb', alt: 1.2, quad: 1 }, goblin: { url: 'modelos/monstros/alien.glb', alt: 1.3 }, esqueleto: { url: 'modelos/monstros/esqueleto.glb', alt: 2.0 }, troll: { url: 'modelos/monstros/rocha.glb', alt: 2.6, quad: 1 }, cogumelo: { url: 'modelos/monstros/ciclope.glb', alt: 2.2 }, espectro: { url: 'modelos/monstros/espirito.glb', alt: 2.3 }, gosma: { url: 'modelos/monstros/mimico.glb', alt: 1.3, quad: 1 } }; // os que ainda não existem continuam no visual low poly const M3DC = {};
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
