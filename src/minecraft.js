  // ===================== MODO MINECRAFT (padrão) =====================
  // Mundo em blocos com texturas pixel 16x16 (grama, tábua, pedregulho, folha, tronco, tijolo, vidro, porta),
  // personagens no formato do Steve (cabeça cúbica com rosto pixel), telhados em degrau, céu azul com nuvens quadradas.
  // Desliga em Configurações → "Visual" (ou abrindo o jogo com ?blocos=0).
  if (BLOCOS) (() => {
    // ---------- texturas pixel (em tons de cinza: a cor de cada peça pinta por cima) ----------
    const MCT = {};
    function mcTex(nome, w, h, px, seed) { const R = rng(seed || 7);
      const t = canvasTex(w, h, g => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = px(x, y, R); if (v == null) continue; if (typeof v === 'string') g.fillStyle = v; else { const c = Math.round(clamp(v) * 255); g.fillStyle = `rgb(${c},${c},${c})`; } g.fillRect(x, y, 1, 1); } });
      t.magFilter = T3.NearestFilter; t.minFilter = T3.NearestMipmapLinearFilter; t.anisotropy = 1; t.wrapS = t.wrapT = T3.RepeatWrapping; t.userData.mc = nome; MCT[nome] = t; return t; }
    mcTex('grama', 16, 16, (x, y, R) => { const u = R(); return u < 0.1 ? 0.66 : u < 0.2 ? 0.98 : 0.8 + R() * 0.12; }, 11);
    mcTex('caminho', 16, 16, (x, y, R) => { const u = R(); return u < 0.12 ? 0.7 : 0.84 + R() * 0.16; }, 12);
    mcTex('areia', 16, 16, (x, y, R) => 0.86 + R() * 0.14, 13);
    mcTex('neve', 16, 16, (x, y, R) => 0.93 + R() * 0.07, 14);
    mcTex('pedra', 16, 16, (x, y, R) => { const u = R(); return u < 0.08 ? 0.62 : 0.76 + R() * 0.16; }, 15);
    mcTex('ruido', 16, 16, (x, y, R) => 0.86 + R() * 0.14, 16);
    mcTex('pelo', 8, 8, (x, y, R) => 0.82 + R() * 0.18, 17);
    mcTex('pano', 8, 8, (x, y, R) => 0.86 + R() * 0.14, 18);
    mcTex('folha', 16, 16, (x, y, R) => { const u = R(); return u < 0.14 ? 0.34 : u < 0.3 ? 0.95 : 0.62 + R() * 0.26; }, 19);
    mcTex('agua', 16, 16, (x, y, R) => ((x + y * 3) % 11 === 0 ? 1 : 0.76 + R() * 0.12), 20);
    mcTex('tabua', 16, 16, (x, y, R) => { const f = y >> 2, ly = y & 3; if (ly === 3) return 0.56; if (x === [3, 11, 7, 14][f]) return 0.6; return (ly === 0 ? 0.94 : 0.84) + R() * 0.08 - ((x * 7 + f * 5) % 6 === 0 ? 0.08 : 0); }, 21);
    mcTex('tronco', 16, 16, (x, y, R) => [0.72, 0.88, 0.78, 0.92, 0.68, 0.84, 0.8, 0.94, 0.72, 0.88, 0.76, 0.9, 0.7, 0.84, 0.8, 0.92][x] - R() * 0.1, 22);
    { const Rs = rng(23), S = []; for (let i = 0; i < 10; i++) S.push([Rs() * 16, Rs() * 16, 0.68 + Rs() * 0.28]);
      const perto = (x, y) => { const d = S.map(([sx, sy, v]) => { let dx = Math.abs(x + 0.5 - sx), dy = Math.abs(y + 0.5 - sy); dx = Math.min(dx, 16 - dx); dy = Math.min(dy, 16 - dy); return [dx * dx + dy * dy, v]; }).sort((a, b) => a[0] - b[0]); return d; };
      mcTex('pedregulho', 16, 16, (x, y, R) => { const d = perto(x, y); if (Math.sqrt(d[1][0]) - Math.sqrt(d[0][0]) < 0.9) return 0.42; return d[0][1] - R() * 0.08; }, 24); }
    mcTex('tijoloPedra', 16, 16, (x, y, R) => { const off = (y >> 3) % 2 ? 8 : 0; if (y % 8 === 7 || (x + off) % 16 === 15) return 0.48; if (y % 8 === 0 || (x + off) % 16 === 0) return 0.95; return 0.76 + R() * 0.12; }, 25);
    mcTex('tijolos', 16, 16, (x, y, R) => { const off = (y >> 2) % 2 ? 4 : 0; if (y % 4 === 3 || (x + off) % 8 === 7) return '#c9c2b8'; const l = 36 + R() * 12; return `hsl(9,52%,${l}%)`; }, 26);
    mcTex('janela', 16, 16, (x, y) => { if (x === 0 || y === 0 || x === 15 || y === 15) return 0.3; if (x === 7 || x === 8 || y === 7 || y === 8) return 0.42; if ((x === 3 && y === 3) || (x === 4 && y === 4) || (x === 11 && y === 10) || (x === 12 && y === 11)) return 0.8; return 1; }, 27);
    mcTex('porta', 16, 32, (x, y, R) => { if (x === 0 || x === 15 || y === 0 || y === 31) return 0.42; if (y >= 3 && y <= 11 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12))) return 0.22; if (x === 12 && (y === 18 || y === 19)) return 0.25; if (x === 5 || x === 10 || y === 14) return 0.6; return 0.8 + R() * 0.12; }, 28);
    const q = v => v > 6 ? Math.round(v) : Math.max(0.5, Math.round(v * 2) / 2); // repetição arredondada: menos materiais diferentes (mais leve no celular)
    const texRep = {}; function tex(nome, rx, ry) { rx = q(rx); ry = q(ry); const k = nome + '|' + rx + '|' + ry; if (!texRep[k]) { const t = MCT[nome].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; texRep[k] = t; } return texRep[k]; }
    const matCache = {}; function matPara(orig, nome, rx, ry, tinta) { rx = q(rx); ry = q(ry); const k = orig.uuid + '|' + nome + '|' + rx + '|' + ry + '|' + tinta; if (!matCache[k]) { const m = orig.clone(); m.map = tex(nome, rx, ry); m.color.set(tinta); m.needsUpdate = true; matCache[k] = m; } return matCache[k]; }

    // (blocos e degraus: mcJunta, mcDegraus e mcCubifica ficam no jogo.js, porque as casas juntadas são feitas antes)
    const MONTE = mcDegraus(6, 2), COPA = mcDegraus(3, 1.7), CAIXA = mcJunta([new T3.BoxGeometry(1, 1, 1)]); const cubifica = mcCubifica;
    const _ws = new T3.Vector3(); OUTM.visible = false; // sem contorno preto: no Minecraft os blocos não têm borda

    // ---------- que bloco é cada peça (pela marca ou pela cor) ----------
    const PAREDES = [['tabua', '#c49a62'], ['tijoloPedra', '#b4b4b4'], ['tabua', '#e0cf98'], ['tijolos', '#ffffff'], ['tabua', '#93694a'], ['pedregulho', '#ababab']];
    const TELHAS = ['#6b4528', '#8a5a34', '#4a2f1c', '#7a4e30', '#5c4632'];
    const casaN = new Map(); function nCasa(m) { const g = m.parent || m; if (!casaN.has(g)) casaN.set(g, casaN.size); return casaN.get(g); }
    function tipoDe(m, hex, sx, sy, sz, plano) { const c = new T3.Color(hex), H = {}; c.getHSL(H); const h = H.h, s = H.s, l = H.l; const alto = sy > Math.max(sx, sz) * 1.6;
      if (plano) { if (h > 0.19 && h < 0.47 && s > 0.18) return 'grama'; if (h > 0.5 && h < 0.66 && s > 0.2) return 'agua'; if (s < 0.12 && l > 0.85) return 'neve'; if (h > 0.05 && h < 0.17 && l > 0.5) return 'caminho'; if (s < 0.14) return 'pedregulho'; return 'ruido'; }
      if (h > 0.19 && h < 0.47 && s > 0.18) return 'folha';
      if (h > 0.5 && h < 0.66 && s > 0.2 && m.material.transparent) return 'agua';
      if (h >= 0.0 && h < 0.13 && s > 0.2 && l < 0.52) { if (sy > 1.1 && sy < 2.8 && Math.min(sx, sz) < 0.16 && Math.max(sx, sz) < 1.5) return 'porta'; return alto ? 'tronco' : 'tabua'; }
      if (s < 0.12) { if (l > 0.86) return 'neve'; return Math.max(sx, sy, sz) > 0.6 ? 'pedregulho' : 'pedra'; }
      if (h > 0.05 && h < 0.17 && l >= 0.52) return 'areia';
      return 'ruido'; }
    // peças juntadas numa geometria só (sem UV): cria UV em metros, projetando pela direção de cada face
    function uvMetros(g) { const p = g.attributes.position, n = g.attributes.normal; if (!p || !n) return false; const uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v; if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); } uv[i * 2] = u; uv[i * 2 + 1] = v; }
      g.setAttribute('uv', new T3.BufferAttribute(uv, 2)); return true; }
    // cor média de uma imagem (pra trocar pisos pintados por blocos da mesma cor)
    const _medCv = document.createElement('canvas'); _medCv.width = _medCv.height = 1; const _medG = _medCv.getContext('2d', { willReadFrequently: true });
    function corMedia(img) { try { _medG.clearRect(0, 0, 1, 1); _medG.drawImage(img, 0, 0, 1, 1); const d = _medG.getImageData(0, 0, 1, 1).data; return '#' + new T3.Color(d[0] / 255, d[1] / 255, d[2] / 255).getHexString(); } catch (e) { return null; } }
    // uma peça do cenário ganha a textura de bloco
    function veste(m, fera) { if (!m.isMesh || m.isSprite || m.userData.mcVest) return; const mats = Array.isArray(m.material) ? m.material : [m.material]; const mt = mats[0]; if (!mt || !mt.color || mats.length > 1) return; m.userData.mcVest = true;
      const hex = '#' + mt.color.getHexString();
      // janelas acesas (blocos de luz amarelos)
      if (mt.isMeshBasicMaterial) { if (hex === '#ffc468' && m.geometry === BOX) m.material = matPara(mt, 'janela', 1, 1, hex); return; }
      if (!(mt.isMeshToonMaterial || mt.isMeshStandardMaterial || mt.isMeshLambertMaterial || mt.isMeshPhongMaterial)) return;
      if (m.isInstancedMesh) return veste_inst(m, mt, hex);
      let marca = mt.map && mt.map.userData && mt.map.userData.mc; if (marca === 'pano' || marca === 'pelo') marca = null;
      m.getWorldScale(_ws); const gp = m.geometry.parameters || {}; const tp = m.geometry.type;
      if (mt.map && !marca) { // já tem desenho próprio: só pisos grandes viram bloco (placas e brasões ficam como estão)
        const w = (gp.width || (gp.outerRadius || gp.radius || 0) * 2) * _ws.x, d = (gp.height || (gp.outerRadius || gp.radius || 0) * 2) * _ws.y;
        if (!/^(Plane|Circle|Ring)Geometry$/.test(tp) || mt.transparent || Math.min(w, d) < 6 || !mt.map.image) return;
        const med = corMedia(mt.map.image); if (!med) return; const C = new T3.Color(med), H = {}; C.getHSL(H);
        m.material = matPara(mt, H.s < 0.25 ? 'tijoloPedra' : 'caminho', w, d, med); return; }
      if (tp === 'BufferGeometry' && !m.geometry.attributes.uv) { if (!uvMetros(m.geometry)) return; // casas juntadas numa malha só
        const i = CORES_PAREDE.indexOf(hex); if (i >= 0) { const [t, cor] = PAREDES[i % PAREDES.length]; m.material = matPara(mt, t, 1, 1, cor); return; }
        const t = fera ? 'pelo' : tipoDe(m, hex, 1, 1, 1, false); m.material = matPara(mt, t === 'porta' ? 'tabua' : t, 1, 1, hex); return; }
      if (marca) { const r = mt.map.userData.rep || [mt.map.repeat.x * 8, mt.map.repeat.y * 8]; m.material = matPara(mt, marca, r[0], r[1], marca === 'grama' ? '#7fbd4e' : '#ffffff'); return; }
      const plano = /^(Plane|Circle|Ring)Geometry$/.test(tp);
      if (plano) { const w = (gp.width || (gp.outerRadius || gp.radius || 1) * 2) * _ws.x, d = (gp.height || (gp.outerRadius || gp.radius || 1) * 2) * _ws.y; const t = fera ? 'pelo' : tipoDe(m, hex, w, 0.01, d, true); m.material = matPara(mt, t, t === 'pelo' ? 1 : w, t === 'pelo' ? 1 : d, t === 'grama' ? '#7fbd4e' : hex); return; }
      if (fera) { m.material = matPara(mt, 'pelo', 1, 1, hex); return; }
      const sx = _ws.x, sy = _ws.y, sz = _ws.z;
      if (m.userData.telhado) { m.material = matPara(mt, 'tabua', m.scale.x, m.scale.y, TELHAS[nCasa(m) % TELHAS.length]); return; }
      if (CORES_PAREDE.includes(hex) && sy > 1.5) { const [t, cor] = PAREDES[nCasa(m) % PAREDES.length]; m.material = matPara(mt, t, Math.max(sx, sz), sy, cor); return; }
      const t = m.userData.mc || tipoDe(m, hex, sx, sy, sz, false);
      if (t === 'porta') { m.material = matPara(mt, 'porta', 1, 1, hex); return; }
      const rx = t === 'ruido' || t === 'pedra' ? Math.max(1, Math.round(Math.max(sx, sz))) : Math.max(sx, sz), ry = t === 'ruido' || t === 'pedra' ? Math.max(1, Math.round(sy)) : sy;
      m.material = matPara(mt, t, Math.max(0.5, rx), Math.max(0.5, ry), hex); }
    // florestas e montanhas da borda (InstancedMesh de cones)
    function veste_inst(m, mt, hex) { const tp = m.geometry.type; if (!/^(Cone|Cylinder)Geometry$/.test(tp)) return; const t = tipoDe(m, hex, 1, 2, 1, false);
      if (tp === 'CylinderGeometry') { m.geometry = CAIXA; m.scale.set(0.55, 1, 0.55); m.material = matPara(mt, 'tronco', 1, 3, hex); return; }
      if (t === 'folha') { m.geometry = COPA; m.material = matPara(mt, 'folha', 3, 5, '#3f7a34'); return; }
      if (t === 'neve') { m.geometry = COPA; m.material = matPara(mt, 'neve', 3, 3, '#f4f8ff'); return; }
      m.geometry = MONTE; m.material = matPara(mt, 'pedra', 30, 60, hex); }

    // ---------- personagem estilo Steve ----------
    const corH = (hex, k) => { const c = new T3.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
    // cabeça: 6 lados 8x8 (direita, esquerda, topo, baixo, frente, trás)
    const ROSTO = {
      curto: { f: ['HHHHHHHH', 'HHHHHHHH', 'HssssssH', 'ssssssss', 'swissiws', 'sssnnsss', 'ssmmmmss', 'ssssssss'], l: ['HHHHHHHH', 'HHHHHHHH', 'ssssHHHH', 'sssssHHH', 'sssseess', 'sssseess', 'ssssssss', 'ssssssss'], t: ['HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH'], b: ['HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'ssssssss', 'ssssssss', 'ssssssss'] },
      espetado: { f: ['HHHHHHHH', 'HHHHHHHH', 'HsHssHsH', 'ssssssss', 'swissiws', 'sssnnsss', 'ssmmmmss', 'ssssssss'] },
      longo: { f: ['HHHHHHHH', 'HHHHHHHH', 'HssssssH', 'HssssssH', 'HwissiwH', 'HssnnssH', 'HsmmmmsH', 'HssssssH'], l: ['HHHHHHHH', 'HHHHHHHH', 'sssHHHHH', 'sssHHHHH', 'sssHHHHH', 'sssHHHHH', 'sssHHHHH', 'sssHHHHH'], b: ['HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH'] },
      careca: { f: ['ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'swissiws', 'sssnnsss', 'ssmmmmss', 'ssssssss'], l: ['ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'sssseess', 'sssseess', 'ssssssss', 'ssssssss'], t: ['ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'ssssssss'], b: ['ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'ssssssss'] },
      moicano: { f: ['sssHHsss', 'ssssssss', 'ssssssss', 'ssssssss', 'swissiws', 'sssnnsss', 'ssmmmmss', 'ssssssss'], l: ['ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'sssseess', 'sssseess', 'ssssssss', 'ssssssss'], t: ['sssHHsss', 'sssHHsss', 'sssHHsss', 'sssHHsss', 'sssHHsss', 'sssHHsss', 'sssHHsss', 'sssHHsss'], b: ['sssHHsss', 'sssHHsss', 'sssHHsss', 'ssssssss', 'ssssssss', 'ssssssss', 'ssssssss', 'ssssssss'] } };
    ROSTO.rabo = Object.assign({}, ROSTO.curto, { b: ROSTO.longo.b }); ROSTO.trancas = Object.assign({}, ROSTO.longo);
    const ESTILO = { leo: 'espetado', espetado: 'espetado', short: 'curto', curto: 'curto', long: 'longo', longo: 'longo', pig: 'trancas', bald: 'careca', careca: 'careca', rabo: 'rabo', moicano: 'moicano' };
    function desenhaCab(cvs, est, pele, olho, cab) { const E = Object.assign({}, ROSTO.curto, ROSTO[est] || {}); const P = { H: cab, s: pele, e: corH(pele, 0.82), n: corH(pele, 0.86), m: corH(pele, 0.55), w: '#ffffff', i: olho };
      const lados = [E.l, E.l.map(r => r.split('').reverse().join('')), E.t, null, E.f, E.b];
      lados.forEach((rows, k) => { const g = cvs[k].getContext('2d'); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = rows ? P[rows[y][x]] : P.s; g.fillRect(x, y, 1, 1); } }); }
    function cabecaMats(est, pele, olho, cab) { const cvs = [], mats = []; for (let k = 0; k < 6; k++) { const c = document.createElement('canvas'); c.width = c.height = 8; cvs.push(c); }
      desenhaCab(cvs, est, pele, olho, cab);
      cvs.forEach(c => { const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.magFilter = t.minFilter = T3.NearestFilter; t.generateMipmaps = false; mats.push(new T3.MeshToonMaterial({ map: t, gradientMap: GRAD })); });
      return { cvs, mats, redesenha(e, p, o, c) { desenhaCab(cvs, e, p, o, c); mats.forEach(m => { m.map.needsUpdate = true; }); } }; }
    const comPano = new Set(); function pano(m) { if (!m || comPano.has(m)) return m; comPano.add(m); if (!m.map) { m.map = MCT.pano; m.needsUpdate = true; } return m; }
    // ---------- PERSONAGEM LOW POLY (estilo da imagem: facetas, cores lisas, cabelo em pontas, ombreiras e punhos) ----------
    // geometria facetada: cada vértice ganha um empurrãozinho fixo e as faces ficam retas (flat shading)
    function lpGeo(g, jit, seed, molda) { const R = rng(seed || 5), p = g.attributes.position, mapa = new Map();
      for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (molda) [x, y, z] = molda(x, y, z); const k = x.toFixed(3) + ',' + y.toFixed(3) + ',' + z.toFixed(3); if (!mapa.has(k)) mapa.set(k, [(R() - 0.5) * jit, (R() - 0.5) * jit, (R() - 0.5) * jit]); const d = mapa.get(k); p.setXYZ(i, x + d[0], y + d[1], z + d[2]); }
      const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); n.computeBoundingSphere(); return n; }
    const LP = {
      caixa: lpGeo(new T3.BoxGeometry(1, 1, 1, 2, 2, 2), 0.09, 31),
      membro: lpGeo(new T3.CylinderGeometry(0.5, 0.4, 1, 6, 2), 0.07, 32),
      tronco: lpGeo(new T3.CylinderGeometry(0.5, 0.36, 1, 7, 2), 0.05, 33),
      ombro: lpGeo(new T3.DodecahedronGeometry(0.5, 0), 0.08, 34, (x, y, z) => [x, y < -0.15 ? -0.15 : y, z]),
      cabeca: lpGeo(new T3.BoxGeometry(1, 1, 1, 2, 3, 2), 0.05, 35, (x, y, z) => { const k = y < -0.1 ? 0.74 : y < 0.2 ? 0.96 : 0.9; return [x * k, y, z * (y < -0.1 && z > 0 ? 0.9 : 1)]; }),
      cabelo: lpGeo(new T3.DodecahedronGeometry(0.5, 0), 0.06, 36),
      ponta: lpGeo(new T3.ConeGeometry(0.5, 1, 4), 0.04, 37),
      bota: lpGeo(new T3.BoxGeometry(1, 1, 1, 2, 1, 2), 0.06, 38, (x, y, z) => [x, y > 0 && z > 0.1 ? y - 0.35 : y, z]),
      anel: lpGeo(new T3.CylinderGeometry(0.5, 0.5, 1, 7, 1), 0.04, 39) };
    const LPM = {}; function lpMat(hex) { return LPM[hex] || (LPM[hex] = new T3.MeshLambertMaterial({ color: hex, flatShading: true })); }
    function mcChar(ch) { const P = ch.userData && ch.userData.P; if (!P || P.mc) return; P.mc = true; const o = P.o, eh = typeof heroi !== 'undefined' && ch === heroi;
      // herói: materiais próprios (a cor segue a aparência escolhida); os outros dividem por cor
      const M = eh ? (P.lpMats = { pele: new T3.MeshLambertMaterial({ color: o.skin, flatShading: true }), roupa: new T3.MeshLambertMaterial({ color: o.top, flatShading: true }), roupa2: new T3.MeshLambertMaterial({ color: o.top2 || o.top, flatShading: true }), calca: new T3.MeshLambertMaterial({ color: o.pants, flatShading: true }), cab: new T3.MeshLambertMaterial({ color: o.hairC || '#1c1a28', flatShading: true }), olho: new T3.MeshLambertMaterial({ color: o.iris || '#5a3a1e', flatShading: true }) })
        : { pele: lpMat(o.skin), roupa: lpMat(o.top), roupa2: lpMat(o.top2 || o.top), calca: lpMat(o.pants), cab: lpMat(o.hairC || '#1c1a28'), olho: lpMat(o.iris || '#5a3a1e') };
      M.sapato = lpMat(o.shoe || '#3a2a1a'); M.couro = lpMat('#5a3a22'); M.ouro = lpMat('#e0b040'); M.branco = lpMat('#f4f1ea'); M.escuro = lpMat('#1d1820'); M.boca = lpMat(shade(o.skin, 0.62)); M.nariz = lpMat(shade(o.skin, 0.9));
      (P.base || []).forEach(m => m.layers.set(31)); // o corpo antigo some (a câmera e as sombras não enxergam)
      const L = (p, geo, mt, x, y, z, w, h, d, rx, ry, rz) => { const m = new T3.Mesh(geo, mt); m.position.set(x, y, z); m.scale.set(w, h, d); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = true; m.receiveShadow = true; m.userData.naoBloco = m.userData.mcVest = true; p.add(m); return m; };
      o.hipK = 0.9;
      // pelve e pernas
      L(P.hips, LP.caixa, M.calca, 0, -0.03, 0, 0.42, 0.22, 0.28);
      ['L', 'R'].forEach((s, i) => { const sx = i ? 1 : -1, th = P['th' + s], kn = P['kn' + s]; th.position.x = 0.115 * sx;
        L(th, LP.membro, M.calca, 0, -0.21, 0, 0.21, 0.44, 0.21); L(kn, LP.caixa, M.calca, 0, 0.0, 0.035, 0.12, 0.1, 0.06);
        L(kn, LP.membro, M.calca, 0, -0.15, 0, 0.17, 0.3, 0.17); L(kn, LP.anel, M.sapato, 0, -0.29, 0, 0.19, 0.09, 0.2); L(kn, LP.bota, M.sapato, 0, -0.37, 0.04, 0.18, 0.12, 0.28); });
      // tronco: peito largo afinando na cintura, gola, cinto com fivela
      L(P.spine, LP.tronco, M.roupa, 0, 0.33, 0, 0.6, 0.6, 0.36); L(P.spine, LP.caixa, M.roupa2, 0, 0.42, 0.11, 0.4, 0.28, 0.14);
      L(P.spine, LP.anel, M.roupa2, 0, 0.6, 0, 0.24, 0.06, 0.2); L(P.spine, LP.anel, M.couro, 0, 0.07, 0, 0.46, 0.09, 0.32); L(P.spine, LP.caixa, M.ouro, 0, 0.07, 0.16, 0.08, 0.07, 0.03);
      // braços: ombreira, braço, braçadeira e punho fechado
      ['L', 'R'].forEach((s, i) => { const sx = i ? 1 : -1, dentro = -sx, sh = P['sh' + s], el = P['el' + s]; sh.position.set(0.33 * sx, 0.53, 0);
        L(sh, LP.ombro, M.roupa2, 0.03 * sx, 0.03, 0, 0.3, 0.2, 0.3, 0, 0, -0.25 * sx); L(sh, LP.membro, M.roupa, 0, -0.15, 0, 0.165, 0.3, 0.165);
        L(el, LP.membro, M.pele, 0, -0.12, 0, 0.14, 0.24, 0.14); L(el, LP.anel, M.roupa2, 0, -0.16, 0, 0.165, 0.13, 0.165);
        const mao = grp(el, 0, -0.255, 0), fecha = eh && s === 'R'; mao.scale.setScalar(1.2);
        L(mao, LP.caixa, M.pele, 0, -0.045, 0, 0.075, 0.095, 0.1);
        [0.036, 0.012, -0.012, -0.035].forEach((z, j) => { if (fecha) L(mao, LP.caixa, M.pele, dentro * 0.024, -0.1, z, 0.075, 0.04, 0.024, 0, 0, dentro * 0.55);
          else L(mao, LP.caixa, M.pele, dentro * 0.012, -0.115 + (j === 3 ? 0.012 : 0), z, 0.032, j === 1 ? 0.075 : 0.066, 0.024, 0, 0, dentro * 0.3); });
        L(mao, LP.caixa, M.pele, dentro * 0.03, -0.05, 0.056, 0.03, 0.065, 0.032, -0.45, 0, dentro * (fecha ? 0.9 : 0.45)); });
      // pescoço e cabeça angulosa (queixo quadrado)
      P.head.parent.position.y = 0.6; P.head.scale.setScalar(1.25); L(P.head.parent, LP.anel, M.pele, 0, 0.04, 0, 0.1, 0.1, 0.1);
      const H = P.head; L(H, LP.cabeca, M.pele, 0, 0.12, 0.005, 0.25, 0.29, 0.26);
      [-1, 1].forEach(sd => { L(H, LP.caixa, M.branco, sd * 0.055, 0.15, 0.128, 0.05, 0.026, 0.01); L(H, LP.caixa, M.olho, sd * 0.05, 0.15, 0.133, 0.024, 0.026, 0.01); L(H, LP.caixa, M.escuro, sd * 0.048, 0.15, 0.137, 0.01, 0.012, 0.006);
        L(H, LP.caixa, M.cab, sd * 0.055, 0.185, 0.128, 0.07, 0.016, 0.02, 0, 0, sd * -0.2); L(H, LP.caixa, M.pele, sd * 0.128, 0.13, -0.005, 0.03, 0.06, 0.045); });
      L(H, LP.ponta, M.nariz, 0, 0.11, 0.135, 0.04, 0.06, 0.03, 0.35, Math.PI / 4, 0); L(H, LP.caixa, M.boca, 0, 0.05, 0.128, 0.07, 0.014, 0.01);
      // cabelo low poly em pontas (o estilo segue o personagem)
      const est = ESTILO[o.hairStyle || 'leo'] || 'curto'; P.lpCab = {};
      const base = () => L(H, LP.cabelo, M.cab, 0, 0.235, -0.025, 0.34, 0.2, 0.35);
      const pontas = (n, alt) => { const r = []; for (let k = 0; k < n; k++) { const a = -0.9 + k * (1.8 / (n - 1)); r.push(L(H, LP.ponta, M.cab, Math.sin(a) * 0.1, 0.29, 0.07 + Math.cos(a) * 0.05, 0.11, alt, 0.1, 1.0, 0, -Math.sin(a) * 0.7)); } return r; };
      P.lpCab.espetado = [base(), ...pontas(5, 0.15), L(H, LP.ponta, M.cab, 0, 0.33, -0.04, 0.16, 0.17, 0.15, -0.6, 0, 0), L(H, LP.ponta, M.cab, 0, 0.27, -0.15, 0.15, 0.15, 0.13, -1.9, 0, 0)];
      P.lpCab.curto = [base(), ...pontas(4, 0.07)];
      P.lpCab.longo = [base(), ...pontas(4, 0.07), L(H, LP.caixa, M.cab, 0, 0.07, -0.13, 0.29, 0.32, 0.07), L(H, LP.caixa, M.cab, -0.13, 0.08, -0.03, 0.05, 0.24, 0.17), L(H, LP.caixa, M.cab, 0.13, 0.08, -0.03, 0.05, 0.24, 0.17)];
      P.lpCab.rabo = [base(), ...pontas(4, 0.07), L(H, LP.ponta, M.cab, 0, 0.1, -0.2, 0.08, 0.26, 0.08, 2.7, 0, 0)];
      P.lpCab.trancas = [base(), ...pontas(4, 0.07), L(H, LP.membro, M.cab, -0.15, 0.05, -0.03, 0.06, 0.22, 0.06), L(H, LP.membro, M.cab, 0.15, 0.05, -0.03, 0.06, 0.22, 0.06)];
      P.lpCab.moicano = [0, 1, 2, 3].map(k => L(H, LP.ponta, M.cab, 0, 0.29, 0.09 - k * 0.07, 0.05, 0.13, 0.08, -0.3, 0, 0));
      P.lpCab.careca = [];
      Object.keys(P.lpCab).forEach(k => P.lpCab[k].forEach(m => { m.visible = k === est; }));
      // o que já estava pendurado no boneco (chapéu, armadura...) vira facetado também — menos no herói (armas e roupas especiais)
      if (!eh) ch.traverse(m => { if (m.isMesh && !(P.base || []).includes(m) && !m.userData.mcVest && m.material && m.material.color && !m.material.isMeshBasicMaterial && !m.isInstancedMesh) { m.material = lpMat('#' + m.material.color.getHexString()); m.userData.mcVest = true; } }); }
    // herói: cores, olhos e cabelo seguem a aparência escolhida
    function mcHeroi() { if (typeof heroi === 'undefined' || !heroi.userData.P.lpMats) return; const P = heroi.userData.P, V = AR.visual || {}, M = P.lpMats;
      try { M.pele.color.copy(MH.pele.color); M.roupa.color.copy(MH.top.color); M.roupa2.color.copy(MH.top2.color); M.calca.color.copy(MH.calca.color); M.cab.color.copy(MH.cab.color); M.olho.color.copy(MH.olho.color); } catch (e) {}
      try { cabOrig.forEach(m => m.layers.set(31)); Object.values(CABG).forEach(g => g.traverse(m => m.layers.set(31))); } catch (e) {}
      const est = ESTILO[V.cabelo || 'espetado'] || 'espetado'; Object.keys(P.lpCab).forEach(k => P.lpCab[k].forEach(m => { m.visible = k === est; })); }
    // ---------- passada no mundo ----------
    const ehChar = new Set(); CHARS.forEach(c => ehChar.add(c));
    function ehFera(g) { return typeof FERAS !== 'undefined' && FERAS.some(e => e.g === g); }
    function cena(raiz, fera) { const pilha = [raiz];
      while (pilha.length) { const o = pilha.pop(); if (ehChar.has(o)) { mcChar(o); continue; } if (o.isMesh) { cubifica(o); veste(o, fera); } o.children.forEach(c => pilha.push(c)); } }
    // sem neve na vila
    { const NV = TM['#ffffff']; if (NV) vil.traverse(m => { if (m.isMesh && m.material === NV) m.visible = false; }); }
    world.children.forEach(c => { c.userData.mcOk = true; if (ehChar.has(c)) mcChar(c); else cena(c, ehFera(c)); });
    mcHeroi();
    // o que nasce depois (bichos, gente online, salas novas) também vira bloco
    makeChar = (orig => function (o) { const g = orig(o); ehChar.add(g); try { mcChar(g); } catch (e) { console.warn('mc', e); } return g; })(makeChar);
    aplicaVisual = (orig => function (cls) { orig(cls); mcHeroi(); })(aplicaVisual);
    setInterval(() => { world.children.forEach(c => { if (c.userData.mcOk) return; c.userData.mcOk = true; if (ehChar.has(c)) mcChar(c); else if (c.isMesh || c.isGroup) cena(c, ehFera(c)); }); }, 700);

    // ---------- céu do Minecraft: azul, sol quadrado e nuvens de bloco ----------
    Object.assign(MODES.dia, { sky: ['#6c9cf5', '#bcd5ff'], fog: '#c2d8fc', fogN: 60, fogF: 210, ground: '#7a8a5a' });
    Object.assign(MODES.noite, { sky: ['#05081a', '#18244f'], fog: '#141d40' });
    const ceuG = grp(scene); const sol = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ color: '#fff4b8', fog: false, depthWrite: false, toneMapped: false })); sol.scale.setScalar(55); ceuG.add(sol);
    const solMiolo = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ color: '#ffffff', fog: false, depthWrite: false, toneMapped: false })); solMiolo.scale.setScalar(0.62); solMiolo.position.z = 0.01; sol.add(solMiolo);
    const lua = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ color: '#e8ecf8', fog: false, depthWrite: false, toneMapped: false })); lua.scale.setScalar(40); ceuG.add(lua);
    const NUV = 170, nuv = new T3.InstancedMesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.88, fog: false, depthWrite: false, toneMapped: false }), NUV); nuv.frustumCulled = false; ceuG.add(nuv);
    { const R = rng(777), d = new T3.Object3D(); for (let i = 0; i < NUV; i++) { d.position.set((R() - 0.5) * 900, 70 + R() * 6, (R() - 0.5) * 900); d.scale.set(12 + Math.floor(R() * 4) * 8, 4, 12 + Math.floor(R() * 4) * 8); d.updateMatrix(); nuv.setMatrixAt(i, d.matrix); } nuv.instanceMatrix.needsUpdate = true; }
    const solDir = new T3.Vector3(), _cp = new T3.Vector3(); let nuvX = 0, tAnt = performance.now();
    (function ceuMc(now) { requestAnimationFrame(ceuMc); const dt = Math.min(0.1, (now - tAnt) / 1000); tAnt = now; const fora = !dentro && (zona === 'vila' || zona === 'valdren'); ceuG.visible = fora;
      if (!fora) return; cam.getWorldPosition(_cp); const nf = typeof noiteF === 'number' ? noiteF : 0;
      solDir.set(0.35, 0.55, -0.76).normalize(); sol.position.copy(_cp).addScaledVector(solDir, 560); sol.lookAt(_cp); sol.visible = nf < 0.6;
      lua.position.copy(_cp).addScaledVector(solDir, -560).setY(_cp.y + 300); lua.lookAt(_cp); lua.visible = nf > 0.4;
      nuvX = (nuvX + dt * 1.6) % 900; nuv.position.set(Math.round(_cp.x / 900) * 900 + nuvX - 450, 0, Math.round(_cp.z / 900) * 900); nuv.material.opacity = 0.88 - nf * 0.6; })(tAnt);
  })();
