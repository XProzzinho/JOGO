// =====================================================================================
//  PERSONAGEM LOW POLY FEITO EM CÓDIGO (o mesmo do jogo antigo: facetado, ombreiras, punhos, cabelo em pontas)
//  window.criaHeroiLP(visual) -> { g, P, anima(dt, estado), cores(visual) }
// =====================================================================================
(function () {
  const T = THREE;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function lpGeo(g, jit, seed, molda) { const R = rng(seed || 5), p = g.attributes.position, mapa = new Map();
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (molda) [x, y, z] = molda(x, y, z); const k = x.toFixed(3) + ',' + y.toFixed(3) + ',' + z.toFixed(3); if (!mapa.has(k)) mapa.set(k, [(R() - 0.5) * jit, (R() - 0.5) * jit, (R() - 0.5) * jit]); const d = mapa.get(k); p.setXYZ(i, x + d[0], y + d[1], z + d[2]); }
    const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); n.computeBoundingSphere(); return n; }
  let LP = null;
  function geos() { if (LP) return LP; LP = {
    caixa: lpGeo(new T.BoxGeometry(1, 1, 1, 2, 2, 2), 0.09, 31), membro: lpGeo(new T.CylinderGeometry(0.5, 0.4, 1, 6, 2), 0.07, 32), tronco: lpGeo(new T.CylinderGeometry(0.5, 0.36, 1, 7, 2), 0.05, 33),
    ombro: lpGeo(new T.DodecahedronGeometry(0.5, 0), 0.08, 34, (x, y, z) => [x, y < -0.15 ? -0.15 : y, z]),
    cabeca: lpGeo(new T.BoxGeometry(1, 1, 1, 2, 3, 2), 0.05, 35, (x, y, z) => { const k = y < -0.1 ? 0.74 : y < 0.2 ? 0.96 : 0.9; return [x * k, y, z * (y < -0.1 && z > 0 ? 0.9 : 1)]; }),
    cabelo: lpGeo(new T.DodecahedronGeometry(0.5, 0), 0.06, 36), ponta: lpGeo(new T.ConeGeometry(0.5, 1, 4), 0.04, 37),
    bota: lpGeo(new T.BoxGeometry(1, 1, 1, 2, 1, 2), 0.06, 38, (x, y, z) => [x, y > 0 && z > 0.1 ? y - 0.35 : y, z]), anel: lpGeo(new T.CylinderGeometry(0.5, 0.5, 1, 7, 1), 0.04, 39) }; return LP; }
  const lm = c => new T.MeshLambertMaterial({ color: c, flatShading: true });
  const grp = (p, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); if (p) p.add(g); return g; };
  window.LP_CABELOS = [['espetado', 'Espetado'], ['curto', 'Curto'], ['longo', 'Longo'], ['rabo', 'Rabo'], ['trancas', 'Tranças'], ['moicano', 'Moicano'], ['careca', 'Careca']];
  window.criaHeroiLP = function (V) { V = V || {}; const L0 = geos(); const g = new T.Group(), P = {};
    const M = { pele: lm(V.pele || '#f2b48e'), roupa: lm(V.roupa || '#2c3e5e'), roupa2: lm(V.roupa2 || '#24324c'), calca: lm(V.calca || '#3a4a6c'), cab: lm(V.cabC || '#1c1a28'), olho: lm(V.olho || '#5a3a1e'),
      sapato: lm('#3a2a1a'), couro: lm('#5a3a22'), ouro: lm('#e0b040'), branco: lm('#f4f1ea'), escuro: lm('#1d1820'), boca: lm('#9a5a48'), nariz: lm('#e0a080') };
    const L = (p, geo, mt, x, y, z, w, h, d, rx, ry, rz) => { const m = new T.Mesh(geo, mt); m.position.set(x, y, z); m.scale.set(w, h, d); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
    const hips = grp(g, 0, 0.81, 0); P.hips = hips; L(hips, L0.caixa, M.calca, 0, -0.03, 0, 0.42, 0.22, 0.28);
    ['L', 'R'].forEach((s, i) => { const sx = i ? 1 : -1; const th = grp(hips, 0.115 * sx, 0, 0), kn = grp(th, 0, -0.43, 0); P['th' + s] = th; P['kn' + s] = kn;
      L(th, L0.membro, M.calca, 0, -0.21, 0, 0.21, 0.44, 0.21); L(kn, L0.caixa, M.calca, 0, 0, 0.035, 0.12, 0.1, 0.06); L(kn, L0.membro, M.calca, 0, -0.15, 0, 0.17, 0.3, 0.17); L(kn, L0.anel, M.sapato, 0, -0.29, 0, 0.19, 0.09, 0.2); L(kn, L0.bota, M.sapato, 0, -0.37, 0.04, 0.18, 0.12, 0.28); });
    const sp = grp(hips, 0, 0.02, 0); P.spine = sp;
    L(sp, L0.tronco, M.roupa, 0, 0.33, 0, 0.6, 0.6, 0.36); L(sp, L0.caixa, M.roupa2, 0, 0.42, 0.11, 0.4, 0.28, 0.14); L(sp, L0.anel, M.roupa2, 0, 0.6, 0, 0.24, 0.06, 0.2); L(sp, L0.anel, M.couro, 0, 0.07, 0, 0.46, 0.09, 0.32); L(sp, L0.caixa, M.ouro, 0, 0.07, 0.16, 0.08, 0.07, 0.03);
    ['L', 'R'].forEach((s, i) => { const sx = i ? 1 : -1, dentro = -sx; const sh = grp(sp, 0.33 * sx, 0.53, 0), el = grp(sh, 0, -0.3, 0); P['sh' + s] = sh; P['el' + s] = el;
      L(sh, L0.ombro, M.roupa2, 0.03 * sx, 0.03, 0, 0.3, 0.2, 0.3, 0, 0, -0.25 * sx); L(sh, L0.membro, M.roupa, 0, -0.15, 0, 0.165, 0.3, 0.165);
      L(el, L0.membro, M.pele, 0, -0.12, 0, 0.14, 0.24, 0.14); L(el, L0.anel, M.roupa2, 0, -0.16, 0, 0.165, 0.13, 0.165);
      const mao = grp(el, 0, -0.255, 0); mao.scale.setScalar(1.2); L(mao, L0.caixa, M.pele, 0, -0.045, 0, 0.075, 0.095, 0.1);
      [0.036, 0.012, -0.012, -0.035].forEach(z => L(mao, L0.caixa, M.pele, dentro * 0.024, -0.1, z, 0.075, 0.04, 0.024, 0, 0, dentro * 0.55));
      L(mao, L0.caixa, M.pele, dentro * 0.03, -0.05, 0.056, 0.03, 0.065, 0.032, -0.45, 0, dentro * 0.9);
      // encaixe da arma (mesmo nome dos personagens KayKit, pra arma e adagas funcionarem igual)
      const slot = grp(mao, dentro * 0.01, -0.1, 0); slot.name = i ? 'handslotr' : 'handslotl'; slot.rotation.x = Math.PI / 2; });
    const pesc = grp(sp, 0, 0.6, 0); L(pesc, L0.anel, M.pele, 0, 0.04, 0, 0.1, 0.1, 0.1); const H = grp(pesc, 0, 0.08, 0); H.scale.setScalar(1.25); H.name = 'head'; P.head = H;
    L(H, L0.cabeca, M.pele, 0, 0.12, 0.005, 0.25, 0.29, 0.26);
    [-1, 1].forEach(sd => { L(H, L0.caixa, M.branco, sd * 0.055, 0.15, 0.128, 0.05, 0.026, 0.01); L(H, L0.caixa, M.olho, sd * 0.05, 0.15, 0.133, 0.024, 0.026, 0.01); L(H, L0.caixa, M.escuro, sd * 0.048, 0.15, 0.137, 0.01, 0.012, 0.006);
      L(H, L0.caixa, M.cab, sd * 0.055, 0.185, 0.128, 0.07, 0.016, 0.02, 0, 0, sd * -0.2); L(H, L0.caixa, M.pele, sd * 0.128, 0.13, -0.005, 0.03, 0.06, 0.045); });
    L(H, L0.ponta, M.nariz, 0, 0.11, 0.135, 0.04, 0.06, 0.03, 0.35, Math.PI / 4, 0); L(H, L0.caixa, M.boca, 0, 0.05, 0.128, 0.07, 0.014, 0.01);
    const base = () => L(H, L0.cabelo, M.cab, 0, 0.235, -0.025, 0.34, 0.2, 0.35);
    const pontas = (n, alt) => { const r = []; for (let k = 0; k < n; k++) { const a = -0.9 + k * (1.8 / (n - 1)); r.push(L(H, L0.ponta, M.cab, Math.sin(a) * 0.1, 0.29, 0.07 + Math.cos(a) * 0.05, 0.11, alt, 0.1, 1.0, 0, -Math.sin(a) * 0.7)); } return r; };
    P.cab = { espetado: [base(), ...pontas(5, 0.15), L(H, L0.ponta, M.cab, 0, 0.33, -0.04, 0.16, 0.17, 0.15, -0.6, 0, 0), L(H, L0.ponta, M.cab, 0, 0.27, -0.15, 0.15, 0.15, 0.13, -1.9, 0, 0)],
      curto: [base(), ...pontas(4, 0.07)], longo: [base(), ...pontas(4, 0.07), L(H, L0.caixa, M.cab, 0, 0.07, -0.13, 0.29, 0.32, 0.07), L(H, L0.caixa, M.cab, -0.13, 0.08, -0.03, 0.05, 0.24, 0.17), L(H, L0.caixa, M.cab, 0.13, 0.08, -0.03, 0.05, 0.24, 0.17)],
      rabo: [base(), ...pontas(4, 0.07), L(H, L0.ponta, M.cab, 0, 0.1, -0.2, 0.08, 0.26, 0.08, 2.7, 0, 0)],
      trancas: [base(), ...pontas(4, 0.07), L(H, L0.membro, M.cab, -0.15, 0.05, -0.03, 0.06, 0.22, 0.06), L(H, L0.membro, M.cab, 0.15, 0.05, -0.03, 0.06, 0.22, 0.06)],
      moicano: [0, 1, 2, 3].map(k => L(H, L0.ponta, M.cab, 0, 0.29, 0.09 - k * 0.07, 0.05, 0.13, 0.08, -0.3, 0, 0)), careca: [] };
    function cores(v) { v = v || {}; M.pele.color.set(v.pele || '#f2b48e'); M.nariz.color.set(new T.Color(v.pele || '#f2b48e').multiplyScalar(0.9)); M.roupa.color.set(v.roupa || '#2c3e5e'); M.roupa2.color.set(v.roupa2 || new T.Color(v.roupa || '#2c3e5e').multiplyScalar(0.78));
      M.calca.color.set(v.calca || '#3a4a6c'); M.cab.color.set(v.cabC || '#1c1a28'); const est = g.userData.vestido ? '-' : (v.cabelo || 'espetado'); Object.keys(P.cab).forEach(k => P.cab[k].forEach(m => { m.visible = k === est; })); }
    cores(V);
    let fase = 0, mortoT = 0;
    function anima(dt, E) { const v = E.vel || 0, run = v > 5, andar = v > 0.3; fase += dt * (andar ? (run ? 11 : 5.8) * Math.min(1.2, v / (run ? 7.5 : 3.5)) : 2); const t = fase;
      ['thL', 'thR', 'knL', 'knR', 'shL', 'shR', 'elL', 'elR'].forEach(k => P[k].rotation.set(0, 0, 0)); sp.rotation.set(0, 0, 0); H.rotation.set(0, 0, 0); P.shL.rotation.z = -0.08; P.shR.rotation.z = 0.08; let hy = 0.81;
      if (E.morto) { mortoT += dt; g.rotation.x = -Math.min(Math.PI / 2, mortoT * 3); g.position.y = Math.min(0.2, mortoT * 0.5); return; } else if (mortoT) { mortoT = 0; g.rotation.x = 0; g.position.y = 0; }
      if (andar) { const A = run ? 0.95 : 0.48; [['L', 0], ['R', Math.PI]].forEach(([s, off]) => { const p = t + off, th = -Math.sin(p) * A, kn = (run ? 0.35 : 0.08) + Math.pow(Math.max(0, Math.cos(p)), 1.3) * (run ? 1.7 : 0.85);
          P['th' + s].rotation.x = th; P['kn' + s].rotation.x = kn; P['sh' + s].rotation.x = Math.sin(p) * (run ? 1.0 : 0.42); P['el' + s].rotation.x = -(run ? 1.55 : 0.22 + Math.max(0, -Math.sin(p)) * 0.4); });
        hy = 0.81 + (run ? 0.05 : 0.02) * Math.cos(2 * t) - (run ? 0.04 : 0.01); sp.rotation.y = Math.sin(t) * (run ? 0.18 : 0.09); sp.rotation.x = run ? 0.28 : 0.03; H.rotation.x = run ? -0.2 : 0; }
      else { const br = Math.sin(t) * 0.012; hy = 0.81 + br * 0.3; sp.rotation.x = br; P.elL.rotation.x = -0.12; P.elR.rotation.x = -0.12; H.rotation.y = Math.sin(t * 0.3) * 0.08; }
      if (E.arma) { P.shR.rotation.x = Math.min(P.shR.rotation.x, -0.35); P.elR.rotation.x = -0.9; }
      if (E.atk > 0) { const a = E.atk, c = E.combo || 1; if (c === 2) { P.shR.rotation.set(-1.3, 0, 0.9 - a * 1.9); P.elR.rotation.x = -0.3; sp.rotation.y = -a * 0.6; } else { P.shR.rotation.x = -2.6 + a * 2.9; P.elR.rotation.x = -0.4; sp.rotation.y = a * 0.4; sp.rotation.x += a * 0.15; } }
      if (E.dash) { sp.rotation.x = 0.6; P.thL.rotation.x = P.thR.rotation.x = -0.8; P.knL.rotation.x = P.knR.rotation.x = 1.2; hy -= 0.12; }
      if (E.hit) sp.rotation.x -= 0.3; hips.position.y = hy; }
    g.userData.lp = { anima, cores, P }; g.userData.cabK = 0.32; return g; };
})();
// =====================================================================================
//  APARÊNCIA LOW POLY (pack "Low Poly Characters Bundle") EM CIMA DO ESQUELETO DO PERSONAGEM DE CÓDIGO
//  O modelo (parado em pose A, sem ossos) é cortado em pedaços (cabeça, tronco, quadril, coxas, canelas, braços, antebraços)
//  e cada pedaço vai preso na junta do personagem de código. Os braços são "abaixados" antes. As animações continuam as mesmas.
// =====================================================================================
window.vesteLowPoly = function (g, cena) {
  const T = THREE, P = g.userData.lp.P; cena.updateMatrixWorld(true);
  // junta todas as malhas do modelo num espaço só
  const tris = []; let mat = null;
  cena.traverse(m => { if (!m.isMesh) return; mat = mat || m.material; const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, ps = geo.attributes.position, uv = geo.attributes.uv, nc = geo.attributes.color, v = new T.Vector3();
    for (let i = 0; i < ps.count; i += 3) { const t = []; for (let k = 0; k < 3; k++) { v.set(ps.getX(i + k), ps.getY(i + k), ps.getZ(i + k)).applyMatrix4(m.matrixWorld); t.push({ p: v.clone(), uv: uv ? [uv.getX(i + k), uv.getY(i + k)] : null, c: nc ? [nc.getX(i + k), nc.getY(i + k), nc.getZ(i + k)] : null }); } tris.push(t); } });
  if (!tris.length) return;
  const b = new T.Box3(); tris.forEach(t => t.forEach(q => b.expandByPoint(q.p))); const H = b.max.y - b.min.y, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
  // proporções do corpo (fração da altura) e escala pra o quadril ficar na altura do esqueleto (0,81)
  const F = { quad: 0.52, joelho: 0.285, ombro: 0.815, pesc: 0.865, braco: 0.175, ombroX: 0.105, pernaX: 0.055 }; const s = 0.81 / (F.quad * H);
  tris.forEach(t => t.forEach(q => { q.p.set((q.p.x - cx) * s, (q.p.y - b.min.y) * s, (q.p.z - cz) * s); }));
  const h = H * s, Y = k => F[k] * h, shX = F.ombroX * h;
  // acha a mão de cada lado (ponto mais longe do ombro) e abaixa o braço girando em volta do ombro
  const ehBraco = p => p.y < Y('pesc') && p.y > Y('quad') * 0.6 && Math.abs(p.x) > (p.y > Y('ombro') - 0.08 * h ? 0.085 : 0.115) * h;
  const lado = {}; [-1, 1].forEach(sd => { let far = null, fd = 0; tris.forEach(t => t.forEach(q => { if (Math.sign(q.p.x) !== sd || !ehBraco(q.p)) return; const d = Math.abs(q.p.x); if (d > fd) { fd = d; far = q.p; } })); if (far) fd = Math.hypot(far.x - sd * shX, far.y - Y('ombro'));
    const ang = far ? Math.atan2(far.x - sd * shX, -(far.y - Y('ombro'))) : 0; lado[sd] = { ang, comp: fd || 0.5 * h * 0.4, far: far ? far.clone() : null }; });
  // é braço se estiver perto da linha ombro→mão
  const noBraco = p => { const sd = p.x < 0 ? -1 : 1, L = lado[sd]; if (!L.far) return false; const ax = sd * shX, ay = Y('ombro'), bx = L.far.x - ax, by = L.far.y - ay, l2 = bx * bx + by * by; const t = ((p.x - ax) * bx + (p.y - ay) * by) / l2;
    if (t < -0.15 || t > 1.1) return false; const tt = Math.max(0, Math.min(1, t)), dx = p.x - (ax + bx * tt), dy = p.y - (ay + by * tt), dist = Math.hypot(dx, dy); if (t < 0.15) return dist < 0.075 * h && Math.abs(p.x) > 0.08 * h; return dist < 0.062 * h; };
  // classifica cada triângulo pelo centro
  const grupos = { head: [], spine: [], hips: [], thL: [], thR: [], knL: [], knR: [], shL: [], shR: [], elL: [], elR: [] };
  const sideKey = x => (x < 0 ? 'L' : 'R'); // no esqueleto: 'L' fica em x negativo, 'R' em x positivo
  tris.forEach(t => { const c = new T.Vector3(); t.forEach(q => c.add(q.p)); c.multiplyScalar(1 / 3); let k;
    if (c.y > Y('pesc')) k = 'head';
    else if (noBraco(c)) { const sd = c.x < 0 ? -1 : 1, L = lado[sd]; const d = Math.hypot(c.x - sd * shX, c.y - Y('ombro'));
      // abaixa o braço (gira em volta do ombro no plano xy)
      t.forEach(q => { const dx = q.p.x - sd * shX, dy = q.p.y - Y('ombro'), a = -L.ang, ca = Math.cos(a), sa = Math.sin(a); q.p.x = sd * shX + dx * ca - dy * sa; q.p.y = Y('ombro') + dx * sa + dy * ca; });
      k = (d < Y('braco') ? 'sh' : 'el') + sideKey(c.x); }
    else if (c.y < Y('quad') - 0.02 * h) k = (c.y > Y('joelho') ? 'th' : 'kn') + sideKey(c.x);
    else if (c.y > Y('quad') + 0.04 * h) k = 'spine'; else k = 'hips';
    grupos[k].push(t); });
  // posiciona as juntas do esqueleto pra baterem com o corpo do modelo
  ['L', 'R'].forEach(sd => { const sx = sd === 'L' ? -1 : 1; P['th' + sd].position.set(sx * F.pernaX * h, 0, 0); P['kn' + sd].position.set(0, Y('joelho') - Y('quad'), 0);
    P['sh' + sd].position.set(sx * shX, Y('ombro') - 0.83, 0); P['el' + sd].position.set(0, -Y('braco'), 0);
    const mao = P['el' + sd].children.find(c => c.isGroup && c.getObjectByName && c.getObjectByName(sd === 'L' ? 'handslotl' : 'handslotr')); if (mao) mao.position.set(0, -(lado[sx].comp - Y('braco')) * 0.85, 0); });
  P.head.parent.position.set(0, Y('pesc') - 0.83, 0); P.head.position.set(0, 0, 0);
  // some com o corpo de código (deixa só as juntas) e prende os pedaços
  g.userData.vestido = true; g.traverse(m => { if (m.isMesh) m.visible = false; }); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1);
  ['L', 'R'].forEach(sd => { P['th' + sd].rotation.set(0, 0, 0); P['kn' + sd].rotation.set(0, 0, 0); P['sh' + sd].rotation.set(0, 0, 0); P['el' + sd].rotation.set(0, 0, 0); }); P.spine.rotation.set(0, 0, 0); P.head.rotation.set(0, 0, 0); P.hips.position.y = 0.81;
  g.updateMatrixWorld(true); const inv = new T.Matrix4(), v = new T.Vector3();
  Object.entries(grupos).forEach(([k, lst]) => { if (!lst.length) return; const j = P[k]; inv.copy(j.matrixWorld).invert();
    const pos = new Float32Array(lst.length * 9), uv = lst[0][0].uv ? new Float32Array(lst.length * 6) : null, col = lst[0][0].c ? new Float32Array(lst.length * 9) : null;
    lst.forEach((t, i) => t.forEach((q, n) => { v.copy(q.p).applyMatrix4(inv); pos.set([v.x, v.y, v.z], (i * 3 + n) * 3); if (uv) uv.set(q.uv, (i * 3 + n) * 2); if (col) col.set(q.c, (i * 3 + n) * 3); }));
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); if (uv) geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); if (col) geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.userData.lpVeste = true; j.add(m); });
  g.scale.setScalar(1.8 / h); g.userData.cabK = 0.3 * h / 1.8 * 1.0; return g; };
