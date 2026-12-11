// =====================================================================================
//  PORTAIS — CIDADE DOS CAÇADORES  (jogo novo, do zero)
//  Cidade moderna · portais aleatórios de classe S, A, B, C e D · se ninguém fechar em 24 h,
//  acontece a QUEBRA DE DUNGEON e os monstros saem pra destruir a cidade.
// =====================================================================================
(function () {
  const T = THREE, $ = id => document.getElementById(id);
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const TESTE = /teste/.test(location.search);
  const HORA = 3600 * 1000, DIA = 24 * HORA;

  // ---------------- motor ----------------
  const cv = $('cv'); const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.outputColorSpace = T.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); const cam = new T.PerspectiveCamera(58, 1, 0.1, 900);
  function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); } addEventListener('resize', resize); resize();
  const hemi = new T.HemisphereLight('#dfefff', '#4a5060', 1.1); scene.add(hemi);
  const sol = new T.DirectionalLight('#fff3dc', 2.2); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); sol.shadow.bias = -0.0006; scene.add(sol, sol.target);
  scene.fog = new T.Fog('#bcd3ee', 90, 330);
  const ceuCv = document.createElement('canvas'); ceuCv.width = 4; ceuCv.height = 256; const ceuG = ceuCv.getContext('2d'); const ceuT = new T.CanvasTexture(ceuCv); ceuT.colorSpace = T.SRGBColorSpace; scene.background = ceuT;
  function pintaCeu(a, b) { const g = ceuG.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, a); g.addColorStop(1, b); ceuG.fillStyle = g; ceuG.fillRect(0, 0, 4, 256); ceuT.needsUpdate = true; }
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const brilho = (cor, s, op) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: cor, transparent: true, opacity: op == null ? 1 : op, blending: T.AdditiveBlending, depthWrite: false })); m.scale.set(s, s, 1); return m; };
  const FM = {}; const mat = (c, o) => { const k = c + JSON.stringify(o || {}); return FM[k] || (FM[k] = new T.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o || {}))); };
  const GM = {}; const glowM = c => GM[c] || (GM[c] = new T.MeshBasicMaterial({ color: c }));
  const G = { caixa: new T.BoxGeometry(1, 1, 1), ico: new T.IcosahedronGeometry(1, 1), ico0: new T.IcosahedronGeometry(1, 0), cil: new T.CylinderGeometry(1, 1, 1, 7), cone: new T.ConeGeometry(1, 1, 6), dod: new T.DodecahedronGeometry(1, 0) };
  const P = (p, geo, c, x, y, z, sx, sy, sz, rx, ry, rz, glow) => { const m = new T.Mesh(G[geo], glow ? glowM(c) : mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = !glow; p.add(m); return m; };
  const grp = (p, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); if (p) p.add(g); return g; };

  // ---------------- CIDADE ----------------
  const BL = 46, RUA = 12, CAL = 3.5, NB = 10, MEIO = NB * BL / 2;  // quarteirão de 46 m, rua de 12 m, calçada de 3,5 m, 10x10 quarteirões
  const cidade = grp(scene);
  const COL = []; let TELHADOS = null; // prédios: {x0,x1,z0,z1,i,hp,max,h}
  // chão com ruas, faixas, faixas de pedestre, calçadas e praças (tudo no shader: leve no celular)
  const chaoMat = new T.MeshLambertMaterial({ color: '#ffffff' });
  chaoMat.onBeforeCompile = sh => {
    sh.uniforms.uMeio = { value: MEIO };
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vWP; uniform float uMeio;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec2 p = vWP.xz + uMeio; float BL = ${BL.toFixed(1)}, RUA = ${RUA.toFixed(1)}, CAL = ${CAL.toFixed(1)};
        vec2 c = mod(p, BL); vec2 q = floor(p / BL);
        bool fora = p.x < 0.0 || p.y < 0.0 || p.x > BL * ${NB.toFixed(1)} + RUA || p.y > BL * ${NB.toFixed(1)} + RUA;
        float rx = step(c.x, RUA), rz = step(c.y, RUA); float rua = max(rx, rz);
        float n = h21(floor(vWP.xz * 3.0)) * 0.06;
        vec3 cor;
        if (fora) { cor = vec3(0.30, 0.45, 0.25) + n; }
        else if (rua > 0.5) {
          cor = vec3(0.17, 0.18, 0.2) + n * 0.6;
          float cx = abs(c.x - RUA * 0.5), cz = abs(c.y - RUA * 0.5);
          if (rx > 0.5 && rz < 0.5 && cx < 0.12 && fract(p.y / 6.0) < 0.55) cor = vec3(0.95, 0.78, 0.2);
          if (rz > 0.5 && rx < 0.5 && cz < 0.12 && fract(p.x / 6.0) < 0.55) cor = vec3(0.95, 0.78, 0.2);
          if (rx > 0.5 && rz < 0.5 && (c.y < RUA + 3.0 || c.y > BL - 3.0) && fract(p.x / 1.2) < 0.5) cor = vec3(0.9);
          if (rz > 0.5 && rx < 0.5 && (c.x < RUA + 3.0 || c.x > BL - 3.0) && fract(p.y / 1.2) < 0.5) cor = vec3(0.9);
        } else {
          vec2 d = min(c - RUA, BL - c);
          if (min(d.x, d.y) < CAL) { cor = vec3(0.62, 0.63, 0.65) + n; vec2 t = fract(vWP.xz / 1.5); if (t.x < 0.04 || t.y < 0.04) cor *= 0.85; if (min(d.x, d.y) < 0.25) cor = vec3(0.5); }
          else { float tipo = h21(q * 1.7 + 3.1); cor = tipo < 0.18 ? vec3(0.33, 0.52, 0.27) + n : vec3(0.52, 0.52, 0.5) + n; }
        }
        diffuseColor.rgb = cor;
      }`);
  };
  const chao = new T.Mesh(new T.PlaneGeometry(MEIO * 2 + 400, MEIO * 2 + 400), chaoMat); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; chao.position.set(RUA / 2, 0, RUA / 2); cidade.add(chao);
  const h21 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const tipoQ = (qx, qz) => h21(qx * 1.7 + 3.1, qz * 1.7 + 3.1); // mesmo sorteio do shader: < 0.18 = parque
  // prédios: um InstancedMesh só, janelas desenhadas no shader (acendem à noite)
  const PALETA = ['#8a8f99', '#a8a49a', '#6f7a88', '#b9b3a8', '#7d6a5c', '#4f6f8f', '#9aa6b3', '#c2b8a3', '#5a6370', '#8c5a48'];
  const predMat = new T.MeshLambertMaterial({ color: '#ffffff' }); const U_NOITE = { value: 0 };
  predMat.onBeforeCompile = sh => {
    sh.uniforms.uNoite = U_NOITE;
    sh.vertexShader = 'varying vec3 vWP; varying vec3 vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wp4 = vec4(transformed, 1.0); vec3 wn = objectNormal;
      #ifdef USE_INSTANCING
        wp4 = instanceMatrix * wp4; wn = mat3(instanceMatrix) * wn;
      #endif
      vWP = (modelMatrix * wp4).xyz; vWN = normalize(mat3(modelMatrix) * wn);`);
    sh.fragmentShader = `varying vec3 vWP; varying vec3 vWN; uniform float uNoite; float vJan = 0.0, vAceso = 0.0;
      float hh(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
      ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      {
        float vert = 1.0 - step(0.5, abs(vWN.y));
        float u = abs(vWN.x) > 0.5 ? vWP.z : vWP.x;
        vec2 cel = vec2(u / 2.6, vWP.y / 3.3); vec2 f = fract(cel);
        float baixo = step(vWP.y, 3.3);
        float jan = vert * (baixo > 0.5 ? step(0.08, f.x) * step(f.x, 0.92) * step(0.12, f.y) * step(f.y, 0.8) : step(0.2, f.x) * step(f.x, 0.8) * step(0.28, f.y) * step(f.y, 0.82));
        vJan = jan; vAceso = step(0.6, hh(floor(cel) + floor(vWP.xz * 0.05) * 7.0));
        vec3 vidro = mix(vec3(0.16, 0.22, 0.3), vec3(0.45, 0.6, 0.75), clamp(f.y * 0.8, 0.0, 1.0));
        vidro *= 1.0 - uNoite * 0.75 * (1.0 - vAceso);
        diffuseColor.rgb = mix(diffuseColor.rgb * (0.92 + 0.08 * step(0.5, fract(vWP.y / 3.3))), vidro, jan * 0.85);
        if (vWN.y > 0.5) diffuseColor.rgb *= 0.72;
      }`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += vJan * vAceso * uNoite * vec3(1.0, 0.78, 0.42) * 0.4;`);
  };
  const lotes = []; { const R = rng(2026);
    for (let qx = 0; qx < NB; qx++) for (let qz = 0; qz < NB; qz++) {
      if (tipoQ(qx, qz) < 0.18) continue; // parque/praça
      const x0 = qx * BL + RUA + CAL - MEIO, z0 = qz * BL + RUA + CAL - MEIO, L = BL - RUA - 2 * CAL;
      const dc = Math.hypot(qx - NB / 2 + 0.5, qz - NB / 2 + 0.5) / (NB / 2); const alto = 1 - clamp(dc, 0, 1);
      const div = R() < 0.35 ? 1 : R() < 0.6 ? 2 : 4; const n = div === 4 ? 2 : 1, m = div >= 2 ? 2 : 1; const gap = 1.6;
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const w = (L - gap * (n - 1)) / n, d = (L - gap * (m - 1)) / m; const h = 8 + Math.pow(R(), 1.6) * (14 + alto * 70) + (div === 1 ? alto * 25 : 0);
        lotes.push({ x: x0 + i * (w + gap) + w / 2, z: z0 + j * (d + gap) + d / 2, w: w * (0.82 + R() * 0.16), d: d * (0.82 + R() * 0.16), h, alto, div, cor: PALETA[Math.floor(R() * PALETA.length)] }); } } }
  const predios = new T.InstancedMesh(G.caixa, predMat, lotes.length); predios.castShadow = true; predios.receiveShadow = true;
  const _m4 = new T.Matrix4(), _q = new T.Quaternion(), _v = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color();
  function poePredio(i, fator) { const L = lotes[i]; if (L.refs) { L.refs.forEach(([im, k]) => { im.setMatrixAt(k, _m4.compose(_v.set(L.mx, 0, L.mz), _q.setFromAxisAngle(_s.set(0, 1, 0), L.mr), _s.set(L.mk, L.mk * L.mky * Math.max(0.08, fator), L.mk))); im.instanceMatrix.needsUpdate = true; }); return; } const h = Math.max(1.2, L.h * fator); predios.setMatrixAt(i, _m4.compose(_v.set(L.x, h / 2, L.z), _q.identity(), _s.set(L.w, h, L.d))); predios.instanceMatrix.needsUpdate = true; }
  lotes.forEach((L, i) => { poePredio(i, 1); predios.setColorAt(i, _c.set(L.cor)); COL.push({ x0: L.x - L.w / 2, x1: L.x + L.w / 2, z0: L.z - L.d / 2, z1: L.z + L.d / 2, i, hp: 300 + L.h * 8, max: 300 + L.h * 8, h: L.h }); });
  cidade.add(predios);
  // telhados: caixas de ar-condicionado e caixas d'água
  { const R = rng(77), lst = []; lotes.forEach(L => { const k = 1 + Math.floor(R() * 3); for (let i = 0; i < k; i++) lst.push([L.x + (R() - 0.5) * L.w * 0.6, L.h, L.z + (R() - 0.5) * L.d * 0.6, 1 + R() * 2.5]); });
    const im = new T.InstancedMesh(G.caixa, mat('#7a7f88'), lst.length); lst.forEach(([x, y, z, s], i) => im.setMatrixAt(i, _m4.compose(_v.set(x, y + s * 0.35, z), _q.identity(), _s.set(s, s * 0.7, s)))); cidade.add(im); TELHADOS = im; }
  const CORES_CARRO = ['#d8d8dc', '#1c1c22', '#b8202a', '#2a4a9a', '#e8e8ea', '#6a6a72', '#c8a020', '#2a6a4a'];
  // postes, árvores e carros estacionados
  const LUZES = []; { const R = rng(9), postes = [], arv = [], carros = [];
    for (let qx = 0; qx <= NB; qx++) for (let qz = 0; qz <= NB; qz++) { const cx = qx * BL + RUA / 2 - MEIO, cz = qz * BL + RUA / 2 - MEIO;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => postes.push([cx + sx * (RUA / 2 + 0.8), cz + sz * (RUA / 2 + 0.8)]));
      if (qx < NB && qz < NB) { const parque = tipoQ(qx, qz) < 0.18, x0 = qx * BL + RUA - MEIO, z0 = qz * BL + RUA - MEIO, L = BL - RUA;
        if (parque) for (let k = 0; k < 9; k++) arv.push([x0 + CAL + 2 + R() * (L - 2 * CAL - 4), z0 + CAL + 2 + R() * (L - 2 * CAL - 4), 0.8 + R() * 0.6]);
        for (let k = 0; k < 4; k++) { const t = 4 + R() * (L - 8); [[x0 + t, z0 + 1.6], [x0 + t, z0 + L - 1.6], [x0 + 1.6, z0 + t], [x0 + L - 1.6, z0 + t]].forEach(([x, z], s) => { if (R() < 0.16) arv.push([x, z, 0.7 + R() * 0.3]); }); }
        for (let k = 0; k < 3; k++) { const t = 6 + R() * (L - 12), lado = Math.floor(R() * 4); const p = [[x0 + t, z0 - 1.6, Math.PI / 2], [x0 + t, z0 + L + 1.6, -Math.PI / 2], [x0 - 1.6, z0 + t, Math.PI], [x0 + L + 1.6, z0 + t, 0]][lado]; carros.push(p); } } }
    const poste = new T.InstancedMesh(G.cil, mat('#3a3e46'), postes.length), luz = new T.InstancedMesh(G.caixa, new T.MeshBasicMaterial({ color: '#fff3c8' }), postes.length);
    postes.forEach(([x, z], i) => { poste.setMatrixAt(i, _m4.compose(_v.set(x, 3, z), _q.identity(), _s.set(0.09, 6, 0.09))); luz.setMatrixAt(i, _m4.compose(_v.set(x, 6.05, z), _q.identity(), _s.set(0.5, 0.15, 0.5))); });
    cidade.add(poste, luz); LUZES.push(luz);
    const tronco = new T.InstancedMesh(G.cil, mat('#5a3f2a'), arv.length), copa = new T.InstancedMesh(G.ico0, mat('#3f7a3a'), arv.length); tronco.castShadow = copa.castShadow = true;
    arv.forEach(([x, z, s], i) => { tronco.setMatrixAt(i, _m4.compose(_v.set(x, 1.2 * s, z), _q.identity(), _s.set(0.18 * s, 2.4 * s, 0.18 * s))); copa.setMatrixAt(i, _m4.compose(_v.set(x, 3.2 * s, z), _q.setFromAxisAngle(_s.set(0, 1, 0), R() * 6), _s.set(1.5 * s, 1.6 * s, 1.5 * s))); copa.setColorAt(i, _c.set(['#3f7a3a', '#4a8a3f', '#356a33'][i % 3])); });
    cidade.add(tronco, copa);
    // árvores de verdade (Quaternius): cada lugar sorteia um dos 5 modelos; as de bloquinho ficam só até carregar
    const estac = criaCarros(carros, false); setTimeout(() => carregaPack(arv, carros, tronco, copa, estac).catch(e => console.error('pack falhou', e.message, e.stack.slice(0, 300))), 0); }
  // carros: corpo + cabine (instanciados); alguns andando pelas ruas
  function criaCarros(lista, andando) { const corpo = new T.InstancedMesh(G.caixa, mat('#ffffff'), lista.length), cab = new T.InstancedMesh(G.caixa, mat('#ffffff'), lista.length), R = rng(andando ? 5 : 6);
    corpo.castShadow = cab.castShadow = true; const cs = lista.map(() => CORES_CARRO[Math.floor(R() * CORES_CARRO.length)]);
    const poe = (i, x, z, ry) => { _q.setFromAxisAngle(_s.set(0, 1, 0), ry); corpo.setMatrixAt(i, _m4.compose(_v.set(x, 0.55, z), _q, _s.set(1.8, 0.75, 4.2))); cab.setMatrixAt(i, _m4.compose(_v.set(x, 1.18, z).add(_s.set(0, 0, -0.2).applyQuaternion(_q)), _q, _s.set(1.6, 0.6, 2.2))); };
    lista.forEach((p, i) => { poe(i, p[0], p[1], p[2]); corpo.setColorAt(i, _c.set(cs[i])); cab.setColorAt(i, _c.set('#2a3440')); }); cidade.add(corpo, cab); return { corpo, cab, poe }; }
  const TRANS = []; const transito = (() => { const R = rng(31), lst = []; for (let k = 0; k < 26; k++) { const eixo = R() < 0.5 ? 'x' : 'z', linha = Math.floor(R() * (NB + 1)), dir = R() < 0.5 ? 1 : -1; const pos = (R() - 0.5) * MEIO * 2;
      const fixo = linha * BL + RUA / 2 - MEIO + (eixo === 'x' ? dir : -dir) * 2.4; /* mão direita (Brasil) */ TRANS.push({ eixo, fixo, pos, dir, vel: 7 + R() * 5 }); lst.push([0, 0, 0]); } return criaCarros(lst, true); })();

  // ---------------- PACK DA CIDADE (prédios, carros, semáforos, placas, pessoas) ----------------
  const NCH = 3, CHT = (MEIO * 2 + RUA) / NCH; const chunkDe = (x, z) => clamp(Math.floor((x + MEIO) / CHT), 0, NCH - 1) * NCH + clamp(Math.floor((z + MEIO) / CHT), 0, NCH - 1);
  function partesDe(cena, sombra) { cena.updateMatrixWorld(true); const out = []; cena.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) return; const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
      const ajusta = m0 => { const m = m0.clone(); if ('metalness' in m) { m.metalness = 0; m.roughness = Math.max(0.65, m.roughness); } if (m.transparent && m.opacity > 0.95) { m.transparent = false; m.alphaTest = 0.3; } return m; };
      out.push({ geo, m: Array.isArray(o.material) ? o.material.map(ajusta) : ajusta(o.material) }); }); return out; }
  // junta todas as peças do mesmo material numa malha só (bem menos chamadas de desenho)
  function junta(partes) { const sep = []; partes.forEach(p => { let g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
      if (Array.isArray(p.m)) { const gs = g.groups.length ? g.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }]; gs.forEach(gr => sep.push({ g, ini: gr.start, n: gr.count, m: p.m[gr.materialIndex] || p.m[0] })); }
      else sep.push({ g, ini: 0, n: g.attributes.position.count, m: p.m }); });
    const chave = m => [m.name, m.color && m.color.getHex(), m.map && m.map.uuid, m.alphaTest, m.side, m.vertexColors, m.emissive && m.emissive.getHex()].join('|'); const grupos = new Map();
    sep.forEach(s => { const k = chave(s.m); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(s); });
    return [...grupos.values()].map(lst => { const tot = lst.reduce((a, s) => a + s.n, 0), temUV = lst.some(s => s.g.attributes.uv), temC = lst.some(s => s.g.attributes.color);
      const P = new Float32Array(tot * 3), N = new Float32Array(tot * 3), U = temUV ? new Float32Array(tot * 2) : null, C = temC ? new Float32Array(tot * 3).fill(1) : null; let o = 0;
      lst.forEach(s => { const A = s.g.attributes; for (let i = 0; i < s.n; i++) { const v = s.ini + i, d = o + i; P[d * 3] = A.position.getX(v); P[d * 3 + 1] = A.position.getY(v); P[d * 3 + 2] = A.position.getZ(v);
          if (A.normal) { N[d * 3] = A.normal.getX(v); N[d * 3 + 1] = A.normal.getY(v); N[d * 3 + 2] = A.normal.getZ(v); } if (U && A.uv) { U[d * 2] = A.uv.getX(v); U[d * 2 + 1] = A.uv.getY(v); } if (C && A.color) { C[d * 3] = A.color.getX(v); C[d * 3 + 1] = A.color.getY(v); C[d * 3 + 2] = A.color.getZ(v); } } o += s.n; });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); if (U) g.setAttribute('uv', new T.BufferAttribute(U, 2)); if (C) g.setAttribute('color', new T.BufferAttribute(C, 3));
      const m = lst[0].m; if (C && !m.vertexColors) { m.vertexColors = !!lst.every(s => s.g.attributes.color); } if (!lst.some(s => s.g.attributes.normal)) g.computeVertexNormals(); return { geo: g, m }; }); }
  function normaliza(partes) { const b = new T.Box3(); partes.forEach(p => { p.geo.computeBoundingBox(); b.union(p.geo.boundingBox); }); const c = b.getCenter(new T.Vector3()); partes.forEach(p => p.geo.translate(-c.x, -b.min.y, -c.z)); return b.getSize(new T.Vector3()); }
  // instâncias paradas, separadas em pedaços da cidade (o celular só desenha o pedaço que a câmera vê)
  function kitFixo(partes, lista, sombra) { const por = {}; lista.forEach(it => { const c = chunkDe(it.x, it.z); (por[c] = por[c] || []).push(it); });
    Object.values(por).forEach(arr => partes.forEach(p => { const im = new T.InstancedMesh(p.geo, p.m, arr.length); arr.forEach((it, i) => { im.setMatrixAt(i, it.m4); (it.refs = it.refs || []).push([im, i]); }); im.castShadow = sombra !== false; im.receiveShadow = true; im.computeBoundingSphere(); cidade.add(im); })); }
  function kitMovel(partes, n) { const ims = partes.map(p => { const im = new T.InstancedMesh(p.geo, p.m, n); im.castShadow = true; im.frustumCulled = false; cidade.add(im); return im; }); return { set(i, m4) { ims.forEach(im => im.setMatrixAt(i, m4)); }, upd() { ims.forEach(im => { im.instanceMatrix.needsUpdate = true; }); } }; }
  const mat4 = (x, y, z, ry, sx, sy, sz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ry), new T.Vector3(sx, sy == null ? sx : sy, sz == null ? sx : sz));
  const MC = n => '../modelos/cidade/' + n + '.glb';
  async function carregaPack(arv, carros, tronco, copa, estac) {
    const PN = ['Man', 'Woman', 'Business_Man', 'Casual_Character', 'Worker', 'Suit', 'Punk']; const pedsP = Promise.all(PN.map(n => carrega(MC(n)).catch(() => null)));
    const pega = async (n, sombra) => { try { const g = await carrega(n); const pt = junta(partesDe(g.scene)); return { pt, tam: normaliza(pt), g }; } catch (e) { console.warn('pack', n, e); return null; } };
    // ---- árvores (as que você escolheu) ----
    pega('../modelos/quaternius/Arvores.glb').then(r => { if (!r) return; const tipos = []; const cena = r.g.scene; cena.updateMatrixWorld(true);
      cena.traverse(o => { if (!o.isMesh) return; let n = o; while (n.parent && !/Tree_\d+$/.test(n.name)) n = n.parent; let t = tipos.find(t => t.nome === n.name); if (!t) tipos.push(t = { nome: n.name, partes: [] });
        const geo = o.geometry.clone().applyMatrix4(o.matrixWorld); const m = o.material.clone(); m.metalness = 0; m.roughness = 0.9; if (m.transparent) { m.transparent = false; m.alphaTest = 0.2; m.side = T.DoubleSide; } t.partes.push({ geo, m }); });
      tipos.forEach(t => { const sz = normaliza(t.partes), k = 6 / sz.y; t.partes.forEach(p => p.geo.scale(k, k, k)); t.lst = []; });
      const R2 = rng(123); arv.forEach(a => { const s = a[2] * (0.85 + R2() * 0.4); tipos[Math.floor(R2() * tipos.length)].lst.push({ x: a[0], z: a[1], m4: mat4(a[0], 0, a[1], R2() * 6.28, s) }); });
      tipos.forEach(t => t.lst.length && kitFixo(t.partes, t.lst)); cidade.remove(tronco, copa); });
    // ---- prédios ----
    const NOMES = ['Skyscraper', 'Large_Building', 'Large_Building-ppwtREejXg', 'Apartment_building', 'Building', 'Bar', 'Hotel_Building', 'House_with_driveway', 'Hospital', 'Associacao'];
    const MOD = {}; (await Promise.all(NOMES.map(n => pega(MC(n))))).forEach((r, i) => { if (r) MOD[NOMES[i]] = r; });
    if (Object.keys(MOD).length >= 3) { const R = rng(808), lista = {}; let hosp = 0;
      const escolhe = L => { const op = L.alto > 0.62 ? ['Skyscraper', 'Skyscraper', 'Large_Building', 'Large_Building-ppwtREejXg'] : L.alto > 0.3 ? ['Large_Building', 'Large_Building-ppwtREejXg', 'Apartment_building', 'Building', 'Bar', 'Apartment_building'] : ['House_with_driveway', 'Hotel_Building', 'Building', 'Apartment_building', 'Bar'];
        if (L.div === 1 && hosp < 2 && L.alto > 0.2 && L.alto < 0.6 && R() < 0.3 && MOD.Hospital) { hosp++; return 'Hospital'; } const v = op.filter(n => MOD[n] && n !== 'Associacao'); return v[Math.floor(R() * v.length)] || 'Building'; };
      lotes.forEach((L, i) => { const n = i === ASSOC.i && MOD.Associacao ? 'Associacao' : escolhe(L), M = MOD[n], t = M.tam; const girar = (t.x > t.z) !== (L.w > L.d); const fx = girar ? t.z : t.x, fz = girar ? t.x : t.z;
        const k = Math.min(L.w / fx, L.d / fz) * 0.96; const ky = n === 'Associacao' ? 1.3 : n === 'Skyscraper' ? 0.9 + R() * 0.5 : /Large/.test(n) ? (L.alto > 0.62 ? 1.6 + R() * 1.6 : 1 + R() * 0.6) : 1; const ry = (girar ? Math.PI / 2 : 0) + (R() < 0.5 ? Math.PI : 0);
        L.mx = L.x; L.mz = L.z; L.mr = ry; L.mk = k; L.mky = ky; L.h = t.y * k * ky; const c = COL[i], hw = fx * k / 2, hd = fz * k / 2; c.x0 = L.x - hw; c.x1 = L.x + hw; c.z0 = L.z - hd; c.z1 = L.z + hd; c.h = L.h; c.hp = c.max = 300 + L.h * 8;
        (lista[n] = lista[n] || []).push(L); L.m4 = mat4(L.x, 0, L.z, ry, k, k * ky, k); });
      Object.entries(lista).forEach(([n, arr]) => kitFixo(MOD[n].pt, arr)); cidade.remove(predios); if (TELHADOS) cidade.remove(TELHADOS);
      // outdoors em cima de alguns prédios
      pega(MC('Billboard')).then(r => { if (!r) return; const lst = []; lotes.forEach(L => { if (L.h > 14 && L.h < 45 && R() < 0.12) { const s = 7 / r.tam.x; lst.push({ x: L.x, z: L.z, m4: mat4(L.x, L.h - 0.3, L.z, L.mr, s) }); } }); if (lst.length) kitFixo(r.pt, lst); }); }
    // ---- carros ----
    const CN = ['Car-unqqkULtRU', 'SUV', 'Convertible', 'Car', 'Mitsubishi_L200', 'Police_Car', '1994_Nissan_180MX'];
    const CM = (await Promise.all(CN.map(async n => { const r = await pega(MC(n)); if (r) r.nome = n; return r; }))).filter(Boolean);
    if (CM.length) { CM.forEach((c, ci) => { const k = 4.3 / c.tam.z; c.pt.forEach(p => { p.geo.scale(k, k, k); if (/180MX/.test(c.nome)) p.geo.rotateY(Math.PI); }); });
      const R = rng(55), est = {}; carros.forEach((p, i) => { if (R() > 0.45) return; const ci = Math.floor(R() * CM.length); const ry = p[2]; CARCOL.push({ x: p[0], z: p[1], ry }); (est[ci] = est[ci] || []).push({ x: p[0], z: p[1], m4: mat4(p[0], 0, p[1], ry, 1) }); });
      Object.entries(est).forEach(([ci, arr]) => kitFixo(CM[ci].pt, arr)); cidade.remove(estac.corpo, estac.cab);
      // carros andando
      const usa = TRANS.map((c, i) => i % CM.length), kits = CM.map((c, ci) => { const n = usa.filter(u => u === ci).length; return n ? kitMovel(c.pt, n) : null; }); const idx = usa.map((ci, i) => usa.slice(0, i).filter(u => u === ci).length);
      cidade.remove(transito.corpo, transito.cab); const m = new T.Matrix4();
      transito.poe = (i, x, z, ry) => { const k = kits[usa[i]]; if (k) k.set(idx[i], m.compose(_v.set(x, 0, z), _q.setFromAxisAngle(_s.set(0, 1, 0), ry), _s.set(1, 1, 1))); };
      transito.upd = () => kits.forEach(k => k && k.upd()); }
    // ---- semáforos e placas nas esquinas ----
    const [SEM, PARE] = await Promise.all([pega(MC('Traffic_light-Q6k7Izx6YD')), pega(MC('Stop_sign'))]);
    { const R = rng(66), ls = [], lp = []; for (let qx = 0; qx <= NB; qx++) for (let qz = 0; qz <= NB; qz++) { const cx = qx * BL + RUA / 2 - MEIO, cz = qz * BL + RUA / 2 - MEIO, o = RUA / 2 + 1.4;
        if (SEM && R() < 0.7) { ls.push({ x: cx - o, z: cz - o, m4: mat4(cx - o, 0, cz - o, Math.PI, 3.6 / SEM.tam.y) }); ls.push({ x: cx + o, z: cz + o, m4: mat4(cx + o, 0, cz + o, 0, 3.6 / SEM.tam.y) }); }
        else if (PARE) lp.push({ x: cx + o, z: cz - o, m4: mat4(cx + o, 0, cz - o, Math.PI / 2, 2.6 / PARE.tam.y) }); }
      if (ls.length) kitFixo(SEM.pt, ls); if (lp.length) kitFixo(PARE.pt, lp); }
    // ---- pessoas andando nas calçadas ----
    if (window.SkeletonUtils) { const PG = (await pedsP).filter(Boolean); const R = rng(77);
      for (let i = 0; i < 8 && PG.length; i++) { const g = PG[i % PG.length], o = SkeletonUtils.clone(g.scene); o.updateMatrixWorld(true); const hd = o.getObjectByName('Head'); let k = 1;
        if (hd) { const v = new T.Vector3(); hd.getWorldPosition(v); if (v.y > 0.01) k = 1.6 / v.y; } o.scale.setScalar(k); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
        const mix = new T.AnimationMixer(o), cl = g.animations.find(a => /walk/i.test(a.name) && !/gun|back/i.test(a.name)) || g.animations[0]; if (cl) mix.clipAction(cl).play();
        const qx = Math.floor(R() * NB), qz = Math.floor(R() * NB), x0 = qx * BL + RUA - MEIO + 1.6, z0 = qz * BL + RUA - MEIO + 1.6, Lq = BL - RUA - 3.2;
        const pe = { o, mix, x0, z0, L: Lq, t: R() * Lq * 4, v: 1.3 + R() * 0.4 }; scene.add(o); PEDS.push(pe); } } }
  const PEDS = [];
  function pedsFrame(dt) { const q = jog.g.position; PEDS.forEach(p => { const perto = !jog.emDG && Math.hypot(p.o.position.x - q.x, p.o.position.z - q.z) < 90; p.o.visible = perto;
      const medo = MON.some(m => m.quebra && !m.morto && Math.hypot(m.g.position.x - p.o.position.x, m.g.position.z - p.o.position.z) < 25); p.t = (p.t + dt * p.v * (medo ? 2.6 : 1)) % (p.L * 4); const s = Math.floor(p.t / p.L), u = p.t % p.L;
      const pos = [[p.x0 + u, p.z0, Math.PI / 2], [p.x0 + p.L, p.z0 + u, 0], [p.x0 + p.L - u, p.z0 + p.L, -Math.PI / 2], [p.x0, p.z0 + p.L - u, Math.PI]][s];
      p.o.position.set(pos[0], 0, pos[1]); p.o.rotation.y = pos[2]; if (perto) p.mix.update(dt * (medo ? 2.4 : 1) * p.v / 1.4); }); }
  function naFrente(c, p) { if (c.x == null) return false; const fx = c.eixo === 'x' ? c.dir : 0, fz = c.eixo === 'z' ? c.dir : 0, dx = p.x - c.x, dz = p.z - c.z, f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx); return f > 0 && f < 7 && l < 1.8; }
  function transitoFrame(dt) { const q = jog.g.position; TRANS.forEach((c, i) => { const bloq = (!jog.emDG && naFrente(c, q)) || TRANS.some(o => o !== c && o.eixo === c.eixo && o.dir === c.dir && naFrente(c, o)) || MON.some(m => !m.dg && !m.morto && naFrente(c, m.g.position)); if (!c.parado && !bloq) c.pos += c.dir * c.vel * dt; if (c.pos > MEIO + 20) c.pos = -MEIO - 10; if (c.pos < -MEIO - 20) c.pos = MEIO + 10;
      const x = c.eixo === 'x' ? c.pos : c.fixo, z = c.eixo === 'x' ? c.fixo : c.pos; c.ry = c.eixo === 'x' ? (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (c.dir > 0 ? 0 : Math.PI); transito.poe(i, x, z, c.ry); c.x = x; c.z = z; });
    transito.corpo.instanceMatrix.needsUpdate = transito.cab.instanceMatrix.needsUpdate = true; if (transito.upd) transito.upd(); }
  const CARCOL = []; // carros estacionados (x, z, ângulo)
  function colideCarro(p, r, c) { const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 12) return; const co = Math.cos(c.ry), si = Math.sin(c.ry); let lx = dx * co - dz * si, lz = dx * si + dz * co; const hx = 0.95, hz = 2.25;
    const cx = clamp(lx, -hx, hx), cz = clamp(lz, -hz, hz), ex = lx - cx, ez = lz - cz, d = Math.hypot(ex, ez); if (d >= r) return;
    if (d > 0.0001) { lx = cx + ex / d * r; lz = cz + ez / d * r; } else { const o = [hx - lx, lx + hx, hz - lz, lz + hz], k = o.indexOf(Math.min(...o)); if (k === 0) lx = hx + r; else if (k === 1) lx = -hx - r; else if (k === 2) lz = hz + r; else lz = -hz - r; }
    p.x = c.x + lx * co + lz * si; p.z = c.z - lx * si + lz * co; }
  function colide(p, r) { if (transito.upd && !(p.y > 2.5)) { for (const c of CARCOL) colideCarro(p, r, c); for (const c of TRANS) if (c.x != null) colideCarro(p, r, c); } for (const b of COL) { if (b.morto || p.y > b.h) continue; const cx = clamp(p.x, b.x0, b.x1), cz = clamp(p.z, b.z0, b.z1); const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d < r) { if (d > 0.0001) { p.x = cx + dx / d * r; p.z = cz + dz / d * r; } else { const e = [p.x - b.x0, b.x1 - p.x, p.z - b.z0, b.z1 - p.z], k = e.indexOf(Math.min(...e)); if (k === 0) p.x = b.x0 - r; else if (k === 1) p.x = b.x1 + r; else if (k === 2) p.z = b.z0 - r; else p.z = b.z1 + r; } } }
    const lim = MEIO + 30; p.x = clamp(p.x, -lim, lim); p.z = clamp(p.z, -lim, lim); }

  // ---------------- VFX ----------------
  const FX = [];
  function particulas(x, y, z, cor, n, vel, vida, tam) { for (let i = 0; i < n; i++) { const s = brilho(cor, tam || 0.6, 1); s.position.set(x, y, z); scene.add(s); const a = Math.random() * 6.28, e = Math.random() * 1.2; FX.push({ s, v: new T.Vector3(Math.cos(a) * Math.cos(e) * vel, Math.sin(e) * vel + 1, Math.sin(a) * Math.cos(e) * vel), t: 0, vida: vida || 0.6 }); } }
  function corte(x, y, z, ry, cor, r) { const m = new T.Mesh(new T.TorusGeometry(r || 1.8, 0.07, 4, 24, Math.PI * 1.1), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); m.rotation.set(Math.PI / 2, 0, -ry + Math.PI * 0.45); scene.add(m); FX.push({ m, t: 0, vida: 0.22, giro: 9 }); }
  function onda(x, z, cor, r) { const m = new T.Mesh(new T.RingGeometry(0.3, 0.6, 40), new T.MeshBasicMaterial({ color: cor, transparent: true, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.15, z); scene.add(m); FX.push({ m, t: 0, vida: 0.5, onda: r || 6 }); }
  function fxFrame(dt) { for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.t += dt; const u = f.t / f.vida;
      if (f.s) { f.v.y -= 3 * dt; f.s.position.addScaledVector(f.v, dt); f.s.material.opacity = 1 - u; }
      if (f.m) { if (f.giro) f.m.rotation.z += f.giro * dt; if (f.onda) f.m.scale.setScalar(1 + u * f.onda); f.m.material.opacity = 1 - u; }
      if (u >= 1) { const o = f.s || f.m; scene.remove(o); if (f.m) f.m.geometry.dispose(); FX.splice(i, 1); } } }
  let tremor = 0;
  // números de dano
  const NUMS = []; function numero(x, y, z, txt, cor) { const el = document.createElement('div'); el.textContent = txt; el.style.cssText = `position:fixed;z-index:6;pointer-events:none;font-weight:900;font-size:18px;color:${cor};text-shadow:0 0 6px #000,0 0 10px ${cor}`; document.body.appendChild(el); NUMS.push({ el, p: new T.Vector3(x, y, z), t: 0 }); }
  function numFrame(dt) { for (let i = NUMS.length - 1; i >= 0; i--) { const n = NUMS[i]; n.t += dt; n.p.y += dt * 1.4; _v.copy(n.p).project(cam); n.el.style.left = ((_v.x * 0.5 + 0.5) * innerWidth - 20) + 'px'; n.el.style.top = ((-_v.y * 0.5 + 0.5) * innerHeight) + 'px'; n.el.style.opacity = 1 - n.t; if (n.t > 1 || _v.z > 1) { n.el.remove(); NUMS.splice(i, 1); } } }

  // ---------------- SISTEMA (mensagens) ----------------
  // notificações em pílula: uma por vez no topo; iguais viram contador (x2, x3...)
  const FILA = []; let notAtual = null, notT = 0;
  function sistema(txt, perigo, tit) { tit = tit || (perigo ? '⚠ ALERTA' : 'SISTEMA'); const chave = tit + '|' + txt; bip(perigo ? 220 : 880);
    if (notAtual && notAtual.chave === chave) { notAtual.n++; notAtual.x.textContent = 'x' + notAtual.n; notAtual.x.style.display = ''; notT = Math.max(notT, 1.6); notAtual.el.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], 220); return; }
    const q = FILA.find(f => f.chave === chave); if (q) { q.n++; return; }
    FILA.push({ chave, txt, perigo, tit, n: 1 }); if (FILA.length > 5) { const k = FILA.findIndex(f => !f.perigo); FILA.splice(k >= 0 ? k : 0, 1); } if (!notAtual) proxNot(); }
  function proxNot() { const f = FILA.shift(); if (!f) { notAtual = null; return; } const m = f.tit.match(/^(\p{Extended_Pictographic}️?|\[[^\]]*\]|[⚠✅⬆☠⚔🌀])\s*/u); const ic = m && !m[0].startsWith('[') ? m[1] : (f.perigo ? '⚠️' : '🔷'); const titulo = f.tit.replace(m ? m[0] : '', '').replace(/[\[\]]/g, '').trim() || 'Sistema';
    const el = document.createElement('div'); el.className = 'pilula' + (f.perigo ? ' perigo' : ''); el.innerHTML = `<span class="ic">${ic}</span><span class="tx"><b>${titulo.charAt(0) + titulo.slice(1).toLowerCase()}</b> · ${f.txt}</span><span class="x"${f.n > 1 ? '' : ' style="display:none"'}>x${f.n}</span>`;
    $('msgs').innerHTML = ''; $('msgs').appendChild(el); notAtual = { chave: f.chave, el, x: el.querySelector('.x'), n: f.n }; notT = f.perigo ? 4.2 : 2.8; }
  setInterval(() => { if (!notAtual) return; notT -= 0.1; if (notT <= 0) { const el = notAtual.el; el.style.transition = 'opacity .25s, transform .25s'; el.style.opacity = 0; el.style.transform = 'translateY(-8px)'; notAtual = { chave: null }; setTimeout(() => { el.remove(); proxNot(); }, 260); } }, 100);
  let AC = null; function bip(f) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0.06, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + 0.25); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + 0.26); } catch (e) {} }

  // ---------------- SALVAR ----------------
  const SAVE = 'portais-cidade-v2'; try { localStorage.removeItem('portais-cidade-v1'); } catch (e) {} let S = null; try { S = JSON.parse(localStorage.getItem(SAVE)); } catch (e) {}
  S = Object.assign({ nome: 'Caçador', nv: 1, xp: 0, moedas: 0, portais: [], seq: 0, ultimoPortal: 0, sombras: 0, novo: true }, S || {});
  const salva = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} };
  // classificação vem da ROLETA da Associação (F até SSS)
  const CLASSES = [['F', 30, '#8a8a8a', 0.8], ['E', 25, '#b0b8c0', 0.9], ['D', 18, '#dce6f2', 1], ['C', 12, '#2ad8c8', 1.15], ['B', 8, '#3a8aff', 1.3], ['A', 4.5, '#b04aff', 1.5], ['S', 1.7, '#ff2a4a', 1.8], ['SS', 0.5, '#ff8a2a', 2.2], ['SSS', 0.3, '#ffd23c', 3]];
  const CL = n => CLASSES.find(c => c[0] === n);
  const RANK_CAC = () => S.rank || '?';
  const rankPortal = r => r === 'SSS' || r === 'SS' ? 'S' : r === 'F' || r === 'E' || r === '?' ? 'D' : r;
  const xpPara = nv => Math.round(80 * Math.pow(nv, 1.45));
  S.attr = S.attr || { str: 10, agi: 10, int: 10 }; if (S.pontos == null) S.pontos = 5; S.inv = S.inv || { pocao: 3, mana: 2, chave: 1, adaga: 1, manto: 1 }; if (!S.inv.espadaGelo) S.inv.espadaGelo = 1; S.chat = S.chat || [];
  const EV = new EventTarget(); const emite = (n, d) => EV.dispatchEvent(new CustomEvent(n, { detail: d }));
  const status = () => { const k = S.rank ? CL(S.rank)[3] : 1, a = S.attr, eqA = S.inv.adaga ? 15 : 0, eqG = S.inv.manto ? 12 : 0;
    const eqW = S.equip && ARMAS[S.equip] ? ARMAS[S.equip].atk : 0; return { hp: Math.round((100 + S.nv * 22) * k), mp: Math.round((60 + S.nv * 6 + (a.int - 10) * 4 + (S.armadura === 'sombra' ? 20 : 0)) * k), atk: (12 + S.nv * 3.2 + (a.str - 10) * 1.5 + eqA + eqW) * k, agi: a.agi + eqG, def: (S.armadura && window.ARMADURAS && ARMADURAS[S.armadura] ? ARMADURAS[S.armadura].def : 0), mpX: S.armadura === 'sombra' ? 20 : 0 }; };

  // ---------------- CAÇADOR (modelo 3D KayKit, com fallback) ----------------
  const jog = { g: grp(scene, 0, 0, 0), ry: 0, hp: 100, mp: 60, atkT: 9, combo: 0, dashT: 0, invT: 0, skillCd: 0, dashCd: 0, morto: false, emDG: false, vel: 0 };
  jog.g.position.set(RUA / 2 - MEIO + 5 * BL, 0, RUA / 2 - MEIO + 5 * BL + 6); const p0 = jog.g.position.clone();
  const loader = typeof GLTFLoader === 'function' ? new GLTFLoader() : null; const carrega = u => new Promise((ok, erro) => loader ? loader.load(u, ok, undefined, erro) : erro('sem loader'));
  const ANI = { mix: null, a: {}, atual: null }; let ANIMS = [];
  function toca(n, f, vel) { const a = ANI.a[n]; if (!a) return; if (ANI.atual === a && !vel) return; if (ANI.atual && ANI.atual !== a) ANI.atual.fadeOut(f == null ? 0.18 : f); a.reset().setEffectiveTimeScale(vel || 1).setEffectiveWeight(1).fadeIn(f == null ? 0.18 : f).play(); ANI.atual = a; }
  const base = { g: grp(jog.g) }; P(base.g, 'cil', '#20242c', 0, 0.85, 0, 0.3, 1.1, 0.3); P(base.g, 'ico', '#f0c8a0', 0, 1.6, 0, 0.22, 0.24, 0.22); // boneco reserva enquanto carrega
  const NOMES_Q = { Idle: 'Idle_A', Walk: 'Walking_A', Run: 'Running_A', Sword_Slash: 'Throw', HitRecieve: 'Hit_A', Death: 'Death_A', Interact: 'Use_Item', Roll: 'Roll' };
  let MXR = [Math.PI / 2, 0, 0], HX = { arm: 1.15, lz: 1, ante: 0.35, ombro: 0.3, cotovelo: 1.0 };
  const _hq = new T.Quaternion(), _he = new T.Euler(); const poseH = (b, x, y, z) => { if (b) b.quaternion.copy(b.userData.rest).multiply(_hq.setFromEuler(_he.set(x, y, z))); };
  function animaHeroi(dt) { const o = jog.mixamo; if (!o) return; const v = jog.vel || 0, w = clamp(v / 3, 0, 1), run = clamp((v - 3.5) / 4, 0, 1); jog.fase = (jog.fase || 0) + dt * (v > 0.3 ? 2.2 + v * 1.35 : 1.4); const f = jog.fase;
    if (jog.clipT > 0) { jog.clipT -= dt; if (jog.clipT <= 0 && ANI.a.Equipar) { ANI.a.Equipar.stop(); ANI.atual = null; } return; } // animação do arquivo (sacar a arma) tocando
    if (jog.morto) { jog.mortoT = (jog.mortoT || 0) + dt; jog.modelo.rotation.x = -Math.min(Math.PI / 2, jog.mortoT * 3) ; jog.modelo.position.y = Math.min(0.25, jog.mortoT); return; } else if (jog.mortoT) { jog.mortoT = 0; jog.modelo.rotation.x = 0; jog.modelo.position.y = 0; }
    const at = jog.atkT < 0.34 ? Math.sin(jog.atkT / 0.34 * Math.PI) : 0, dash = jog.dashT > 0 ? 1 : 0, resp = Math.sin(f * 1.3) * 0.03 * (1 - w), c = jog.combo || 1;
    const pl = Math.sin(f) * (0.5 + 0.35 * run) * w, kn = (0.55 + 0.6 * run) * w;
    poseH(o.LeftUpLeg, -pl - dash * 0.9, 0, 0); poseH(o.RightUpLeg, pl - dash * 0.9, 0, 0);
    poseH(o.LeftLeg, Math.max(0, Math.sin(f + 1.6)) * kn + dash * 1.4, 0, 0); poseH(o.RightLeg, Math.max(0, -Math.sin(f + 1.6)) * kn + dash * 1.4, 0, 0);
    poseH(o.LeftFoot, -Math.max(0, Math.sin(f + 1.6)) * 0.3 * w, 0, 0); poseH(o.RightFoot, -Math.max(0, -Math.sin(f + 1.6)) * 0.3 * w, 0, 0);
    poseH(o.Spine, 0.06 + run * 0.18 + resp + dash * 0.5 + at * 0.12, (c === 2 ? -1 : 1) * at * 0.45, 0); poseH(o.Spine1, 0.03, Math.sin(f) * 0.08 * w, 0); poseH(o.Spine2, resp, 0, 0); poseH(o.Head, -run * 0.12 - dash * 0.3, 0, 0);
    const sw = Math.sin(f) * (0.45 + 0.35 * run) * w;
    // braço esquerdo: balança; braço direito: golpe (combo 1 e 3 de cima, 2 de lado)
    poseH(o.LeftArm, HX.arm * (1 - (c === 2 ? at * 0.6 : 0)), 0, HX.lz * (sw + (c === 2 ? at * 1.2 : 0)));
    poseH(o.LeftForeArm, 0, 0, HX.ante + 0.5 * run);
    if (at > 0) { const cima = c !== 2; poseH(o.RightArm, HX.arm * (cima ? 1 - at * 1.9 : 0.4), 0, -HX.lz * (cima ? at * 0.6 : at * 1.4)); poseH(o.RightForeArm, 0, 0, -HX.ante * (cima ? 1 + at : 0.3)); }
    else if (jog.armaG) { poseH(o.RightArm, HX.arm * 0.92, 0, -HX.lz * (sw * 0.35 + HX.ombro)); poseH(o.RightForeArm, 0, 0, -HX.cotovelo); }
    else { poseH(o.RightArm, HX.arm, 0, -HX.lz * sw); poseH(o.RightForeArm, 0, 0, -(HX.ante + 0.5 * run)); } }
  // ---------- ARMAS EQUIPÁVEIS (empunhadas pelo cabo na mão direita) ----------
  const ARMAS = { espadaGelo: { arq: '../modelos/armas/EspadaGelo.glb', nome: 'Espada de Gelo', atk: 60, comp: 1.2, cabo: -0.85, ponta: 3.18, base: -1.41, cor: '#9ae8ff', preco: 3000, ic: '⚔️' } };
  // armas da loja (POLYGON Pride Weapons): mesma forma, cores diferentes
  const ESPADA = { arq: '../modelos/armas/SM_Wep_Sword_01.glb', comp: 1.15, cabo: -9, ponta: 100.4, base: -23.7, ic: '🗡️', tipo: 'Espada' }, LANCA = { arq: '../modelos/armas/SM_Wep_Spear_01.glb', comp: 2.0, cabo: -4, ponta: 158.4, base: -90.5, ic: '🔱', tipo: 'Lança' };
  [['laminaArcoIris', ESPADA, 'Lâmina Arco-Íris', 1, 30, 600, '#ffb0e8'], ['laminaCeleste', ESPADA, 'Lâmina Celeste', 3, 45, 1200, '#9ad8ff'], ['laminaAbissal', ESPADA, 'Lâmina Abissal', 8, 70, 2500, '#2ad8c8'], ['laminaEsmeralda', ESPADA, 'Lâmina Esmeralda', 9, 90, 4000, '#5aff8a'],
   ['laminaSombria', ESPADA, 'Lâmina Sombria', 4, 120, 7000, '#b46aff'], ['lancaCrepusculo', LANCA, 'Lança do Crepúsculo', 2, 100, 5500, '#ff6ac8'], ['lancaSolar', LANCA, 'Lança Solar', 6, 150, 9000, '#ffd23c']]
    .forEach(([id, B, nome, v, atk, preco, cor]) => { ARMAS[id] = Object.assign({}, B, { nome, atk, preco, cor, tex: String(v).padStart(2, '0') }); });
  const TXL = new T.TextureLoader(); const texArma = (n, cor) => { const t = TXL.load('../modelos/armas/pride/' + n + '.jpg'); t.flipY = false; if (cor) t.colorSpace = T.SRGBColorSpace; return t; };
  const ESP = { rot: [0, 0, 0], pos: [0, 0.085, 0.025], incl: 0.25, kkIncl: 0.8 }; const ARMA_GLB = {};
  async function equipaArma(id) { if (jog.armaG) { jog.armaG.parent && jog.armaG.parent.remove(jog.armaG); jog.armaG = null; } (jog.adagas || []).forEach(d => { d.visible = !id; }); S.equip = id || null; salva(); if (!id || !jog.modelo) return;
    const A = ARMAS[id]; if (!ARMA_GLB[id]) ARMA_GLB[id] = (await carrega(A.arq)).scene; const mao = jog.modelo.getObjectByName('mixamorigRightHand') || jog.modelo.getObjectByName('handslotr'); if (!mao) return; const kk = mao.name === 'handslotr';
    jog.modelo.updateMatrixWorld(true); const ws = new T.Vector3(); mao.getWorldScale(ws); const g = new T.Group(); g.scale.setScalar(1 / ws.x); mao.add(g);
    const piv = new T.Group(); g.add(piv); const e = ARMA_GLB[id].clone(true); if (A.tex) { const mt = new T.MeshStandardMaterial({ map: texArma('cor_' + A.tex, true), emissiveMap: texArma('luz_' + A.tex), emissive: new T.Color('#ffffff'), emissiveIntensity: 0.7, roughness: 0.55, metalness: 0.2 }); e.traverse(m => { if (m.isMesh) m.material = mt; }); } const k0 = 0, k = A.comp / (A.ponta - A.base); e.scale.setScalar(k); if (A.tex) e.rotation.y = Math.PI / 2; e.position.y = -A.cabo * k; e.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } }); piv.add(e);
    // empunhadura: a lâmina sai do lado do polegar, apontando pra frente do corpo (um pouco pra baixo), com o cabo no meio do punho
    jog.armaG = g; jog.armaPiv = piv; jog.armaQ = new T.Quaternion(); await new Promise(r => setTimeout(r, 120)); jog.modelo.updateMatrixWorld(true);
    if (kk) { jog.armaQ = new T.Quaternion().setFromEuler(new T.Euler(0, 0, ESP.kkIncl)); g.position.set(0, 0, 0); posArma(); jog.armaG.userData.kk = true; return; }
    const qh = new T.Quaternion(); mao.getWorldQuaternion(qh); const fw = new T.Vector3(0, ESP.incl, 1).normalize().applyQuaternion(jog.g.quaternion).applyQuaternion(qh.invert());
    jog.armaQ = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), fw.normalize()); jog.armaG = g; jog.armaPiv = piv; posArma(); }
  function posArma() { const g = jog.armaG; if (!g) return; if (!g.userData.kk) g.position.set(ESP.pos[0], ESP.pos[1], ESP.pos[2]).multiplyScalar(g.scale.x); jog.armaPiv.quaternion.copy(jog.armaQ).multiply(new T.Quaternion().setFromEuler(new T.Euler(ESP.rot[0], ESP.rot[1], ESP.rot[2]))); }
  // ---------- visual do personagem (escolhido na criação) ----------
  S.visual = S.visual || { corpo: 'codigo', mascara: '', rosto: '', pele: '#f2b48e' }; if (!S.visual.lp) { S.visual.lp = 1; S.visual.corpo = 'codigo'; S.visual.cabelo = S.visual.cabelo || 'espetado'; S.criado = false; } if (!S.visual.lp2) { S.visual.lp2 = 1; S.visual.corpo = 'lp:Lutador'; S.visual.rosto = ''; S.criado = false; }
  const ACESS = '../modelos/acessorios/'; const ACC_GLB = {}; let ACC_TEX = null, ACC_LUZ = null;
  const MASCARAS = { peste: ['SM_Plague_Mask', 'Bico da Peste', /Plague_Mask$/], alpaca: ['SM_Prop_Alpaca_Mask', 'Alpaca Descolada', /Alpaca_Mask$|Glasses/], alpacaPirata: ['SM_Prop_Alpaca_Mask', 'Alpaca Pirata', /Alpaca_Mask$|Eyepatch|Pirate_Hat/],
    alpacaBruxa: ['SM_Prop_Alpaca_Mask', 'Alpaca Bruxa', /Alpaca_Mask$|Witch_Hat/], alpacaDiabo: ['SM_Prop_Alpaca_Mask', 'Alpaca Diabo', /Alpaca_Mask$|Devil_Ears/], alpacaAnjo: ['SM_Prop_Alpaca_Mask', 'Alpaca Anjo', /Alpaca_Mask$|Halo/],
    demonio: ['SM_Prop_Demonic_Mask', 'Máscara Demoníaca', /Demonic_Mask$/], led: ['SM_Prop_LED_Mask', 'Máscara LED', /LED_Mask$/], abobora: ['SM_Prop_Pumpkin_Mask', 'Abóbora', /Pumpkin_Mask$/] };
  const ROSTOS = { homem: ['SM_Chr_Faceplate_Adult_Male', 'Adulto (homem)'], mulher: ['SM_Chr_Faceplate_Adult_Female', 'Adulta (mulher)'] };
  const AJ = { esc: 1, y: 0, z: 0 }; const MPOS = { rosto: [0.7, 0.42, 0.32], cara: [0.58, 0.35, 0.36], peste: [0.72, 0.5, 0.38], abobora: [1.1, 0.42, 0.05], alpaca: [1.3, 0.5, 0.08] }; ['alpacaPirata', 'alpacaBruxa', 'alpacaDiabo', 'alpacaAnjo'].forEach(k => { MPOS[k] = MPOS.alpaca; }); // ajuste fino do encaixe na cabeça
  function texRosto(homem, pele) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = pele; g.fillRect(0, 0, 256, 256);
    const esc = new T.Color(pele).multiplyScalar(0.55).getStyle(); g.fillStyle = esc; // sobrancelhas, olhos, nariz e boca (desenhados de frente)
    [[78, 1], [178, -1]].forEach(([x, s]) => { g.save(); g.translate(x, 92); g.rotate(s * (homem ? 0.12 : -0.08)); g.fillStyle = '#3a2a20'; g.fillRect(-26, -5, 52, homem ? 11 : 7); g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 120, 17, 10, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(x, 121, 8, 0, 7); g.fill(); });
    g.fillStyle = esc; g.beginPath(); g.moveTo(128, 120); g.lineTo(140, 168); g.lineTo(118, 168); g.closePath(); g.fill(); g.fillStyle = homem ? '#7a3a30' : '#c83a4a'; g.beginPath(); g.ellipse(128, 198, homem ? 26 : 22, 7, 0, 0, 7); g.fill();
    if (homem) { g.fillStyle = 'rgba(40,28,20,.35)'; g.beginPath(); g.ellipse(128, 215, 70, 34, 0, 0, Math.PI); g.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  async function pegaAcess(arq) { if (!ACC_GLB[arq]) ACC_GLB[arq] = (await carrega(ACESS + arq + '.glb')).scene; return ACC_GLB[arq]; }
  let vesteN = 0; async function vesteAcessorios(alvo) { alvo = alvo || jog.modelo; if (!alvo) return; const meu = ++vesteN; const V0 = S.visual;
    await Promise.all([V0.rosto && ROSTOS[V0.rosto] ? pegaAcess(ROSTOS[V0.rosto][0]) : 0, V0.mascara && MASCARAS[V0.mascara] ? pegaAcess(MASCARAS[V0.mascara][0]) : 0].map(p => Promise.resolve(p).catch(() => 0))); if (meu !== vesteN) return; (alvo.userData.acess || []).forEach(o => o.parent && o.parent.remove(o)); alvo.userData.acess = [];
    const cab = alvo.getObjectByName('head') || alvo.getObjectByName('Head') || alvo.getObjectByName('mixamorigHead'); if (!cab) return; alvo.updateMatrixWorld(true); const ws = new T.Vector3(); cab.getWorldScale(ws);
    const ck = alvo.userData.cabK || 1; const poe = (o, larg, y, z) => { larg *= ck; y *= ck; z *= ck; o.updateMatrixWorld(true); const b = new T.Box3(); o.traverse(m => { if (m.isMesh && m.visible) b.expandByObject(m); }); const sz = b.getSize(new T.Vector3()), k = larg / sz.x; const g = new T.Group(); g.scale.setScalar(1 / ws.x); cab.add(g); o.scale.setScalar(k * AJ.esc); const c = b.getCenter(new T.Vector3()); o.position.set(-c.x * k * AJ.esc, y + AJ.y - c.y * k * AJ.esc, z + AJ.z - c.z * k * AJ.esc); g.add(o); alvo.userData.acess.push(g); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } }); };
    const V = S.visual;
    if (V.rosto && ROSTOS[V.rosto]) { const o = (await pegaAcess(ROSTOS[V.rosto][0])).clone(true); const mt = new T.MeshStandardMaterial({ map: texRosto(V.rosto === 'homem', V.pele || '#e8b090'), roughness: 0.8 });
      o.traverse(m => { if (!m.isMesh) return; m.geometry = m.geometry.clone(); const ps = m.geometry.attributes.position; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, uv = new Float32Array(ps.count * 2);
        for (let i = 0; i < ps.count; i++) { uv[i * 2] = (ps.getX(i) - bb.min.x) / (bb.max.x - bb.min.x); uv[i * 2 + 1] = (ps.getY(i) - bb.min.y) / (bb.max.y - bb.min.y); } m.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2)); m.material = mt; });
      poe(o, MPOS.cara[0], MPOS.cara[1], MPOS.cara[2]); }
    if (V.mascara && MASCARAS[V.mascara]) { const [arq, , filtro] = MASCARAS[V.mascara]; if (!ACC_TEX) { ACC_TEX = new T.TextureLoader().load(ACESS + 'mascara_cor.png'); ACC_TEX.colorSpace = T.SRGBColorSpace; ACC_LUZ = new T.TextureLoader().load(ACESS + 'mascara_luz.png'); }
      const o = (await pegaAcess(arq)).clone(true); const mt = new T.MeshStandardMaterial({ map: ACC_TEX, emissiveMap: ACC_LUZ, emissive: new T.Color('#ffffff'), emissiveIntensity: V.mascara === 'led' ? 1.6 : 0.6, roughness: 0.7, side: T.DoubleSide });
      o.traverse(m => { if (m.isMesh) { m.material = mt; m.visible = filtro.test(m.name.replace(/_\d+$/, '')); } }); const alp = /alpaca|abobora/i.test(V.mascara); const M = MPOS[V.mascara] || MPOS.rosto; poe(o, M[0], M[1], M[2]); } }
  async function trocaCorpo(nome) { S.visual.corpo = nome; salva(); if (jog.modelo) { jog.g.remove(jog.modelo); jog.modelo = null; jog.adagas = []; jog.armaG = null; } ANI.a = {}; ANI.atual = null; await carregaCacador(); }
  async function carregaCacador() { try { let g, quat = false, mx = false;
      const lpNome = (S.visual.corpo || '').startsWith('lp:') ? S.visual.corpo.slice(3) : null; let lpCena = null; if (lpNome) { try { lpCena = (await carrega('../modelos/lowpoly/' + lpNome + '.glb')).scene; } catch (e) { console.warn('lowpoly', e); } }
      if ((S.visual.corpo === 'codigo' || lpCena) && window.criaHeroiLP) { const o = criaHeroiLP(S.visual); if (lpCena) { vesteLowPoly(o, lpCena); if (S.armadura && window.vesteArmadura) vesteArmadura(o, S.armadura); } o.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); jog.g.add(o); jog.g.remove(base.g); jog.modelo = o; jog.lp = o.userData.lp; ANI.mix = null; ANI.a = {};
        [['handslotr', 1], ['handslotl', -1]].forEach(([n]) => { const osso = o.getObjectByName(n); if (!osso) return; const d = grp(osso); P(d, 'caixa', '#1a1a22', 0, 0.06, 0, 0.05, 0.14, 0.05); P(d, 'caixa', '#3a2a5a', 0, 0.14, 0, 0.14, 0.03, 0.05); P(d, 'cone', '#c8d2e8', 0, 0.36, 0, 0.04, 0.42, 0.012); P(d, 'cone', '#8a6aff', 0, 0.36, 0, 0.012, 0.4, 0.004, 0, 0, 0, true); d.scale.setScalar(0.75); jog.adagas = (jog.adagas || []).concat(d); });
        if (S.equip) equipaArma(S.equip); vesteAcessorios(); return; }
      jog.lp = null;
      try { if (!window.HEROI_MIXAMO) throw 0; g = await carrega('../modelos/heroi/Heroi.glb'); mx = true; ANIMS = g.animations.filter(c => c.duration > 0.1).map(c => { c.name = 'Equipar'; c.tracks = c.tracks.filter(t => !/Hips\.position/.test(t.name)); return c; }); }
      catch (e0) { try { if (!window.HEROI_QUAT) throw 0; g = await carrega('../modelos/quaternius/Adventurer.glb'); quat = true; ANIMS = g.animations.map(c => { const n = c.name.split('|').pop(); c.name = NOMES_Q[n] || n; return c; }); }
      catch (e) { const r = await Promise.all([carrega('../modelos/kaykit/' + (S.visual.corpo || 'Rogue_Hooded') + '.glb'), carrega('../modelos/kaykit/animacoes/Rig_Medium_MovementBasic.glb'), carrega('../modelos/kaykit/animacoes/Rig_Medium_General.glb')]); g = r[0]; ANIMS = [...r[1].animations, ...r[2].animations]; } }
      const o = g.scene; const b = new T.Box3().setFromObject(o); let S1 = quat ? 1.05 : 1.8 / (b.max.y - b.min.y);
      if (mx) { o.updateMatrixWorld(true); const hv = new T.Vector3(); o.getObjectByName('mixamorigHead').getWorldPosition(hv); S1 = 1.6 / hv.y; jog.mixamo = {}; ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].forEach(n => { const k = o.getObjectByName('mixamorig' + n); if (k) { k.userData.rest = k.quaternion.clone(); jog.mixamo[n] = k; } }); }
      o.scale.setScalar(S1);
      o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; if (m.material && !quat && !mx && S.visual.corpo === 'Rogue_Hooded') { m.material = m.material.clone(); m.material.color.multiplyScalar(0.55); } } });
      jog.g.add(o); jog.g.remove(base.g); jog.modelo = o; ANI.mix = new T.AnimationMixer(o); ANIMS.forEach(c => { ANI.a[c.name] = ANI.mix.clipAction(c); }); ['Throw', 'Hit_A', 'Use_Item', 'Roll', 'Equipar'].forEach(n => { const a = ANI.a[n]; if (a) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; } }); if (ANI.a.Death_A) { ANI.a.Death_A.setLoop(T.LoopOnce, 1); ANI.a.Death_A.clampWhenFinished = true; }
      toca('Idle_A', 0);
      // duas adagas (a marca do caçador)
      (mx ? [['mixamorigRightHand', 1], ['mixamorigLeftHand', -1]] : quat ? [['WristR', 1]] : [['handslotr', 1], ['handslotl', -1]]).forEach(([n, s]) => { const osso = o.getObjectByName(n); if (!osso) return; const d = grp(osso); o.updateMatrixWorld(true); const ws = new T.Vector3(); osso.getWorldScale(ws); d.scale.setScalar(1 / ws.x);
        P(d, 'caixa', '#1a1a22', 0, 0.06, 0, 0.05, 0.14, 0.05); P(d, 'caixa', '#3a2a5a', 0, 0.14, 0, 0.14, 0.03, 0.05); if (quat) { d.rotation.set(Math.PI / 2, 0, 0); d.position.set(0, 0.07 / ws.x, 0.02 / ws.x); d.scale.multiplyScalar(1.6); } if (mx) { d.position.set(0, 0.09 / ws.x, 0.03 / ws.x); d.rotation.set(s * MXR[0], MXR[1], MXR[2]); } jog.adagas = (jog.adagas || []).concat(d); const l = P(d, 'cone', '#c8d2e8', 0, 0.36, 0, 0.04, 0.42, 0.012); P(d, 'cone', '#8a6aff', 0, 0.36, 0, 0.012, 0.4, 0.004, 0, 0, 0, true); });
      if (S.equip) equipaArma(S.equip); vesteAcessorios();
      // segue os modelos dos monstros
    } catch (e) { console.warn('caçador', e); } }

  // ---------------- MONSTROS ----------------
  const RANKS = {
    S: { nome: 'S', cor: '#ff2a4a', cor2: '#ffd23c', mult: 18, n: 14, peso: 4, tam: 1.7, tipos: ['mutante', 'mutante', 'demonio'], chefe: 'Mutante Supremo' },
    A: { nome: 'A', cor: '#b04aff', cor2: '#e8b0ff', mult: 9, n: 12, peso: 9, tam: 1.45, tipos: ['cavaleiro', 'orc'], chefe: 'Cavaleiro Sangrento' },
    B: { nome: 'B', cor: '#3a8aff', cor2: '#a8d8ff', mult: 4.5, n: 10, peso: 20, tam: 1.25, tipos: ['orc', 'predador'], chefe: 'Chefe Orc Kargalgan' },
    C: { nome: 'C', cor: '#2ad8c8', cor2: '#b0fff4', mult: 2.2, n: 8, peso: 30, tam: 1.1, tipos: ['lobo', 'goblin'], chefe: 'Lobo de Aço Alfa' },
    D: { nome: 'D', cor: '#dce6f2', cor2: '#ffffff', mult: 1, n: 6, peso: 37, tam: 0.95, tipos: ['goblin'], chefe: 'Rei Goblin' } };
  const ORDEM = ['S', 'A', 'B', 'C', 'D'];
  const TIPO = { goblin: { nome: 'Goblin', hp: 40, dano: 6, vel: 3.6, alc: 1.4, raio: 0.45, xp: 14 }, lobo: { nome: 'Lobo de Aço', hp: 55, dano: 8, vel: 5.2, alc: 1.6, raio: 0.6, xp: 20 },
    orc: { nome: 'Orc Guerreiro', hp: 120, dano: 14, vel: 3.2, alc: 1.9, raio: 0.7, xp: 40 }, predador: { nome: 'Predador Rubro', hp: 90, dano: 13, vel: 5.4, alc: 1.8, raio: 0.7, xp: 36 },
    cavaleiro: { nome: 'Cavaleiro Maldito', hp: 200, dano: 20, vel: 3.6, alc: 2.0, raio: 0.6, xp: 70 }, demonio: { nome: 'Demônio', hp: 300, dano: 28, vel: 3.8, alc: 2.4, raio: 0.9, xp: 120 }, mutante: { nome: 'Mutante', hp: 380, dano: 32, vel: 3.6, alc: 2.3, raio: 0.8, xp: 150 } };
  let MUT_GLB = null; setTimeout(() => carrega('../modelos/monstros/mutante.glb').then(g => { MUT_GLB = g.scene; }).catch(e => console.warn('mutante', e)), 0);
  let PRED_GLB = null; carrega('../modelos/monstros/predador.glb').then(g => { PRED_GLB = g.scene; }).catch(() => {});
  function corpo(tipo, sombra) { const g = new T.Group(), b = grp(g), L = [], A = []; let cab = null; const k = (c) => sombra ? '#141020' : c; const olho = sombra ? '#b46aff' : null;
    const perna = (x, y, z, fn) => { const l = grp(b, x, y, z); fn(l); L.push(l); };
    if (tipo === 'goblin') { const c = k('#5f9a3a'); [-1, 1].forEach(s => perna(s * 0.13, 0.5, 0, l => { P(l, 'cil', c, 0, -0.25, 0, 0.07, 0.5, 0.07); }));
      P(b, 'ico', k('#5a3a24'), 0, 0.62, 0, 0.24, 0.2, 0.18); P(b, 'ico', c, 0, 0.85, 0, 0.22, 0.26, 0.17); cab = grp(b, 0, 1.18, 0.02); P(cab, 'ico', c, 0, 0, 0, 0.2, 0.18, 0.19); [-1, 1].forEach(s => { P(cab, 'cone', c, s * 0.22, 0.05, -0.02, 0.05, 0.2, 0.04, 0, 0, -s * 1.3); P(cab, 'ico', olho || '#ffd23c', s * 0.08, 0.03, 0.16, 0.035, 0.03, 0.02, 0, 0, 0, true); });
      [-1, 1].forEach(s => { const a = grp(b, s * 0.26, 1.0, 0); P(a, 'cil', c, 0, -0.2, 0, 0.055, 0.4, 0.055); if (s > 0) { P(a, 'cil', k('#6a4a2a'), 0, -0.5, 0.18, 0.06, 0.5, 0.06, 1.2, 0, 0); } A.push(a); }); }
    else if (tipo === 'lobo') { const c = k('#5a5f6a'), c2 = k('#3a3e46'); P(b, 'ico', c, 0, 0.8, 0, 0.3, 0.28, 0.62); P(b, 'ico', c2, 0, 0.92, 0.35, 0.32, 0.3, 0.3); for (let i = 0; i < 6; i++) P(b, 'cone', k('#9aa4b4'), 0, 1.12 - i * 0.02, 0.35 - i * 0.14, 0.04, 0.16, 0.05, -0.5, 0, 0);
      cab = grp(b, 0, 1.0, 0.68); P(cab, 'ico', c, 0, 0, 0.12, 0.17, 0.15, 0.28); P(cab, 'cone', c2, 0, -0.05, 0.36, 0.09, 0.22, 0.08, Math.PI / 2, 0, 0); [-1, 1].forEach(s => { P(cab, 'cone', c, s * 0.1, 0.18, -0.02, 0.05, 0.16, 0.04); P(cab, 'ico', olho || '#7ae8ff', s * 0.08, 0.05, 0.3, 0.03, 0.025, 0.02, 0, 0, 0, true); });
      P(b, 'cone', c, 0, 0.85, -0.8, 0.07, 0.5, 0.07, -2.0, 0, 0); [[-0.18, 0.38], [0.18, 0.38], [-0.18, -0.4], [0.18, -0.4]].forEach(([x, z]) => perna(x, 0.7, z, l => P(l, 'cil', c2, 0, -0.35, 0, 0.06, 0.7, 0.06))); }
    else if (tipo === 'orc') { const c = k('#5a7a4a'), c2 = k('#3a3030'); [-1, 1].forEach(s => perna(s * 0.22, 0.9, 0, l => { P(l, 'cil', c2, 0, -0.45, 0, 0.13, 0.9, 0.13); }));
      P(b, 'ico', c2, 0, 1.0, 0, 0.4, 0.25, 0.3); P(b, 'ico', c, 0, 1.45, 0.02, 0.5, 0.48, 0.36); P(b, 'caixa', k('#6a6a72'), 0, 1.5, 0.22, 0.6, 0.4, 0.1); cab = grp(b, 0, 2.05, 0.1); P(cab, 'ico', c, 0, 0, 0, 0.26, 0.26, 0.26); [-1, 1].forEach(s => { P(cab, 'cone', '#f0e4cc', s * 0.12, -0.1, 0.2, 0.035, 0.14, 0.035); P(cab, 'ico', olho || '#ff3a2a', s * 0.1, 0.06, 0.22, 0.04, 0.03, 0.02, 0, 0, 0, true); });
      [-1, 1].forEach(s => { const a = grp(b, s * 0.62, 1.75, 0); P(a, 'ico', c, 0, -0.4, 0, 0.15, 0.42, 0.15); if (s > 0) { const m = grp(a, 0, -0.85, 0.1); P(m, 'cil', k('#4a3424'), 0, 0, 0.35, 0.05, 0.9, 0.05, Math.PI / 2, 0, 0); P(m, 'caixa', k('#a8b0bc'), 0, 0.15, 0.75, 0.05, 0.45, 0.38); } A.push(a); }); }
    else if (tipo === 'cavaleiro') { const c = k('#2a2a34'), c2 = k('#8a1a2a'); [-1, 1].forEach(s => perna(s * 0.15, 0.95, 0, l => P(l, 'cil', c, 0, -0.48, 0, 0.1, 0.95, 0.1)));
      P(b, 'ico', c, 0, 1.45, 0, 0.36, 0.5, 0.26); P(b, 'caixa', c2, 0, 1.1, -0.02, 0.5, 0.5, 0.3); cab = grp(b, 0, 2.08, 0); P(cab, 'ico', c, 0, 0, 0, 0.2, 0.24, 0.21); P(cab, 'caixa', olho || '#ff2a3a', 0, 0.02, 0.19, 0.18, 0.025, 0.02, 0, 0, 0, true); P(cab, 'cone', c2, 0, 0.3, -0.05, 0.05, 0.3, 0.12);
      [-1, 1].forEach(s => { P(b, 'ico', c, s * 0.42, 1.85, 0, 0.18, 0.12, 0.18); const a = grp(b, s * 0.42, 1.8, 0); P(a, 'cil', c, 0, -0.38, 0, 0.08, 0.76, 0.08); if (s > 0) { const e = grp(a, 0, -0.8, 0.05); P(e, 'caixa', k('#c8ccd6'), 0, 0, 0.7, 0.05, 0.08, 1.3); P(e, 'caixa', c2, 0, 0, 0.05, 0.3, 0.06, 0.06); } A.push(a); });
      if (!sombra) { const cp = new T.Mesh(new T.PlaneGeometry(0.7, 1.4), mat('#5a0a14', { side: T.DoubleSide })); cp.position.set(0, 1.2, -0.25); cp.rotation.x = 0.15; b.add(cp); } }
    else if (tipo === 'demonio') { const c = k('#8a1a1a'), c2 = k('#2a0a0a'); [-1, 1].forEach(s => perna(s * 0.3, 1.2, 0, l => { P(l, 'ico', c, 0, -0.35, 0.05, 0.18, 0.42, 0.2); P(l, 'cil', c2, 0, -0.95, -0.05, 0.1, 0.55, 0.1); }));
      P(b, 'ico', c, 0, 2.0, 0, 0.62, 0.7, 0.45); P(b, 'ico', c2, 0, 1.35, 0, 0.42, 0.3, 0.34); cab = grp(b, 0, 2.85, 0.15); P(cab, 'ico', c, 0, 0, 0, 0.32, 0.3, 0.32); [-1, 1].forEach(s => { P(cab, 'cone', '#2a2020', s * 0.22, 0.32, -0.05, 0.07, 0.5, 0.07, -0.4, 0, -s * 0.5); P(cab, 'ico', olho || '#ffd23c', s * 0.12, 0.05, 0.28, 0.05, 0.035, 0.02, 0, 0, 0, true); });
      [-1, 1].forEach(s => { const a = grp(b, s * 0.85, 2.45, 0); P(a, 'ico', c, 0, -0.5, 0, 0.2, 0.55, 0.2); P(a, 'cone', '#f0e0d0', 0, -1.15, 0.1, 0.05, 0.3, 0.05, Math.PI, 0, 0); A.push(a); });
      if (!sombra) { const asa = new T.MeshLambertMaterial({ color: '#3a0808', side: T.DoubleSide, flatShading: true }); [-1, 1].forEach(s => { const w = new T.Mesh(new T.ConeGeometry(1.2, 2.2, 3), asa); w.scale.set(1, 1, 0.06); w.position.set(s * 1.0, 2.6, -0.4); w.rotation.set(0.3, 0, -s * 1.1); b.add(w); }); } }
    else if (tipo === 'mutante') { if (!MUT_GLB || !window.SkeletonUtils) return corpo('demonio', sombra); const o = SkeletonUtils.clone(MUT_GLB); o.updateMatrixWorld(true); const hd = o.getObjectByName('mixamorigHead'); const v = new T.Vector3(); hd.getWorldPosition(v); o.scale.setScalar(1.85 / (v.y * 1.08));
      o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; if (sombra) { m.material = m.material.clone(); m.material.color.set('#2a1048'); m.material.emissive = new T.Color('#3a1468'); } } }); b.add(o);
      const os = {}; ['Hips', 'Spine', 'Spine1', 'Spine2', 'Head', 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm', 'LeftUpLeg', 'LeftLeg', 'RightUpLeg', 'RightLeg'].forEach(n => { const k = o.getObjectByName('mixamorig' + n); if (k) { k.userData.rest = k.quaternion.clone(); os[n] = k; } });
      if (sombra) return { g, b, L, A, cab: null, ossos: os }; return { g, b, L, A, cab: null, ossos: os }; }
    else if (tipo === 'predador') { if (PRED_GLB && !sombra) { const o = PRED_GLB.clone(true); const bb = new T.Box3().setFromObject(PRED_GLB); const s = 1.3 / (bb.max.y - bb.min.y); o.scale.setScalar(s); o.position.y = -bb.min.y * s; o.traverse(m => { if (m.isMesh) m.castShadow = true; }); b.add(o); cab = grp(b, 0, 1, 0.8); }
      else return corpo('lobo', sombra); }
    if (sombra) b.traverse(m => { if (m.isMesh && !m.material.isMeshBasicMaterial) m.material = mat('#120e1c', { emissive: '#2a1048' }); });
    return { g, b, L, A, cab }; }
  const MON = [];
  function criaMonstro(tipo, rank, x, z, op) { op = op || {}; const R = RANKS[rank], Tp = TIPO[tipo]; const c = corpo(tipo, op.sombra); const chefe = !!op.chefe; const esc = (op.sombra ? 1 : R.tam * 0.75) * (chefe ? 1.8 : 1); c.g.scale.setScalar(esc);
    c.g.position.set(x, 0, z); scene.add(c.g); const mult = op.sombra ? 1 : R.mult * (chefe ? 6 : 1);
    const m = Object.assign(c, { tipo, rank, Tp, hp: Tp.hp * mult, max: Tp.hp * mult, dano: Tp.dano * (op.sombra ? 1 : R.mult), vel: Tp.vel * (chefe ? 0.85 : 1), raio: Tp.raio * esc, alc: Tp.alc * esc, cd: 1 + Math.random(), t: Math.random() * 9, alvo: null, estado: 'anda', morto: false, mortoT: 0, hitT: 9, quebra: !!op.quebra, dg: !!op.dg, chefe, sombra: !!op.sombra, nome: chefe ? R.chefe : Tp.nome, casa: [x, z], esc });
    if (chefe) { const hb = brilho(R.cor, 4, 0.35); hb.position.y = 1.5; c.g.add(hb); }
    MON.push(m); return m; }
  function remove(m) { scene.remove(m.g); const i = MON.indexOf(m); if (i >= 0) MON.splice(i, 1); }
  const AMIGOS = () => MON.filter(m => m.sombra && !m.morto);
  function danoMonstro(m, d, crit, deQuem) { if (m.morto || m.sombra) return; m.hp -= d; m.hitT = 0; numero(m.g.position.x, 1.4 * m.esc + 0.6, m.g.position.z, Math.round(d) + (crit ? '!' : ''), crit ? '#ffd23c' : '#e8f4ff');
    if (m.hp <= 0) { m.morto = true; m.mortoT = 0; emite('abate', { tipo: m.tipo, rank: m.rank, chefe: m.chefe }); particulas(m.g.position.x, 1, m.g.position.z, RANKS[m.rank].cor, 14, 4, 0.7); ganhaXp(Math.round(m.Tp.xp * RANKS[m.rank].mult * (m.chefe ? 8 : 1))); S.moedas += Math.round((m.chefe ? 60 : 4) * RANKS[m.rank].mult); salva(); if (!m.chefe) m.essencia = 8; } }
  function monstroFrame(m, dt) { const g = m.g.position; m.t += dt;
    if (m.morto) { m.mortoT += dt; m.b.rotation.z = Math.min(Math.PI / 2, m.mortoT * 4); if (m.essencia > 0) { m.essencia -= dt; if (!m.essS) { m.essS = brilho('#8a4aff', 1.6, 0.7); m.essS.position.set(g.x, 0.8, g.z); scene.add(m.essS); } m.essS.material.opacity = 0.4 + Math.sin(m.t * 6) * 0.25; }
      if (m.mortoT > 1.2 && !(m.essencia > 0)) { if (m.essS) scene.remove(m.essS); remove(m); } return; }
    m.hitT += dt; m.cd -= dt;
    // escolhe o alvo: sombras caçam monstros; monstros caçam o jogador, as sombras ou (na quebra) os prédios
    let alvo = null, ad = 1e9; const meu = jog.g.position;
    if (m.sombra) { MON.forEach(o => { if (o.morto || o.sombra || o.dg !== m.dg) return; const d = Math.hypot(o.g.position.x - g.x, o.g.position.z - g.z); if (d < ad && d < 18) { ad = d; alvo = o; } });
      if (!alvo) { const dx = meu.x - g.x, dz = meu.z - g.z, d = Math.hypot(dx, dz); if (d > 2.5) anda(m, Math.atan2(dx, dz), d > 10 ? m.vel * 2 : m.vel * 1.2, dt); else m.estado = 'para'; if (d > 40) { g.x = meu.x - 1.5; g.z = meu.z - 1.5; } animaPernas(m, dt); return; } }
    else { const dj = jog.morto || jog.emDG !== m.dg ? 1e9 : Math.hypot(meu.x - g.x, meu.z - g.z); if (dj < 16 || (m.dg && dj < 60)) { alvo = 'jog'; ad = dj; }
      AMIGOS().forEach(o => { const d = Math.hypot(o.g.position.x - g.x, o.g.position.z - g.z); if (d < ad && d < 10) { ad = d; alvo = o; } });
      if (!alvo && m.quebra) { if (!m.predio || m.predio.morto) { let best = null, bd = 1e9; COL.forEach(b => { if (b.morto) return; const d = Math.hypot((b.x0 + b.x1) / 2 - g.x, (b.z0 + b.z1) / 2 - g.z); if (d < bd) { bd = d; best = b; } }); m.predio = best; }
        if (m.predio) { const b = m.predio, cx = clamp(g.x, b.x0, b.x1), cz = clamp(g.z, b.z0, b.z1), d = Math.hypot(cx - g.x, cz - g.z); if (d > m.raio + 0.8) anda(m, Math.atan2(cx - g.x, cz - g.z), m.vel * 0.8, dt); else if (m.cd <= 0) { m.cd = 1.4; ataqueVisual(m); danoPredio(b, m.dano * 2, cx, cz); } } animaPernas(m, dt); return; } }
    if (!alvo) { if (m.estado !== 'vaga' || m.t > 3) { m.estado = 'vaga'; m.t = 0; m.dir = Math.random() * 6.28; } const dc = Math.hypot(m.casa[0] - g.x, m.casa[1] - g.z); anda(m, dc > 10 ? Math.atan2(m.casa[0] - g.x, m.casa[1] - g.z) : m.dir, m.vel * 0.35, dt); animaPernas(m, dt); return; }
    const ap = alvo === 'jog' ? meu : alvo.g.position, ar = alvo === 'jog' ? 0.5 : alvo.raio; const dx = ap.x - g.x, dz = ap.z - g.z, d = Math.hypot(dx, dz); const ang = Math.atan2(dx, dz);
    if (d > m.alc + ar) { anda(m, ang, m.vel, dt); } else { m.g.rotation.y = ang; m.estado = 'para'; if (m.cd <= 0) { m.cd = m.chefe ? 1.6 : 1.3; ataqueVisual(m); setTimeout(() => { if (m.morto) return; const d2 = Math.hypot(ap.x - m.g.position.x, ap.z - m.g.position.z); if (d2 > m.alc + ar + 0.6) return; if (alvo === 'jog') danoJogador(m.dano * (m.chefe ? 1.6 : 1)); else if (m.sombra) danoMonstro(alvo, status().atk * 0.6, false); else { alvo.hp = (alvo.hp || 60) - m.dano; if (alvo.hp <= 0) { alvo.morto = true; alvo.mortoT = 0; } } }, 280); } }
    animaPernas(m, dt); }
  function anda(m, ang, v, dt) { const g = m.g.position; m.g.rotation.y += Math.atan2(Math.sin(ang - m.g.rotation.y), Math.cos(ang - m.g.rotation.y)) * Math.min(1, dt * 8); g.x += Math.sin(ang) * v * dt; g.z += Math.cos(ang) * v * dt; if (!m.dg) colide(g, m.raio); else limitaDG(g); m.estado = 'anda'; }
  const _qq = new T.Quaternion(), _ee = new T.Euler();
  const pose = (b, x, y, z) => { if (b) b.quaternion.copy(b.userData.rest).multiply(_qq.setFromEuler(_ee.set(x, y, z))); };
  function animaOssos(m, dt) { const o = m.ossos, anda = m.estado === 'anda' || m.estado === 'vaga'; m.fase = (m.fase || 0) + dt * (anda ? m.vel * 1.9 : 1.2); const f = m.fase, w = anda ? 1 : 0;
    let atk = 0; if (m.atkT != null) { m.atkT += dt; const u = m.atkT / 0.6; atk = u < 1 ? Math.sin(u * Math.PI) : 0; if (u >= 1) m.atkT = null; }
    const resp = Math.sin(f * 0.8) * 0.04 * (1 - w);
    pose(o.LeftUpLeg, -Math.sin(f) * 0.55 * w, 0, 0); pose(o.RightUpLeg, Math.sin(f) * 0.55 * w, 0, 0);
    pose(o.LeftLeg, Math.max(0, Math.sin(f + 1.4)) * 0.9 * w, 0, 0); pose(o.RightLeg, Math.max(0, -Math.sin(f + 1.4)) * 0.9 * w, 0, 0);
    pose(o.Spine, 0.18 + resp + atk * 0.35 + (m.hitT < 0.2 ? -0.3 : 0), Math.sin(f) * 0.08 * w, 0); pose(o.Spine1, 0.08, 0, 0);
    // braços: abaixados (sai da pose em T), balançam andando e sobem pro golpe
    const bL = Math.sin(f) * 0.45 * w, bR = -Math.sin(f) * 0.45 * w;
    pose(o.LeftArm, ARM_X * (1 - atk * 0.9), 0, LZ * (bL + atk * 1.5)); pose(o.RightArm, ARM_X * (1 - atk * 0.9), 0, -LZ * (bR + atk * 1.5));
    pose(o.LeftForeArm, 0, 0, ANTE_Z * (0.3 + atk * 0.7)); pose(o.RightForeArm, 0, 0, -ANTE_Z * (0.3 + atk * 0.7));
    if (m.hitT < 0.15) m.b.position.z = -0.12; else m.b.position.z *= 0.8; }
  let ARM_X = 1.1, LZ = 1, ANTE_Z = 0.6;
  function animaPernas(m, dt) { if (m.ossos) return animaOssos(m, dt); const anda = m.estado === 'anda' || m.estado === 'vaga'; m.fase = (m.fase || 0) + dt * (anda ? m.vel * 2.2 : 0); m.L.forEach((l, i) => { l.rotation.x = anda ? Math.sin(m.fase + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.6 : l.rotation.x * 0.8; });
    if (m.hitT < 0.15) m.b.position.z = -0.12; else m.b.position.z *= 0.8; if (m.atkT != null) { m.atkT += dt; const u = m.atkT / 0.35; m.A.forEach((a, i) => { a.rotation.x = u < 1 ? -Math.sin(u * Math.PI) * 2.2 : 0; }); if (m.cab) m.cab.rotation.x = u < 1 ? Math.sin(u * Math.PI) * 0.3 : 0; if (u >= 1) m.atkT = null; } }
  function ataqueVisual(m) { m.atkT = 0; }
  function danoPredio(b, d, x, z) { if (b.assoc) return; b.hp -= d; if (Math.random() < 0.5) particulas(x, 1 + Math.random() * 4, z, '#8a8a8a', 3, 2, 1.2, 1.4);
    if (!b.fogo && b.hp < b.max * 0.6) { b.fogo = brilho('#ff6a1a', 6, 0.8); b.fogo.position.set(x, Math.min(b.h * 0.4, 8), z); scene.add(b.fogo); }
    if (b.hp <= 0 && !b.morto) { b.morto = true; poePredio(b.i, 0.12); particulas((b.x0 + b.x1) / 2, 3, (b.z0 + b.z1) / 2, '#9a948a', 40, 9, 1.6, 3); tremor = 0.7; sistema('Um prédio <b>desabou</b>!', true); } }

  // ---------------- PORTAIS ----------------
  const POR = []; // vivos na cena: {d (dados salvos), g, label, ...}
  const discoMat = cor => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: { value: 0 }, uC: { value: new T.Color(cor) }, uQ: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec2 vU; uniform float uT; uniform vec3 uC; uniform float uQ;
      void main(){ vec2 p = vU - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
        float s = sin(a * 5.0 + r * 14.0 - uT * 3.5) * 0.5 + 0.5; float s2 = sin(a * 3.0 - r * 9.0 + uT * 2.0) * 0.5 + 0.5;
        vec3 c = mix(uC * 0.25, uC, s * 0.7 + s2 * 0.3); c += vec3(1.0) * pow(1.0 - r, 3.0) * 0.8; c = mix(c, vec3(1.0, 0.1, 0.15), uQ * (0.5 + 0.5 * sin(uT * 12.0)));
        float al = smoothstep(1.0, 0.85, r); gl_FragColor = vec4(c, al * 0.95); }` });
  function labelCanvas() { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.scale.set(7, 2.2, 1); s.renderOrder = 10; return { c, t, s }; }
  function fmt(ms) { if (ms <= 0) return '00:00:00'; const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return [h, m, ss].map(v => String(v).padStart(2, '0')).join(':'); }
  function desenhaLabel(p) { const { c, t } = p.lab, g = c.getContext('2d'), R = RANKS[p.d.rank]; g.clearRect(0, 0, 512, 160); g.fillStyle = 'rgba(6,14,30,.78)'; g.strokeStyle = R.cor; g.lineWidth = 5; g.beginPath(); g.roundRect ? g.roundRect(8, 8, 496, 144, 14) : g.rect(8, 8, 496, 144); g.fill(); g.stroke();
    g.textAlign = 'center'; g.fillStyle = R.cor; g.font = '900 54px system-ui'; g.fillText(p.d.teste ? 'PORTAL S — TESTE' : p.d.estado === 'quebrado' ? 'QUEBRA DE DUNGEON' : 'PORTAL CLASSE ' + p.d.rank, 256, 70); g.fillStyle = '#e8f4ff'; g.font = '700 42px system-ui';
    g.fillText(p.d.estado === 'quebrado' ? 'Monstros soltos: ' + MON.filter(m => m.quebra && m.portal === p.d.id && !m.morto).length : (p.d.teste ? 'Não quebra · entre pra testar' : '⏳ ' + fmt(p.d.quebra - Date.now())), 256, 128); t.needsUpdate = true; }
  function criaPortalVisual(d) { const R = RANKS[d.rank], s = R.tam, g = grp(scene, d.x, 0, d.z); g.rotation.y = d.ry || 0;
    const anel = new T.Mesh(new T.TorusGeometry(2.3, 0.2, 8, 48), new T.MeshBasicMaterial({ color: R.cor })); anel.position.y = 2.6; g.add(anel);
    const anel2 = new T.Mesh(new T.TorusGeometry(2.55, 0.06, 6, 48), new T.MeshBasicMaterial({ color: R.cor2, transparent: true, opacity: 0.8, blending: T.AdditiveBlending })); anel2.position.y = 2.6; g.add(anel2);
    const disco = new T.Mesh(new T.CircleGeometry(2.2, 48), discoMat(R.cor)); disco.position.y = 2.6; g.add(disco);
    const feixe = new T.Mesh(new T.CylinderGeometry(0.6, 1.4, 120, 16, 1, true), new T.MeshBasicMaterial({ color: R.cor, transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); feixe.position.y = 60; g.add(feixe);
    const gl = brilho(R.cor, 10, 0.55); gl.position.y = 2.6; g.add(gl);
    const rach = new T.Mesh(new T.RingGeometry(1.5, 3.6, 40), new T.MeshBasicMaterial({ color: R.cor, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false })); rach.rotation.x = -Math.PI / 2; rach.position.y = 0.05; g.add(rach);
    g.scale.setScalar(s); const lab = labelCanvas(); lab.s.position.y = 6.4; g.add(lab.s);
    const p = { d, g, anel, anel2, disco, feixe, lab, t: 0 }; POR.push(p); desenhaLabel(p); return p; }
  function lugarLivre() { const R = Math.random; for (let k = 0; k < 60; k++) { const qx = Math.floor(R() * NB), qz = Math.floor(R() * NB); let x, z, ry = 0;
      if (tipoQ(qx, qz) < 0.18 && R() < 0.6) { x = qx * BL + RUA + BL / 2 - RUA / 2 - MEIO; z = qz * BL + RUA + BL / 2 - RUA / 2 - MEIO; } else { const t = 8 + R() * (BL - 16); if (R() < 0.5) { x = qx * BL + RUA / 2 - MEIO; z = qz * BL + RUA + t - MEIO; ry = Math.PI / 2; } else { x = qx * BL + RUA + t - MEIO; z = qz * BL + RUA / 2 - MEIO; } }
      if (POR.some(p => Math.hypot(p.d.x - x, p.d.z - z) < 30)) continue; if (Math.hypot(jog.g.position.x - x, jog.g.position.z - z) < 12) continue; return [x, z, ry]; } return [0, 0, 0]; }
  function sorteiaRank() { let t = ORDEM.reduce((a, k) => a + RANKS[k].peso, 0) * Math.random(); for (const k of ORDEM) { t -= RANKS[k].peso; if (t <= 0) return k; } return 'D'; }
  function novoPortal(rank, idade, aviso) { const [x, z, ry] = lugarLivre(); const agora = Date.now(); const d = { id: ++S.seq, rank: rank || sorteiaRank(), x, z, ry, nasce: agora - (idade || 0), quebra: agora - (idade || 0) + DIA, estado: 'aberto' };
    S.portais.push(d); salva(); const p = criaPortalVisual(d); if (aviso !== false) setTimeout(() => emite('portal', d), 0); if (aviso !== false) { sistema(`Um <b>portal de Classe ${d.rank}</b> apareceu na cidade! Feche ele em 24 horas ou haverá uma <b>quebra de dungeon</b>.`, d.rank === 'S' || d.rank === 'A', '🌀 NOVO PORTAL'); particulas(x, 3, z, RANKS[d.rank].cor, 30, 6, 1); } return p; }
  function tiraPortal(p) { scene.remove(p.g); POR.splice(POR.indexOf(p), 1); S.portais = S.portais.filter(d => d !== p.d); salva(); if (p.d.teste) setTimeout(portalTeste, 3000); }
  function quebraPortal(p) { p.d.estado = 'quebrado'; salva(); emite('quebra', p.d); const R = RANKS[p.d.rank]; tremor = 0.9; particulas(p.d.x, 3, p.d.z, R.cor, 50, 9, 1.4, 1); onda(p.d.x, p.d.z, R.cor, 14); p.disco.material.uniforms.uQ.value = 1;
    sistema(`<b>QUEBRA DE DUNGEON!</b> O portal de Classe ${p.d.rank} não foi fechado a tempo. Os monstros estão destruindo a cidade!`, true, '🚨 EMERGÊNCIA');
    for (let i = 0; i < R.n; i++) { const a = i / R.n * 6.28, t = R.tipos[i % R.tipos.length]; const m = criaMonstro(t, p.d.rank, p.d.x + Math.cos(a) * 3, p.d.z + Math.sin(a) * 3, { quebra: true }); m.portal = p.d.id; }
    const ch = criaMonstro(R.tipos[0], p.d.rank, p.d.x, p.d.z + 2, { quebra: true, chefe: true }); ch.portal = p.d.id; TRANS.forEach(c => { c.parado = Math.hypot(c.x - p.d.x, c.z - p.d.z) < 80; }); }
  function portaisFrame(dt) { const agora = Date.now(); POR.slice().forEach(p => { p.t += dt; p.anel.rotation.z += dt * 0.6; p.anel2.rotation.z -= dt * 0.9; p.disco.material.uniforms.uT.value = p.t; p.feixe.material.opacity = (U_NOITE.value > 0.5 ? 0.3 : 0.16) + Math.sin(p.t * 2) * 0.04;
      if (p.d.estado === 'aberto' && agora >= p.d.quebra) quebraPortal(p);
      if (p.d.estado === 'quebrado' && !MON.some(m => m.quebra && m.portal === p.d.id && !m.morto)) { sistema(`A quebra de dungeon de Classe ${p.d.rank} foi <b>contida</b>! A cidade está a salvo.`, false, '✅ AMEAÇA ELIMINADA'); ganhaXp(Math.round(150 * RANKS[p.d.rank].mult)); TRANS.forEach(c => { c.parado = false; }); tiraPortal(p); return; }
      p.labT = (p.labT || 0) - dt; if (p.labT <= 0) { p.labT = 1; desenhaLabel(p); } });
    // portais novos de tempos em tempos (no máximo 6 ao mesmo tempo)
    if (!jog.emDG && !jog.emSala && agora - S.ultimoPortal > (TESTE ? 40e3 : 4 * 60e3) && POR.filter(p => p.d.estado === 'aberto' && !p.d.teste).length < 6) { S.ultimoPortal = agora; novoPortal(); } }

  // ---------------- DUNGEON (dentro do portal) ----------------
  const DG = { g: grp(scene), ativo: false, portal: null, onda: 0, saida: null, R: 40 }; DG.g.visible = false;
  { const pedra = new T.InstancedMesh(G.dod, mat('#3a3448'), 70), R = rng(4); for (let i = 0; i < 70; i++) { const a = i / 70 * 6.28, r = DG.R + 2 + R() * 3, s = 3 + R() * 5; pedra.setMatrixAt(i, _m4.compose(_v.set(Math.cos(a) * r, s * 0.5, Math.sin(a) * r), _q.setFromAxisAngle(_s.set(0, 1, 0), R() * 6), _s.set(s, s * (1.5 + R()), s))); } DG.g.add(pedra);
    const chaoD = new T.Mesh(new T.CircleGeometry(DG.R + 4, 48), mat('#4a4058')); chaoD.rotation.x = -Math.PI / 2; chaoD.receiveShadow = true; DG.g.add(chaoD);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; const t = grp(DG.g, Math.cos(a) * (DG.R - 1), 0, Math.sin(a) * (DG.R - 1)); P(t, 'cil', '#4a3a2a', 0, 1.2, 0, 0.12, 2.4, 0.12); const f = brilho('#ff8a2a', 3, 0.9); f.position.y = 2.6; t.add(f); }
    for (let i = 0; i < 18; i++) { const R2 = rng(i + 50); const c = P(DG.g, 'cone', '#6a5ae8', (R2() - 0.5) * DG.R * 1.4, 0.6, (R2() - 0.5) * DG.R * 1.4, 0.3, 1.2 + R2() * 1.5, 0.3, 0, 0, (R2() - 0.5) * 0.4, true); } }
  DG.g.position.set(0, -500, 0); // fica longe da cidade
  function limitaDG(p) { const dx = p.x - DG.g.position.x, dz = p.z - DG.g.position.z, d = Math.hypot(dx, dz); if (d > DG.R - 1) { p.x = DG.g.position.x + dx / d * (DG.R - 1); p.z = DG.g.position.z + dz / d * (DG.R - 1); } }
  function fade(fn) { $('fade').style.opacity = 1; setTimeout(() => { fn(); setTimeout(() => { $('fade').style.opacity = 0; }, 150); }, 480); }
  function entraDG(p) { if (DG.ativo || DG.entrando) return; const R = RANKS[p.d.rank], meu = RANK_CAC(); if (ORDEM.indexOf(p.d.rank) < ORDEM.indexOf(rankPortal(meu)) - 1 && !p.avisado) { p.avisado = true; sistema(`Cuidado: este portal é de <b>Classe ${p.d.rank}</b> e você é Caçador de <b>Classe ${meu}</b>. Toque de novo pra entrar mesmo assim.`, true); return; }
    DG.entrando = true; fade(() => { DG.entrando = false; jog.emDG = true; DG.ativo = true; DG.portal = p; DG.onda = 0; DG.g.visible = true; cidade.visible = false; POR.forEach(q => q.g.visible = false); MON.forEach(m => { if (!m.dg && !m.sombra) m.g.visible = false; });
      jog.posCidade = jog.g.position.clone(); jog.g.position.set(DG.g.position.x, 0, DG.g.position.z + DG.R - 6); jog.g.position.y = DG.g.position.y; jog.ry = Math.PI; camYaw = 0;
      AMIGOS().forEach((m, i) => { m.dg = true; m.g.position.set(jog.g.position.x + (i - 2) * 1.2, DG.g.position.y, jog.g.position.z + 2); });
      scene.fog.color.set('#1a1030'); scene.fog.near = 18; scene.fog.far = 95; pintaCeu('#0a0614', '#2a1846'); hemi.intensity = 1.0; hemi.groundColor.set('#6a4aa8'); sol.intensity = 1.1; sol.color.set('#b49aff'); U_NOITE.value = 0;
      sistema(`Você entrou no <b>portal de Classe ${p.d.rank}</b>. Derrote todos os monstros e o chefe pra fechar o portal.`, false, '🌀 DUNGEON'); setTimeout(() => proximaOnda(), 1500); }); }
  function proximaOnda() { if (!DG.ativo) return; const R = RANKS[DG.portal.d.rank]; DG.onda++; const y = DG.g.position.y, cx = DG.g.position.x, cz = DG.g.position.z;
    if (DG.onda <= 3) { const n = Math.ceil(R.n * (0.5 + DG.onda * 0.25)); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = 8 + Math.random() * 20; const m = criaMonstro(R.tipos[Math.floor(Math.random() * R.tipos.length)], DG.portal.d.rank, cx + Math.cos(a) * r, cz + Math.sin(a) * r - 6, { dg: true }); m.g.position.y = y; } sistema(`Onda ${DG.onda} de 3`, false, '⚔ DUNGEON'); }
    else if (DG.onda === 4) { const m = criaMonstro(R.tipos[0], DG.portal.d.rank, cx, cz - 14, { dg: true, chefe: true }); m.g.position.y = y; sistema(`<b>CHEFE:</b> ${R.chefe}`, true, '☠ CHEFE DA DUNGEON'); tremor = 0.5; }
    else { const s = grp(scene, cx, y, cz - 18); const an = new T.Mesh(new T.TorusGeometry(1.8, 0.15, 8, 40), new T.MeshBasicMaterial({ color: '#58c8ff' })); an.position.y = 2.2; s.add(an); const dc = new T.Mesh(new T.CircleGeometry(1.7, 40), discoMat('#58c8ff')); dc.position.y = 2.2; s.add(dc); DG.saida = { g: s, dc };
      sistema('Dungeon <b>completa</b>! Um portal de saída apareceu. Você ganhou <b>1 Poção</b> e <b>1 Pedra de Mana</b>.', false, '✅ PORTAL FECHADO'); S.inv.pocao = (S.inv.pocao || 0) + 1; S.inv.mana = (S.inv.mana || 0) + 1; emite('dgfim', R.nome); ganhaXp(Math.round(200 * R.mult)); S.moedas += Math.round(100 * R.mult); salva(); } }
  function saiDG(limpou) { fade(() => { const p = DG.portal; DG.ativo = false; jog.emDG = false; DG.g.visible = false; cidade.visible = true; POR.forEach(q => q.g.visible = true); MON.slice().forEach(m => { if (m.dg && !m.sombra) remove(m); else m.g.visible = true; });
      if (DG.saida) { scene.remove(DG.saida.g); DG.saida = null; } jog.g.position.copy(jog.posCidade || new T.Vector3()); jog.g.position.x += 4; jog.g.position.y = 0;
      AMIGOS().forEach((m, i) => { m.dg = false; m.g.position.set(jog.g.position.x - 1.5 - i, 0, jog.g.position.z - 1.5); });
      scene.fog.near = 90; scene.fog.far = 330; hemi.groundColor.set('#4a5060'); if (limpou && p) { tiraPortal(p); sistema(`O portal de Classe ${p.d.rank} foi <b>fechado</b>. Bom trabalho, Caçador.`, false); } }); }
  function dgFrame(dt) { if (!DG.ativo) return; if (DG.onda >= 1 && DG.onda <= 4 && !DG.espera && !MON.some(m => m.dg && !m.sombra && !m.morto)) { DG.espera = true; setTimeout(() => { DG.espera = false; proximaOnda(); }, DG.onda >= 4 ? 400 : 1300); }
    if (DG.saida) { DG.saida.dc.material.uniforms.uT.value += dt; if (Math.hypot(jog.g.position.x - DG.saida.g.position.x, jog.g.position.z - DG.saida.g.position.z) < 2.2) saiDG(true); } }

  // ---------------- JOGADOR: vida, xp, combate ----------------
  function ganhaXp(n) { S.xp += n; let subiu = false; while (S.xp >= xpPara(S.nv)) { S.xp -= xpPara(S.nv); S.nv++; S.pontos = (S.pontos || 0) + 5; subiu = true; } if (subiu) emite('nivel', S.nv); if (subiu) { const st = status(); jog.hp = st.hp; jog.mp = st.mp; sistema(`Você subiu para o <b>nível ${S.nv}</b>!`, false, '⬆ LEVEL UP'); verificaMetas(); particulas(jog.g.position.x, jog.g.position.y + 1, jog.g.position.z, '#58c8ff', 30, 5, 1); } salva(); }
  const GANCHOS = { ataque: [], mira: [], preso: null };
  function danoJogador(d) { if (jog.morto || jog.invT > 0) return; d *= 100 / (100 + (status().def || 0)); jog.hp -= d; numero(jog.g.position.x, jog.g.position.y + 2.2, jog.g.position.z, '-' + Math.round(d), '#ff5a6a'); $('vinheta').style.boxShadow = 'inset 0 0 120px rgba(255,30,60,.55)'; setTimeout(() => { $('vinheta').style.boxShadow = 'inset 0 0 120px rgba(255,30,60,0)'; }, 250);
    if (jog.hp <= 0) { jog.morto = true; toca('Death_A', 0.1); const vaiPreso = S.perigo > 0 && GANCHOS.preso && !jog.emDG; sistema(vaiPreso ? 'Você caiu com o nome <b>vermelho</b> (PK)...' : 'Você caiu em combate...', true, '☠'); setTimeout(() => { if (vaiPreso) { const st = status(); jog.hp = st.hp; jog.mp = st.mp; jog.morto = false; toca('Idle_A', 0); GANCHOS.preso(); return; } const st = status(); jog.hp = st.hp; jog.mp = st.mp; jog.morto = false; toca('Idle_A', 0); if (DG.ativo) saiDG(false); S.moedas = Math.floor(S.moedas * 0.9); salva(); sistema('Você acordou no hospital da Associação dos Caçadores.', false); }, 3000); } }
  function alvosNaFrente(r, arco) { const p = jog.g.position; return MON.filter(m => !m.morto && !m.sombra && m.dg === jog.emDG && m.g.visible).filter(m => { const dx = m.g.position.x - p.x, dz = m.g.position.z - p.z, d = Math.hypot(dx, dz); if (d > r + m.raio) return false; const a = Math.atan2(dx, dz); return Math.abs(Math.atan2(Math.sin(a - jog.ry), Math.cos(a - jog.ry))) < arco; }); }
  function mira() { const p = jog.g.position; let best = null, bd = 6; MON.forEach(m => { if (m.morto || m.sombra || m.dg !== jog.emDG) return; const d = Math.hypot(m.g.position.x - p.x, m.g.position.z - p.z); if (d < bd) { bd = d; best = m; } }); if (best) jog.ry = Math.atan2(best.g.position.x - p.x, best.g.position.z - p.z); else for (const f of GANCHOS.mira) { const q = f(p, 6); if (q) { jog.ry = Math.atan2(q.x - p.x, q.z - p.z); break; } } }
  function atacar() { if (jog.morto || jog.atkT < 0.28) return; mira(); jog.combo = jog.atkT < 0.8 ? (jog.combo % 3) + 1 : 1; jog.atkT = 0; const st = status(), p = jog.g.position;
    const a = ANI.a.Throw; if (a) { if (ANI.atual) ANI.atual.fadeOut(0.05); a.reset().setEffectiveTimeScale(ANIMS.some(c => c.name === 'Roll') ? 1.8 : 2.2).fadeIn(0.04).play(); ANI.atual = a; }
    corte(p.x + Math.sin(jog.ry) * 1.1, p.y + 1.1 + (jog.combo === 2 ? 0.2 : 0), p.z + Math.cos(jog.ry) * 1.1, jog.ry, jog.combo === 3 ? '#b46aff' : (S.equip && ARMAS[S.equip] ? ARMAS[S.equip].cor : '#8ad8ff'), jog.combo === 3 ? 2.2 : 1.6);
    alvosNaFrente(jog.combo === 3 ? 3.2 : 2.6, 1.1).forEach(m => { const cr = Math.random() < 0.15 + (st.agi - 10) * 0.002; danoMonstro(m, st.atk * (jog.combo === 3 ? 1.8 : 1) * (cr ? 2 : 1), cr); }); if (!jog.emDG) GANCHOS.ataque.forEach(f => f(p, jog.ry, jog.combo === 3 ? 3.2 : 2.6, 1.1, st.atk * (jog.combo === 3 ? 1.8 : 1))); bip(500 + jog.combo * 120); }
  function dash() { if (jog.morto || jog.dashCd > 0) return; jog.dashCd = 1.2; jog.dashT = 0.2; jog.invT = 0.35; const p = jog.g.position; particulas(p.x, p.y + 1, p.z, '#58c8ff', 10, 2, 0.4); const r = ANI.a.Roll; if (r) { if (ANI.atual) ANI.atual.fadeOut(0.05); r.reset().setEffectiveTimeScale(2.2).fadeIn(0.05).play(); ANI.atual = r; jog.atkT = 0; } }
  function habilidade() { if (jog.morto || jog.skillCd > 0 || jog.mp < 20) { if (jog.mp < 20) sistema('Mana insuficiente.', false); return; } jog.mp -= 20; jog.skillCd = 5; const p = jog.g.position, st = status(); onda(p.x, p.z, '#b46aff', 8); for (let i = 0; i < 4; i++) setTimeout(() => corte(p.x, p.y + 1, p.z, jog.ry + i * 1.6, '#b46aff', 3.2), i * 70);
    MON.filter(m => !m.morto && !m.sombra && m.dg === jog.emDG && Math.hypot(m.g.position.x - p.x, m.g.position.z - p.z) < 4.5 + m.raio).forEach(m => danoMonstro(m, st.atk * 2.6, true)); if (!jog.emDG) GANCHOS.ataque.forEach(f => f(p, jog.ry, 4.5, Math.PI, st.atk * 2.6)); tremor = 0.3; const a = ANI.a.Equipar || ANI.a.Use_Item || ANI.a.Throw; if (a === ANI.a.Equipar && a) { jog.clipT = 0.9; } if (a) { if (ANI.atual) ANI.atual.fadeOut(0.05); a.reset().setEffectiveTimeScale(1.6).fadeIn(0.05).play(); ANI.atual = a; jog.atkT = 0; } }
  function essenciaPerto() { const p = jog.g.position; return MON.find(m => m.morto && m.essencia > 0 && Math.hypot(m.g.position.x - p.x, m.g.position.z - p.z) < 6); }
  function erguer() { const m = essenciaPerto(); if (!m) return; setTimeout(() => emite('erguer'), 0); if (AMIGOS().length >= 6) { sistema('Você já tem o máximo de 6 soldados das sombras.', false); return; } if (jog.mp < 15) { sistema('Mana insuficiente.', false); return; } jog.mp -= 15;
    m.essencia = 0; if (m.essS) scene.remove(m.essS); const pos = m.g.position.clone(); remove(m); const s = criaMonstro(m.tipo, 'D', pos.x, pos.z, { sombra: true, dg: jog.emDG }); s.g.position.y = pos.y; s.hp = 999; s.vel = Math.max(4.5, m.vel); s.dano = m.dano;
    particulas(pos.x, pos.y + 1, pos.z, '#8a4aff', 26, 4, 1); onda(pos.x, pos.z, '#8a4aff', 4); sistema('<b>Levante-se.</b> Um soldado das sombras se juntou a você.', false, '👤 EXTRAÇÃO DE SOMBRA'); S.sombras = AMIGOS().length; salva(); }

  // ---------------- CONTROLES ----------------
  let camYaw = 0, camPitch = 0.42, camDist = 8; const K = {}; const joy = { x: 0, y: 0, id: null, ox: 0, oy: 0 };
  addEventListener('keydown', e => { if (e.target && e.target.tagName === 'INPUT') return; K[e.code] = true; if (e.code === 'KeyJ' || e.code === 'Space') atacar(); if (e.code === 'KeyK' || e.code === 'ShiftLeft') dash(); if (e.code === 'KeyL') habilidade(); if (e.code === 'KeyE') { if (essenciaPerto()) erguer(); else if (portalPerto()) entraDG(portalPerto()); } });
  addEventListener('keyup', e => { K[e.code] = false; });
  const jb = $('joyBase'), jbola = $('joyBola');
  $('joy').addEventListener('touchstart', e => { const t = e.changedTouches[0]; joy.id = t.identifier; joy.ox = t.clientX; joy.oy = t.clientY; jb.style.display = 'block'; jb.style.left = (t.clientX - 60) + 'px'; jb.style.top = (t.clientY - 60) + 'px'; e.preventDefault(); }, { passive: false });
  let camTouch = null;
  addEventListener('touchmove', e => { for (const t of e.changedTouches) { if (t.identifier === joy.id) { let dx = t.clientX - joy.ox, dy = t.clientY - joy.oy; const d = Math.hypot(dx, dy), m = 50; if (d > m) { dx = dx / d * m; dy = dy / d * m; } joy.x = dx / m; joy.y = dy / m; jbola.style.left = (35 + dx) + 'px'; jbola.style.top = (35 + dy) + 'px'; }
      else if (camTouch && t.identifier === camTouch.id) { camYaw -= (t.clientX - camTouch.x) * 0.006; camPitch = clamp(camPitch + (t.clientY - camTouch.y) * 0.004, 0.08, 1.2); camTouch.x = t.clientX; camTouch.y = t.clientY; } } }, { passive: true });
  addEventListener('touchend', e => { for (const t of e.changedTouches) { if (t.identifier === joy.id) { joy.id = null; joy.x = joy.y = 0; jb.style.display = 'none'; jbola.style.left = '35px'; jbola.style.top = '35px'; } if (camTouch && t.identifier === camTouch.id) camTouch = null; } });
  cv.addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (!camTouch && t.clientX > innerWidth * 0.45) camTouch = { id: t.identifier, x: t.clientX, y: t.clientY }; }, { passive: true });
  let md = null; cv.addEventListener('mousedown', e => { md = { x: e.clientX, y: e.clientY }; }); addEventListener('mouseup', () => { md = null; }); addEventListener('mousemove', e => { if (!md) return; camYaw -= (e.clientX - md.x) * 0.005; camPitch = clamp(camPitch + (e.clientY - md.y) * 0.004, 0.08, 1.2); md.x = e.clientX; md.y = e.clientY; });
  addEventListener('wheel', e => { camDist = clamp(camDist + e.deltaY * 0.01, 4, 22); });
  const tap = (el, fn) => { el.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); fn(); }, { passive: false }); el.addEventListener('mousedown', e => { e.stopPropagation(); fn(); }); };
  let segura = false; $('bAtk').addEventListener('touchstart', e => { e.preventDefault(); segura = true; atacar(); }, { passive: false }); $('bAtk').addEventListener('touchend', () => { segura = false; }); $('bAtk').addEventListener('mousedown', () => { segura = true; atacar(); }); addEventListener('mouseup', () => { segura = false; });
  tap($('bDash'), dash); tap($('bSkill'), habilidade); tap($('bArise'), erguer); tap($('bEntrar'), () => { const p = portalPerto(); if (p) entraDG(p); });
  function portalPerto() { if (jog.emDG || jog.emSala) return null; const q = jog.g.position; return POR.find(p => p.d.estado === 'aberto' && Math.hypot(p.d.x - q.x, p.d.z - q.z) < 4.5 * RANKS[p.d.rank].tam); }
  // lista de portais
  let alvoGuia = null;
  function painelPortais() { const el = $('painel'); const q = jog.g.position; const lst = POR.slice().sort((a, b) => ORDEM.indexOf(a.d.rank) - ORDEM.indexOf(b.d.rank));
    el.innerHTML = (() => { const [ax, az] = portaAssoc(); return `<h3>LOCAIS</h3><div class="pt" data-id="assoc"><div class="l" style="background-image:url(ui/assoc.png)"></div><div class="tx"><b>Associação dos Caçadores</b><small>${Math.round(Math.hypot(ax - q.x, az - q.z))} m · medição de poder</small></div><span>➤</span></div>`; })() + '<h3 style="margin-top:12px">PORTAIS ATIVOS</h3>' + (lst.length ? '' : '<p style="text-align:center;opacity:.8">Nenhum portal aberto agora.</p>') + lst.map(p => { const R = RANKS[p.d.rank]; return `<div class="pt" data-id="${p.d.id}"><div class="l" style="background-image:url(ui/${p.d.estado === 'quebrado' ? 'e_alerta' : 'e_' + p.d.rank}.png)">${p.d.estado === 'quebrado' ? '!' : p.d.rank}</div><div class="tx"><b>${p.d.teste ? 'Portal S — TESTE' : p.d.estado === 'quebrado' ? '🚨 QUEBRA DE DUNGEON' : 'Portal Classe ' + p.d.rank}</b><small>${Math.round(Math.hypot(p.d.x - q.x, p.d.z - q.z))} m · ${p.d.teste ? 'não quebra' : p.d.estado === 'quebrado' ? 'monstros na rua!' : 'quebra em ' + fmt(p.d.quebra - Date.now())}</small></div><span>➤</span></div>`; }).join('') + '<button class="fx">Fechar</button>';
    el.style.display = 'block'; el.querySelectorAll('.pt').forEach(d => tap(d, () => { if (d.dataset.id === 'assoc') { const [ax, az] = portaAssoc(); alvoGuia = { fixo: true, d: { x: ax, z: az } }; } else alvoGuia = POR.find(p => p.d.id === +d.dataset.id); el.style.display = 'none'; sistema('Rota marcada. Siga a seta.', false); })); tap(el.querySelector('.fx'), () => { el.style.display = 'none'; }); }
  tap($('btnPortais'), painelPortais);

  // ---------------- HUD e minimapa ----------------
  const mm = $('mmc').getContext('2d');
  function hud() { const st = status(), pk = S.perigo > 0, cl = S.rank ? CL(S.rank) : null, xr = clamp(S.xp / xpPara(S.nv), 0, 1);
    $('sNome').textContent = S.nome; $('sNome').classList.toggle('is-pk', pk); $('sRank').textContent = RANK_CAC(); $('sRank').style.color = cl ? cl[2] : '#fff'; $('sRank').style.fontSize = (S.rank || '').length > 2 ? '18px' : '24px';
    $('sNv').innerHTML = 'Nv<br>' + S.nv + (S.despertar ? '⚡' : ''); $('xpRing').style.strokeDashoffset = 226.19 * (1 - xr); $('xpPct').textContent = Math.round(xr * 100) + '% XP';
    $('xpNum').textContent = Math.floor(S.xp).toLocaleString('pt-BR') + '/' + xpPara(S.nv).toLocaleString('pt-BR');
    $('hp').firstChild.style.transform = `scaleX(${clamp(jog.hp / st.hp, 0, 1)})`; $('mp').firstChild.style.transform = `scaleX(${clamp(jog.mp / st.mp, 0, 1)})`;
    $('hpT').textContent = Math.max(0, Math.round(jog.hp)) + ' / ' + st.hp; $('mpT').textContent = Math.round(jog.mp) + ' / ' + st.mp; $('ouroT').textContent = (S.moedas || 0).toLocaleString('pt-BR'); $('sombT').textContent = AMIGOS().length;
    $('pkTag').style.display = pk ? 'inline-block' : 'none'; if (pk) $('pkTag').textContent = 'PK • Perigo ' + S.perigo + '/100';
    $('bSkill').classList.toggle('cd', jog.skillCd > 0 || jog.mp < 20); $('bDash').classList.toggle('cd', jog.dashCd > 0); $('bArise').style.display = essenciaPerto() ? 'flex' : 'none'; $('bEntrar').style.display = portalPerto() ? 'flex' : 'none';
    if (portalPerto()) $('bEntrar').textContent = '🌀 Entrar no portal Classe ' + portalPerto().d.rank;
    // minimapa
    const W = 264, esc = 1.1, q = jog.g.position; mm.fillStyle = jog.emDG ? '#140c22' : '#1c2028'; mm.fillRect(0, 0, W, W); mm.save(); mm.translate(W / 2, W / 2); mm.rotate(camYaw); mm.scale(esc, esc); mm.translate(-q.x, -q.z);
    if (!jog.emDG) { mm.fillStyle = '#3a404c'; for (let i = 0; i <= NB; i++) { const c = i * BL - MEIO; mm.fillRect(c, -MEIO, RUA, MEIO * 2 + RUA); mm.fillRect(-MEIO, c, MEIO * 2 + RUA, RUA); } mm.fillStyle = '#5a6070'; COL.forEach(b => { if (!b.morto) mm.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); });
      POR.forEach(p => { const R = RANKS[p.d.rank]; mm.fillStyle = p.d.estado === 'quebrado' ? '#ff2a3a' : R.cor; mm.beginPath(); mm.arc(p.d.x, p.d.z, 7, 0, 7); mm.fill(); }); }
    MON.forEach(m => { if (m.morto || m.dg !== jog.emDG) return; mm.fillStyle = m.sombra ? '#b46aff' : '#ff4a4a'; mm.fillRect(m.g.position.x - 2, m.g.position.z - 2, 4, 4); }); mm.restore();
    mm.fillStyle = '#58c8ff'; mm.beginPath(); mm.moveTo(W / 2, W / 2 - 9); mm.lineTo(W / 2 - 6, W / 2 + 6); mm.lineTo(W / 2 + 6, W / 2 + 6); mm.fill();
    // Associação dos Caçadores no minimapa
    if (!jog.emDG && !jog.emSala) { const [ax, az] = portaAssoc(), dx = ax - q.x, dz = az - q.z; const a = Math.atan2(dz, dx) + camYaw; const d = Math.min(Math.hypot(dx, dz) * esc, W / 2 - 16); const x = W / 2 + Math.cos(a) * d, y = W / 2 + Math.sin(a) * d;
      mm.fillStyle = '#58c8ff'; mm.beginPath(); mm.arc(x, y, 14, 0, 7); mm.fill(); mm.strokeStyle = '#05070d'; mm.lineWidth = 3; mm.stroke(); mm.font = '16px system-ui'; mm.textAlign = 'center'; mm.textBaseline = 'middle'; mm.fillText('🏛', x, y + 1); }
    // letras dos portais na borda do minimapa
    if (!jog.emDG) POR.forEach(p => { const dx = p.d.x - q.x, dz = p.d.z - q.z; const a = Math.atan2(dz, dx) + camYaw; const d = Math.min(Math.hypot(dx, dz) * esc, W / 2 - 16); const x = W / 2 + Math.cos(a) * d, y = W / 2 + Math.sin(a) * d; mm.fillStyle = '#05070d'; mm.beginPath(); mm.arc(x, y, 12, 0, 7); mm.fill(); mm.fillStyle = RANKS[p.d.rank].cor; mm.font = '900 18px system-ui'; mm.textAlign = 'center'; mm.textBaseline = 'middle'; mm.fillText(p.d.rank, x, y + 1); });
    // seta até o portal marcado
    const seta = $('seta'); if (alvoGuia && (alvoGuia.fixo || POR.includes(alvoGuia)) && !jog.emDG && !jog.emSala) { const dx = alvoGuia.d.x - q.x, dz = alvoGuia.d.z - q.z; if (Math.hypot(dx, dz) < 6) { alvoGuia = null; seta.style.display = 'none'; } else { const a = camYaw + Math.PI - Math.atan2(dx, dz); seta.style.display = 'block'; seta.style.left = (innerWidth / 2 + Math.sin(a) * 90 - 13) + 'px'; seta.style.top = (innerHeight / 2 - Math.cos(a) * 90 - 16) + 'px'; seta.style.transform = `rotate(${a - Math.PI / 2}rad)`; } } else seta.style.display = 'none'; }

  // ---------------- DIA E NOITE (1 dia do jogo = 20 minutos) ----------------
  let hora = 10;
  function ceuFrame(dt) { if (jog.emDG || jog.emSala) return; hora = (hora + dt * 24 / 1200) % 24; const n = hora < 5.5 || hora > 19.5 ? 1 : hora < 7 ? 1 - (hora - 5.5) / 1.5 : hora > 18 ? (hora - 18) / 1.5 : 0; U_NOITE.value = n;
    const ca = new T.Color('#4d8ee0').lerp(new T.Color('#05081c'), n), cb = new T.Color('#cfe2f6').lerp(new T.Color('#1a2448'), n); const por = hora > 17 && hora < 19.5 ? Math.sin((hora - 17) / 2.5 * Math.PI) : 0; cb.lerp(new T.Color('#ff9a5a'), por * 0.6);
    pintaCeu('#' + ca.getHexString(), '#' + cb.getHexString()); scene.fog.color.copy(cb); hemi.intensity = lerp(1.1, 0.35, n); sol.intensity = lerp(2.2, 0.25, n); sol.color.set(n > 0.5 ? '#8aa8ff' : '#fff3dc'); LUZES.forEach(l => l.material.color.set(n > 0.3 ? '#fff0b0' : '#9a9a9a')); }



  const PODER = ['0', '100.000', '200.000', '300.000', '400.000', '600.000', '700.000', '800.990', '999.999+'];
  // ================= TOTEM 3D DE MEDIÇÃO DE PODER =================
  function criaTotem(pai, x, z) { const G3 = new T.Group(); G3.position.set(x, 0, z); pai.add(G3);
    const tx = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    // texturas procedurais: obsidiana, metal escovado, runas e círculo mágico
    const obsMap = tx(256, 256, (g, w, h) => { g.fillStyle = '#0c1322'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { const v = 15 + Math.random() * 25 | 0; g.fillStyle = `rgb(${v},${v + 6},${v + 18})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.strokeStyle = '#1e293b'; g.lineWidth = 3; for (let k = 32; k < w; k += 64) g.strokeRect(k - 24, 8, 48, h - 16); });
    const metMap = tx(256, 256, (g, w, h) => { g.fillStyle = '#3a4658'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const v = 75 + Math.random() * 50 | 0, x = Math.random() * w, y = Math.random() * h; g.strokeStyle = `rgba(${v},${v + 12},${v + 28},.3)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 20 + Math.random() * 40); g.stroke(); } g.strokeStyle = '#1e293b'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); });
    const runas = 'ᛟᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛞ';
    const runMap = tx(128, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(12, 12, w - 24, h - 24); g.font = 'bold 22px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let y = 40, k = 0; y < h - 30; y += 36, k++) { g.beginPath(); g.moveTo(w / 2, y - 13); g.lineTo(w / 2 + 13, y); g.lineTo(w / 2, y + 13); g.lineTo(w / 2 - 13, y); g.closePath(); g.stroke(); g.fillStyle = '#fff'; g.fillText(runas[k % runas.length], w / 2, y + 1); } });
    const circMap = tx(512, 512, (g, w) => { const c = w / 2; g.strokeStyle = g.fillStyle = '#fff'; [235, 222, 185, 177, 125].forEach((r, i) => { g.lineWidth = i % 2 ? 1.5 : 3; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); });
      for (let sft = 0; sft < 2; sft++) { g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 4; i++) { const a = i * Math.PI / 2 + sft * Math.PI / 4; i ? g.lineTo(c + Math.cos(a) * 177, c + Math.sin(a) * 177) : g.moveTo(c + Math.cos(a) * 177, c + Math.sin(a) * 177); } g.stroke(); }
      g.font = 'bold 15px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; g.save(); g.translate(c + Math.cos(a) * 204, c + Math.sin(a) * 204); g.rotate(a + Math.PI / 2); g.fillText(runas[i % runas.length], 0, 0); g.restore(); } });
    const obs = new T.MeshStandardMaterial({ map: obsMap, roughness: 0.4, metalness: 0.55 }), met = new T.MeshStandardMaterial({ map: metMap, roughness: 0.3, metalness: 0.85 });
    const brilhoM = new T.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 2.2, roughness: 0.2 });
    const placaM = new T.MeshStandardMaterial({ color: '#091122', emissive: '#38bdf8', emissiveMap: runMap, emissiveIntensity: 2.2, roughness: 0.3, metalness: 0.7 });
    const M = (geo, m, px, py, pz, ry) => { const o = new T.Mesh(geo, m); o.position.set(px, py, pz); if (ry) o.rotation.y = ry; o.castShadow = true; G3.add(o); return o; };
    // círculo mágico no chão e feixe de luz
    const circulo = new T.Mesh(new T.PlaneGeometry(8.8, 8.8), new T.MeshBasicMaterial({ map: circMap, color: '#38bdf8', transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false })); circulo.rotation.x = -Math.PI / 2; circulo.position.y = 0.02; G3.add(circulo);
    const feixe = new T.Mesh(new T.CylinderGeometry(1.2, 3, 8, 24, 1, true), new T.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.06, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); feixe.position.y = 4; G3.add(feixe);
    // pedestal octogonal em camadas
    M(new T.CylinderGeometry(2.1, 2.35, 0.32, 8), obs, 0, 0.16, 0, Math.PI / 8); M(new T.CylinderGeometry(1.65, 1.85, 0.28, 8), met, 0, 0.46, 0, Math.PI / 8); M(new T.CylinderGeometry(1.3, 1.45, 0.22, 8), obs, 0, 0.71, 0, Math.PI / 8);
    const halo = M(new T.TorusGeometry(1.75, 0.035, 8, 48), brilhoM, 0, 0.61, 0); halo.rotation.x = Math.PI / 2;
    const cacos = []; for (let i = 0; i < 4; i++) { const o = M(new T.OctahedronGeometry(0.14, 0), brilhoM, 0, 1, 0); o.scale.set(0.7, 1.8, 0.7); cacos.push(o); }
    // pilares com placas rúnicas
    const PH = 5, B0 = 0.82;
    [-1, 1].forEach(sd => { const pg = new T.Group(); pg.position.set(sd * 0.68, B0, 0); G3.add(pg); const A = (geo, m, px, py, pz) => { const o = new T.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; pg.add(o); return o; };
      A(new T.BoxGeometry(0.32, PH, 0.48), met, 0, PH / 2, 0); A(new T.BoxGeometry(0.24, PH - 0.3, 0.04), placaM, 0, PH / 2, 0.24); A(new T.BoxGeometry(0.06, PH - 0.1, 0.52), brilhoM, -sd * 0.16, PH / 2, 0);
      const bt = A(new T.BoxGeometry(0.36, 1.1, 0.45), obs, sd * 0.16, 0.5, 0); bt.rotation.z = -sd * 0.22; const cp = A(new T.ConeGeometry(0.26, 0.55, 4), met, 0, PH + 0.27, 0); cp.rotation.y = Math.PI / 4; });
    // coroa, asas e cristal do topo
    const CY = B0 + PH; M(new T.BoxGeometry(2.1, 0.36, 0.68), obs, 0, CY + 0.18, 0); M(new T.BoxGeometry(2.25, 0.12, 0.74), met, 0, CY + 0.36, 0);
    [-1, 1].forEach(sd => { const w = M(new T.BoxGeometry(0.75, 0.18, 0.14), met, sd * 1.15, CY + 0.48, 0); w.rotation.z = sd * 0.38; });
    const cristal = M(new T.OctahedronGeometry(0.45, 0), brilhoM, 0, CY + 1.05, 0); cristal.scale.set(0.8, 1.65, 0.8);
    const anel = M(new T.TorusGeometry(0.62, 0.025, 8, 36), met, 0, CY + 1.05, 0);
    // tubo de vidro, energia, filamento e raios
    const TH = 4.75, TB = B0 + 0.12;
    M(new T.BoxGeometry(0.86, TH, 0.38), new T.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.18, roughness: 0.08, metalness: 0.1, depthWrite: false }), 0, TB + TH / 2, 0);
    const enM = new T.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 2.6, roughness: 0.15 }); const enG = new T.BoxGeometry(0.68, TH, 0.24); enG.translate(0, TH / 2, 0); const energia = M(enG, enM, 0, TB, 0);
    const fiG = new T.CylinderGeometry(0.05, 0.05, TH, 8); fiG.translate(0, TH / 2, 0); const fil = M(fiG, new T.MeshBasicMaterial({ color: '#ffffff' }), 0, TB, 0.04);
    const raios = []; for (let b = 0; b < 3; b++) { const geo = new T.BufferGeometry().setFromPoints(Array.from({ length: 13 }, () => new T.Vector3())); const l = new T.Line(geo, new T.LineBasicMaterial({ color: '#e0f2fe' })); G3.add(l); raios.push(l); }
    // marcador (guarda) que acompanha o topo da energia
    const marc = new T.Group(); G3.add(marc); const mM = new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#facc15', emissiveIntensity: 2.6 }); marc.add(new T.Mesh(new T.BoxGeometry(1.65, 0.06, 0.56), mM));
    [-1, 1].forEach(sd => { const t = new T.Mesh(new T.ConeGeometry(0.11, 0.24, 4), met); t.rotation.z = sd * Math.PI / 2; t.position.x = sd * 0.92; marc.add(t); });
    // escala: classes à esquerda, poder à direita
    const NIV = [0.11, 0.22, 0.33, 0.44, 0.55, 0.66, 0.78, 0.89, 1.0];
    const spr = (txt, cor, fs) => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.font = `900 ${fs}px system-ui`; g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = cor; g.shadowBlur = 14; g.fillText(txt, 128, 32); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true })); sp.scale.set(1.35, 0.34, 1); return sp; };
    CLASSES.forEach((c, i) => { const y = TB + TH * NIV[i]; const a = spr(c[0], c[2], 48); a.position.set(-1.28, y, 0.16); G3.add(a); const b = spr(PODER[i], '#e2e8f0', 30); b.position.set(1.48, y, 0.16); G3.add(b);
      M(new T.BoxGeometry(0.22, 0.035, 0.08), met, -0.92, y, 0.16); M(new T.BoxGeometry(0.22, 0.035, 0.08), met, 0.92, y, 0.16); });
    // partículas de mana
    const NP = 140, pp = new Float32Array(NP * 3); for (let i = 0; i < NP; i++) { pp[i * 3] = (Math.random() - 0.5) * 4.5; pp[i * 3 + 1] = Math.random() * 7.5; pp[i * 3 + 2] = (Math.random() - 0.5) * 4.5; }
    const pGeo = new T.BufferGeometry(); pGeo.setAttribute('position', new T.BufferAttribute(pp, 3)); const pM = new T.PointsMaterial({ color: '#38bdf8', size: 0.075, transparent: true, opacity: 0.85 }); G3.add(new T.Points(pGeo, pM));
    // luzes do totem
    const luz = new T.PointLight('#38bdf8', 25, 12); luz.position.set(0, 3, 1.3); G3.add(luz); const topo = new T.SpotLight('#38bdf8', 45, 30, Math.PI / 5, 0.6, 1); topo.position.set(0, 7.8, 3); topo.target = energia; G3.add(topo);
    let fill = 0.11, alvoFill = 0.11; const corAlvo = new T.Color('#38bdf8'), _c2 = new T.Color(); let ativo = false;
    const nivelParaFill = nv => { if (nv < 0) return 0.06; const a = clamp(Math.floor(nv), 0, 8), b = Math.min(8, a + 1), f = nv - a; return lerp(NIV[a], NIV[b], f); };
    return { anel, circulo, pos: G3.position,
      setNivel(nv, final) { alvoFill = nivelParaFill(nv); const a = clamp(Math.floor(Math.max(0, nv)), 0, 8), b = Math.min(8, a + 1); corAlvo.set(CLASSES[a][2]).lerp(_c2.set(CLASSES[b][2]), Math.max(0, nv) - a); if (final) corAlvo.set(CLASSES[clamp(Math.round(nv), 0, 8)][2]); ativo = true; },
      update(dt, t, medindo) { fill += (alvoFill - fill) * Math.min(1, dt * 9); const h = TH * Math.max(0.05, fill); energia.scale.y = fil.scale.y = Math.max(0.05, fill); marc.position.y = TB + h; luz.position.y = TB + h;
        raios.forEach(r => { const ps = r.geometry.attributes.position; for (let i = 0; i <= 12; i++) { const j = i === 0 || i === 12 ? 0 : 0.26; ps.setXYZ(i, (Math.random() - 0.5) * j, TB + i / 12 * h, 0.16 + (Math.random() - 0.5) * 0.08); } ps.needsUpdate = true; });
        const k = Math.min(1, dt * 6); [enM.color, enM.emissive, brilhoM.emissive, placaM.emissive, circulo.material.color, pM.color, luz.color].forEach(c => c.lerp(corAlvo, k));
        circulo.rotation.z = t * 0.18; cristal.rotation.y = t * 1.6; cristal.position.y = CY + 1.05 + Math.sin(t * 2.4) * 0.08; anel.rotation.x = Math.sin(t * 1.2) * 0.4; anel.rotation.y = -t * 1.1;
        cacos.forEach((o, i) => { const a = i * Math.PI / 2 + t * 0.9; o.position.set(Math.cos(a) * 1.95, 1.15 + Math.sin(t * 2.5 + i) * 0.15, Math.sin(a) * 1.95); o.rotation.y = -a * 2; });
        const pa = pGeo.attributes.position; for (let i = 0; i < NP; i++) { let y = pa.getY(i) + (medindo ? 2.6 : 1) * dt; if (y > 7.5) y = 0.1; pa.setY(i, y); } pa.needsUpdate = true; } }; }
  // ================= ASSOCIAÇÃO DOS CAÇADORES =================
  const ASSOC = { i: -1 }; { let bd = 1e9; lotes.forEach((L, i) => { const d = Math.hypot(L.x - (p0.x + 25), L.z - (p0.z + 25)); if (d < bd) { bd = d; ASSOC.i = i; } }); COL[ASSOC.i].assoc = true; }
  function portaAssoc() { const b = COL[ASSOC.i], cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; // porta no lado que dá pra rua mais perto do centro
    const L = lotes[ASSOC.i], qx = Math.floor((L.x + MEIO) / BL), qz = Math.floor((L.z + MEIO) / BL), bx0 = qx * BL + RUA + CAL - MEIO, bz0 = qz * BL + RUA + CAL - MEIO, lb = BL - RUA - 2 * CAL, bx1 = bx0 + lb, bz1 = bz0 + lb;
    const op = [[b.x0 - bx0, bx0 - 1.2, cz, -Math.PI / 2], [bx1 - b.x1, bx1 + 1.2, cz, Math.PI / 2], [b.z0 - bz0, cx, bz0 - 1.2, Math.PI], [bz1 - b.z1, cx, bz1 + 1.2, 0]].filter(o => o[0] < 3.5).map(o => o.slice(1));
    let best = op[0] || [b.x0 - 1.6, cz, -Math.PI / 2], bd = 1e9; op.forEach(o => { const d = Math.hypot(o[0] - p0.x, o[1] - p0.z); if (d < bd) { bd = d; best = o; } }); return best; }
  const assocG = grp(scene); { const anel = new T.Mesh(new T.RingGeometry(0.9, 1.25, 40), new T.MeshBasicMaterial({ color: '#58c8ff', transparent: true, opacity: 0.85, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); anel.rotation.x = -Math.PI / 2; anel.position.y = 0.08; assocG.add(anel);
    const luz = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 3.2, 24, 1, true), new T.MeshBasicMaterial({ color: '#58c8ff', transparent: true, opacity: 0.16, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); luz.position.y = 1.6; assocG.add(luz);
    const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const g = c.getContext('2d'); g.fillStyle = 'rgba(6,14,30,.85)'; g.fillRect(0, 0, 1024, 200); g.strokeStyle = '#58c8ff'; g.lineWidth = 8; g.strokeRect(6, 6, 1012, 188);
    g.fillStyle = '#58c8ff'; g.font = '900 70px system-ui'; g.textAlign = 'center'; g.fillText('ASSOCIAÇÃO DOS', 512, 88); g.fillStyle = '#e8f4ff'; g.fillText('CAÇADORES', 512, 168);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const pl = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false })); pl.scale.set(8, 1.56, 1); pl.position.y = 5.2; assocG.add(pl); assocG.userData.anel = anel; }
  // sala de dentro (longe da cidade; o design definitivo vem depois)
  const SALA = { g: grp(scene, 3000, 0, 3000), W: 15, D: 13 }; { const g = SALA.g, W = SALA.W, D = SALA.D;
    const piso = new T.Mesh(new T.PlaneGeometry(W * 2, D * 2), new T.MeshStandardMaterial({ color: '#3a4658', roughness: 0.4, metalness: 0.1 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; g.add(piso);
    const parede = new T.MeshLambertMaterial({ color: '#3a4a64', emissive: '#0c1626' }); [[0, -D, W * 2, 0], [0, D, W * 2, Math.PI], [-W, 0, D * 2, Math.PI / 2], [W, 0, D * 2, -Math.PI / 2]].forEach(([x, z, l, r]) => { const m = new T.Mesh(new T.PlaneGeometry(l, 8), parede); m.position.set(x, 4, z); m.rotation.y = r; g.add(m);
      const f = new T.Mesh(new T.PlaneGeometry(l, 0.12), glowM('#58c8ff')); f.position.set(x, 2.2, z); f.rotation.y = r; f.position.addScaledVector(new T.Vector3(Math.sin(r), 0, Math.cos(r)), 0.02); g.add(f); });
    const teto = new T.Mesh(new T.PlaneGeometry(W * 2, D * 2), new T.MeshLambertMaterial({ color: '#141a24' })); teto.rotation.x = Math.PI / 2; teto.position.y = 8; g.add(teto);
    for (let i = -2; i <= 2; i++) { const l = new T.Mesh(new T.PlaneGeometry(1.2, 6), glowM('#cfe8ff')); l.rotation.x = Math.PI / 2; l.position.set(i * 5.5, 7.95, 0); g.add(l); }
    // balcão da recepção e o emblema
    SALA.loja = new T.Vector3(-9, 0, -7.6); P(g, 'caixa', '#3a4458', -9, 0.38, -6, 6, 0.76, 1.4); P(g, 'caixa', '#58c8ff', -9, 0.78, -6, 6.05, 0.04, 1.45, 0, 0, 0, true);
    const em = new T.Mesh(new T.RingGeometry(1.6, 2, 6), glowM('#58c8ff')); em.position.set(0, 7.2, -D + 0.05); em.scale.setScalar(0.4); g.add(em); const em2 = new T.Mesh(new T.CircleGeometry(1.5, 6), new T.MeshBasicMaterial({ color: '#0c2a44' })); em2.position.set(0, 7.2, -D + 0.04); em2.scale.setScalar(0.4); g.add(em2);
    // TOTEM DE MEDIÇÃO DE PODER (3D)
    SALA.totem = criaTotem(g, 0, -5); SALA.anel = SALA.totem.anel; SALA.hol = SALA.totem.circulo;
    // porta de saída
    const pt = new T.Mesh(new T.PlaneGeometry(2.4, 3.4), new T.MeshBasicMaterial({ color: '#58c8ff', transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false })); pt.position.set(0, 1.7, D - 0.05); pt.rotation.y = Math.PI; g.add(pt);
    const l2 = new T.PointLight('#cfe8ff', 60, 40, 1); l2.position.set(0, 6, 0); g.add(l2); }
  function limitaSala(p, m) { const c = SALA.g.position, k = m || 0.6; if (!m) { const tz = c.z - 5, dx = p.x - c.x, dz = p.z - tz, d = Math.hypot(dx, dz); if (d < 2.6 && d > 0.001) { p.x = c.x + dx / d * 2.6; p.z = tz + dz / d * 2.6; } } p.x = clamp(p.x, c.x - SALA.W + k, c.x + SALA.W - k); p.z = clamp(p.z, c.z - SALA.D + k, c.z + SALA.D - k); }
  function perto(x, z, r) { const q = jog.g.position; return Math.hypot(q.x - x, q.z - z) < r; }
  function entraAssoc() { fade(() => { jog.emSala = true; jog.posCidade = jog.g.position.clone(); const c = SALA.g.position; jog.g.position.set(c.x, 0, c.z + 3); jog.ry = Math.PI; camYaw = 0; camDist = 7; camPitch = 0.3;
      scene.fog.color.set('#0a1220'); scene.fog.near = 30; scene.fog.far = 80; pintaCeu('#0a1220', '#0a1220'); hemi.intensity = 1.3; sol.intensity = 0.7; U_NOITE.value = 0; $('mm').style.display = $('btnPortais').style.display = 'none';
      AMIGOS().forEach((m, i) => { m.g.position.set(c.x - 2 + i, 0, c.z + SALA.D - 4); });
      sistema('Bem-vindo à <b>Associação dos Caçadores</b>.' + (S.giros > 0 ? ` Você tem <b>${S.giros}</b> tentativa(s) de medição de poder.` : ''), false, '🏛 ASSOCIAÇÃO'); }); }
  function saiAssoc() { fade(() => { jog.emSala = false; const [x, z] = portaAssoc(); jog.g.position.set(x, 0, z); scene.fog.near = 90; scene.fog.far = 330; $('mm').style.display = $('btnPortais').style.display = ''; AMIGOS().forEach((m, i) => { m.g.position.set(x - 1.5 - i, 0, z - 1.5); }); }); }
  // botão de contexto (Associação / roleta / sair)
  const bA = document.createElement('button'); bA.className = 'bt sis'; bA.id = 'bAssoc'; bA.style.cssText = 'left:50%;bottom:160px;transform:translateX(-50%);width:auto;height:auto;border-radius:8px;padding:10px 22px;font-size:15px;display:none'; document.body.appendChild(bA);
  let acaoA = null; tap(bA, () => acaoA && acaoA());
  function assocFrame(dt) { const [x, z, r] = portaAssoc(); assocG.position.set(x, 0, z); assocG.visible = !jog.emDG; assocG.userData.anel.rotation.z += dt;
    SALA.anel.rotation.z += dt * 0.8; SALA.hol.rotation.z -= dt * 0.5; let txt = null; acaoA = null;
    if (jog.emSala) { const c = SALA.g.position; if (perto(c.x, c.z - 2.2, 2.6)) { txt = '🔮 Medição de poder (' + S.giros + ' tentativa' + (S.giros === 1 ? '' : 's') + ')'; acaoA = abreRoleta; } else if (perto(c.x, c.z + SALA.D - 1, 2.6)) { txt = '🚪 Sair da Associação'; acaoA = saiAssoc; } }
    else if (!jog.emDG && perto(x, z, 2.6)) { txt = '🏛 Entrar na Associação'; acaoA = entraAssoc; }
    bA.style.display = txt ? 'block' : 'none'; if (txt && bA.textContent !== txt) bA.textContent = txt; }
  // metas de nível: +1 giro em 10, 30, 50 e 70; Despertar Duplo no 100
  function verificaMetas() { S.metas = S.metas || []; [10, 30, 50, 70].forEach(n => { if (S.nv >= n && !S.metas.includes(n)) { S.metas.push(n); S.giros = (S.giros || 0) + 1; sistema(`Meta do <b>nível ${n}</b> alcançada! Você ganhou <b>+1 tentativa</b> de medição de poder.`, false, '🔮 RECOMPENSA'); } });
    if (S.nv >= 100 && !S.despertar) { S.despertar = true; sistema('<b>DESPERTAR DUPLO</b> liberado! Seu perfil agora tem permissão de Despertar Duplo.', false, '⚡ DESPERTAR DUPLO'); } salva(); }
  // ---- MEDIÇÃO DE PODER (medidor que sobe até a classe) ----
  const RL = document.createElement('div'); RL.className = 'sis orn'; RL.id = 'medicao';
  RL.innerHTML = '<h3>MEDIÇÃO DE PODER</h3><div class="medCorpo"><div class="medEsq"><canvas id="rlC" width="640" height="660"></canvas></div><div class="medDir"><div id="rlInfo" class="sub"></div><div id="rlRes" class="res"></div><div class="bts"><button id="rlGira" class="btMedir">MEDIR PODER</button><button id="rlFecha" class="btAco">FECHAR</button></div><div class="chances">Chances: F 30% · E 25% · D 18% · C 12% · B 8% · A 4,5% · S 1,7% · SS 0,5% · SSS 0,3%</div></div></div>';
  document.body.appendChild(RL); const rlC = $('rlC').getContext('2d'); let rlGirando = false, medNivel = -1, raios = [];
  const TUBO = new Image(); TUBO.src = 'ui/tubo.png'; TUBO.onload = () => { if (RL.style.display === 'block' && !rlGirando) desenhaMedidor(medNivel, !!S.rank); };
  const yN = i => 577 - i * 56.7;   // altura de cada classe no medidor (F embaixo, SSS em cima), alinhada com as marcas do tubo
  function desenhaMedidor(nv, final) { const g = rlC, cx = 320, th = 620, tw = 215 * th / 700, tx = cx - tw / 2, ty = 30, k = th / 700; g.clearRect(0, 0, 640, 660);
    // tubo (arte da sua imagem)
    if (TUBO.complete && TUBO.naturalWidth) g.drawImage(TUBO, tx, ty, tw, th);
    // canal de energia: o que está acima do nível fica escuro (vidro apagado)
    const c0 = tx + 70 * k, c1 = tx + 144 * k, it = ty + 46 * k, ib = ty + 650 * k; const yt = nv >= 0 ? Math.max(it, yN(nv)) : ib;
    g.save(); g.beginPath(); g.rect(c0, it, c1 - c0, yt - it); g.clip(); const vg = g.createLinearGradient(c0, 0, c1, 0); vg.addColorStop(0, '#04070e'); vg.addColorStop(0.5, '#0c1422'); vg.addColorStop(1, '#04070e'); g.fillStyle = vg; g.globalAlpha = 0.95; g.fillRect(c0, it, c1 - c0, yt - it); g.restore();
    if (nv >= 0) { // raios vivos por cima da energia
      g.save(); g.beginPath(); g.rect(c0, yt, c1 - c0, ib - yt); g.clip(); g.strokeStyle = 'rgba(235,245,255,.75)'; g.lineWidth = 2; g.shadowColor = '#cfe8ff'; g.shadowBlur = 12;
      for (let r = 0; r < 2; r++) { g.beginPath(); let x = cx + (Math.random() - 0.5) * 16, y = ib; g.moveTo(x, y); while (y > yt) { y -= 12 + Math.random() * 16; x = clamp(x + (Math.random() - 0.5) * 20, c0 + 4, c1 - 4); g.lineTo(x, Math.max(y, yt)); } g.stroke(); } g.restore();
      // guarda da espada (marcador)
      const cor = CLASSES[clamp(Math.round(nv), 0, 8)][2]; g.save(); g.shadowColor = final ? cor : '#e8f4ff'; g.shadowBlur = 26; const gw = 96; const gg = g.createLinearGradient(0, yt - 7, 0, yt + 7); gg.addColorStop(0, '#ffffff'); gg.addColorStop(1, '#8aa0c0'); g.fillStyle = gg; g.fillRect(cx - gw, yt - 6, gw * 2, 12);
      g.fillStyle = final ? cor : '#bfe4ff'; [[cx - gw - 6, -1], [cx + gw + 6, 1]].forEach(([x, sd]) => { g.beginPath(); g.moveTo(x - 14 * sd, yt); g.lineTo(x + 4 * sd, yt - 16); g.lineTo(x + 18 * sd, yt); g.lineTo(x + 4 * sd, yt + 16); g.closePath(); g.fill(); }); g.restore(); }
    // escala: classes à esquerda e poder à direita
    CLASSES.forEach((c, i) => { const y = yN(i), aceso = nv >= i - 0.02 && nv >= 0, atual = final && Math.round(nv) === i; g.textBaseline = 'middle';
      g.font = '900 ' + (atual ? 50 : 40) + 'px system-ui'; g.textAlign = 'right'; g.fillStyle = c[2]; g.globalAlpha = aceso ? 1 : 0.6; g.shadowColor = c[2]; g.shadowBlur = aceso ? 18 : 0; g.fillText(c[0], cx - tw / 2 - 18, y); g.shadowBlur = 0;
      g.font = (atual ? '800 22px' : '700 25px') + ' system-ui'; g.textAlign = 'left'; g.fillStyle = atual ? '#ffe9a8' : i >= 7 ? '#ffd23c' : i >= 5 ? '#c8a0ff' : '#9ad0ff'; g.fillText(atual ? 'NÍVEL DE PODER' : PODER[i], cx + tw / 2 + 16, y); g.globalAlpha = 1; }); }
  function infoRoleta() { $('rlInfo').innerHTML = `Tentativas: <b>${S.giros}</b> · Atual: <b style="color:${S.rank ? CL(S.rank)[2] : '#58c8ff'}">${S.rank || '—'}</b>` + (S.despertar ? ' · <b style="color:#ffd23c">⚡ Despertar Duplo</b>' : ''); $('rlGira').disabled = rlGirando || S.giros <= 0; }
  function abreRoleta() { RL.style.display = 'block'; $('rlRes').innerHTML = S.giros > 0 ? 'Toque em <b>MEDIR PODER</b>' : 'Sem tentativas. Ganhe mais nos níveis <b>10, 30, 50 e 70</b>.'; medNivel = S.rank ? CLASSES.indexOf(CL(S.rank)) : -1; desenhaMedidor(medNivel, !!S.rank); SALA.totem.setNivel(medNivel, !!S.rank); RL.classList.add('modo3d'); infoRoleta(); }
  function sorteiaClasse() { let t = Math.random() * 100; for (const c of CLASSES) { t -= c[1]; if (t <= 0) return c; } return CLASSES[0]; }
  function gira() { if (rlGirando || S.giros <= 0) return; rlGirando = true; S.giros--; salva(); infoRoleta(); $('rlRes').innerHTML = '<span style="opacity:.8">Medindo...</span>'; const c = sorteiaClasse(), alvo = CLASSES.indexOf(c);
    // a energia sobe até a classe sorteada (passa um pouco e volta)
    const t0 = performance.now(), dur = 3800; let ult = -1;
    const passo = () => { const u = Math.min(1, (performance.now() - t0) / dur); const e = u < 0.82 ? 1 - Math.pow(1 - u / 0.82, 2.6) : 1; const extra = u < 0.82 ? 0 : Math.sin((u - 0.82) / 0.18 * Math.PI) * 0.35 * (1 - u);
      const nv = (alvo + 0.0) * e + extra; desenhaMedidor(nv, u >= 1); SALA.totem.setNivel(nv, u >= 1); const k = Math.floor(nv + 0.02); if (k !== ult) { ult = k; bip(420 + k * 70); } if (u < 1) requestAnimationFrame(passo); else fimGiro(c); }; passo(); }
  function fimGiro(c) { rlGirando = false; emite('medicao', c[0]); const antes = S.rank, melhor = !antes || CLASSES.indexOf(c) > CLASSES.findIndex(x => x[0] === antes);
    if (melhor) { S.rank = c[0]; const st = status(); jog.hp = st.hp; jog.mp = st.mp; } salva();
    $('rlRes').innerHTML = `<span class="orn-l" style="color:${c[2]}">❮❮</span> Resultado: <b style="font-size:30px;color:${c[2]};text-shadow:0 0 14px ${c[2]}">${c[0]}</b> <span class="orn-l" style="color:${c[2]}">❯❯</span><br><small>${melhor ? 'Nova classificação de caçador!' : 'Você manteve a sua classificação ' + antes + ' (é melhor).'}</small>`;
    sistema(melhor ? `Você foi classificado como Caçador de <b>Classe ${c[0]}</b>!` : `A medição deu <b>${c[0]}</b>. Você continua <b>Classe ${antes}</b>.`, false, '🔮 MEDIÇÃO DE PODER'); if (c[0] === 'SSS' || c[0] === 'SS') { tremor = 0.5; bip(1200); } infoRoleta(); }
  tap($('rlGira'), gira); tap($('rlFecha'), () => { if (!rlGirando) RL.style.display = 'none'; });

  // ---------------- LAÇO ----------------
  const _f = new T.Vector3(); let t0 = performance.now(), salvaT = 0;
  function loop(agora) { requestAnimationFrame(loop); const dt = Math.min(0.05, (agora - t0) / 1000); t0 = agora; const st = status(), p = jog.g.position;
    // movimento
    let mx = joy.x, mz = joy.y; if (K.KeyW || K.ArrowUp) mz -= 1; if (K.KeyS || K.ArrowDown) mz += 1; if (K.KeyA || K.ArrowLeft) mx -= 1; if (K.KeyD || K.ArrowRight) mx += 1; const mag = Math.min(1, Math.hypot(mx, mz));
    jog.atkT += dt; jog.dashCd -= dt; jog.skillCd -= dt; jog.invT -= dt; jog.mp = Math.min(st.mp, jog.mp + dt * 2.5); if (!jog.morto) jog.hp = Math.min(st.hp, jog.hp + dt * (jog.emDG ? 0.5 : 2));
    if (!jog.morto) { if (jog.dashT > 0) { jog.dashT -= dt; p.x += Math.sin(jog.ry) * 30 * dt; p.z += Math.cos(jog.ry) * 30 * dt; }
      else if (mag > 0.08 && jog.atkT > 0.3) { const ang = Math.atan2(mx, mz) + camYaw; jog.ry += Math.atan2(Math.sin(ang - jog.ry), Math.cos(ang - jog.ry)) * Math.min(1, dt * 12); const v = (1 + (st.agi - 10) * 0.004) * (mag > 0.75 ? 7.5 : 3.2 * (mag / 0.75) + 1); p.x += Math.sin(ang) * v * mag * dt; p.z += Math.cos(ang) * v * mag * dt; jog.vel = v * mag; } else jog.vel = 0;
      if (jog.emDG) limitaDG(p); else if (jog.emSala) limitaSala(p); else colide(p, 0.45); if (segura) atacar(); }
    jog.g.rotation.y = jog.ry;
    if (ANI.mix) { if (!jog.morto && jog.atkT > 0.32) { if (jog.vel > 5) toca('Running_A'); else if (jog.vel > 0.3) toca('Walking_A'); else toca('Idle_A', 0.25); } ANI.mix.update(dt); animaHeroi(dt); }
    if (jog.lp) jog.lp.anima(dt, { vel: jog.vel, morto: jog.morto, atk: jog.atkT < 0.34 ? Math.sin(jog.atkT / 0.34 * Math.PI) : 0, combo: jog.combo, dash: jog.dashT > 0, arma: !!jog.armaG, hit: false });
    // mundo
    transitoFrame(dt); pedsFrame(dt); assocFrame(dt); if (jog.emSala) SALA.totem.update(dt, agora / 1000, rlGirando); portaisFrame(dt); dgFrame(dt); MON.slice().forEach(m => monstroFrame(m, dt)); fxFrame(dt); numFrame(dt); ceuFrame(dt);
    // câmera
    const alvoY = p.y + 1.4; _f.set(p.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist, alvoY + Math.sin(camPitch) * camDist, p.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist);
    if (jog.emSala) { const dx = _f.x - p.x, dz = _f.z - p.z; _f.x = p.x + dx * 0.6; _f.z = p.z + dz * 0.6; limitaSala(_f, 1); }
    if (!jog.emDG && !jog.emSala) { // câmera não entra nos prédios
      const ox = p.x, oy = alvoY, oz = p.z; let k = 1; for (let i = 1; i <= 16; i++) { const u = i / 16, x = lerp(ox, _f.x, u), y = lerp(oy, _f.y, u), z = lerp(oz, _f.z, u);
        if (COL.some(b => !b.morto && x > b.x0 - 0.4 && x < b.x1 + 0.4 && z > b.z0 - 0.4 && z < b.z1 + 0.4 && y < b.h + 0.5)) { k = Math.max(0.15, (i - 1) / 16); break; } }
      _f.set(lerp(ox, _f.x, k), lerp(oy, _f.y, k), lerp(oz, _f.z, k)); }
    if (window.__criando) { const dp = innerWidth > innerHeight ? 1.1 : 0; _f.set(p.x + Math.sin(jog.ry) * 4.8 + Math.cos(jog.ry) * dp, p.y + 1.2, p.z + Math.cos(jog.ry) * 4.8 - Math.sin(jog.ry) * dp); cam.position.lerp(_f, Math.min(1, dt * 6)); cam.lookAt(p.x + Math.cos(jog.ry) * dp, p.y + (innerWidth > innerHeight ? 0.95 : 0.3), p.z - Math.sin(jog.ry) * dp); hud(); renderer.render(scene, cam); return; }
    const focoTotem = jog.emSala && RL.style.display === 'block'; if (focoTotem) { const tp = SALA.g.position; const deitado = innerWidth > innerHeight; _f.set(tp.x + (deitado ? 2.6 : 0), deitado ? 4.2 : 4.6, tp.z - 5 + (deitado ? 10.5 : 12.5)); }
    cam.position.lerp(_f, Math.min(1, dt * (focoTotem ? 3 : 10))); if (tremor > 0) { cam.position.x += (Math.random() - 0.5) * tremor; cam.position.y += (Math.random() - 0.5) * tremor; tremor = Math.max(0, tremor - dt * 1.5); } if (focoTotem) { const deitado = innerWidth > innerHeight; cam.lookAt(SALA.g.position.x + (deitado ? 2.6 : 0), deitado ? 3.4 : 1.9, SALA.g.position.z - 5); } else cam.lookAt(p.x, alvoY, p.z);
    sol.position.set(p.x + 30, p.y + 60, p.z + 20); sol.target.position.set(p.x, p.y, p.z);
    hud(); salvaT -= dt; if (salvaT <= 0) { salvaT = 5; salva(); }
    renderer.render(scene, cam); }

  // ---------------- COMEÇO ----------------
  function portalTeste() { if (POR.some(p => p.d.teste)) return; const d = { id: 'teste', teste: true, rank: 'S', x: p0.x - 22, z: p0.z - 6, ry: Math.PI / 2, nasce: Date.now(), quebra: 1e15, estado: 'aberto' }; criaPortalVisual(d); }
  function comeca() {
    if (S.giros == null) S.giros = 1; verificaMetas(); const st = status(); jog.hp = st.hp; jog.mp = st.mp; portalTeste();
    if (!S.rank) { setTimeout(() => { sistema('Você ainda não tem classificação. A <b>Associação dos Caçadores</b> (🏛 no minimapa) faz a Medição de Poder.', false, '🏛 ASSOCIAÇÃO'); }, 9000); }
    S.portais.forEach(d => criaPortalVisual(d));
    if (S.novo) { S.novo = false; // primeira vez: uns portais de cada classe pra você ver (um deles quase quebrando)
      novoPortal('D', 0, false); novoPortal('C', 5 * HORA, false); novoPortal('B', 12 * HORA, false); novoPortal('A', 20 * HORA, false); novoPortal('S', 2 * HORA, false); const q = novoPortal('D', DIA - 75e3, false);
      // o que vai quebrar fica pertinho de você, pra ver a quebra de dungeon
      q.d.x = p0.x + 22; q.d.z = p0.z - 6; q.g.position.set(q.d.x, 0, q.d.z); S.ultimoPortal = Date.now(); salva();
      setTimeout(() => sistema('Bem-vindo, <b>Caçador</b>. Portais estão se abrindo pela cidade. Feche-os antes que a dungeon <b>quebre</b>.', false, '[ SISTEMA ]'), 800);
      setTimeout(() => sistema('Um portal de <b>Classe D</b> perto de você vai quebrar em <b>1 minuto</b>!', true), 6000); }
    for (let i = 0; i < Math.min(6, S.sombras || 0); i++) { const s = criaMonstro(['goblin', 'lobo', 'orc'][i % 3], 'D', p0.x - 2 - i, p0.z - 2, { sombra: true }); s.hp = 999; s.vel = 5; }
    $('carregando').style.display = 'none'; requestAnimationFrame(loop); }
  window.__jogo = { recores() { if (jog.lp) jog.lp.cores(S.visual); }, MPOS, MASCARAS, ROSTOS, AJ, vesteAcessorios, trocaCorpo, get camYaw() { return camYaw; }, SALA, carregaCacador: null, ARMA_GLB, p0, emite, ARMAS, ESP, equipaArma, posArma, HX, MXR, GANCHOS, carrega, colide, danoJogador, numero, particulas, corte, onda, scene, cam, MEIO, BL, RUA, NB, CAL, get emSala() { return !!jog.emSala; }, EV, ganhaXp, sistema, salva, status, xpPara, CL, CLASSES, RANKS, fmt, bip, guia(x, z) { alvoGuia = { fixo: true, d: { x, z } }; }, guiaObj(d) { alvoGuia = { fixo: true, d }; }, S, POR, MON, jog, TRANS, PEDS, portaAssoc, entraAssoc, abreRoleta, gira, set ARM_X(v) { ARM_X = v; }, set LZ(v) { LZ = v; }, set ANTE_Z(v) { ANTE_Z = v; }, novoPortal, quebraPortal, entraDG, saiDG, set camYaw(v) { camYaw = v; }, set camPitch(v) { camPitch = v; }, set camDist(v) { camDist = v; }, set hora(v) { hora = v; }, get hora() { return hora; }, cam, renderer, scene, criaMonstro };
  carregaCacador().finally(comeca);
})();
