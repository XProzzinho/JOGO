// ===================== ARMADURAS para os personagens Low Poly =====================
// Cada peça é medida em cima do pedaço do corpo (junta) e acompanha a animação.
(function () {
  const T = THREE;
  const ARMADURAS = {
    prata: { nome: 'Cavaleiro de Prata', ic: '🛡️', desc: 'Placas de aço polido com detalhes dourados. +40 de Defesa.', def: 40, metal: '#c9d2de', metal2: '#8e9aae', trim: '#e0b040', base: '#2e3a52', brilho: null, capa: '#1e3a8a', espinhos: false },
    sombra: { nome: 'Sombra Rúnica', ic: '🔮', desc: 'Aço negro com runas roxas que brilham. +55 de Defesa, +20 de Mana.', def: 55, metal: '#24222e', metal2: '#3a3548', trim: '#b46aff', base: '#141220', brilho: '#a05aff', capa: '#2a0f4a', espinhos: false },
    dragao: { nome: 'Dragão Carmesim', ic: '🐉', desc: 'Escamas vermelhas forjadas em ouro, com espinhos de dragão. +70 de Defesa.', def: 70, metal: '#a3191f', metal2: '#5e0e14', trim: '#ffc63a', base: '#2a0a0c', brilho: '#ff6a1a', capa: '#7a0a12', espinhos: true } };
  const MATS = {};
  function mats(id) { if (MATS[id]) return MATS[id]; const A = ARMADURAS[id], f = { flatShading: true };
    return (MATS[id] = { m: new T.MeshStandardMaterial({ color: A.metal, metalness: 0.55, roughness: 0.32, ...f }), m2: new T.MeshStandardMaterial({ color: A.metal2, metalness: 0.5, roughness: 0.4, ...f }),
      t: new T.MeshStandardMaterial({ color: A.trim, metalness: 0.7, roughness: 0.25, emissive: A.brilho ? A.trim : '#000', emissiveIntensity: A.brilho ? 1.1 : 0, ...f }),
      b: new T.MeshStandardMaterial({ color: A.base, metalness: 0.2, roughness: 0.7, ...f }),
      c: new T.MeshStandardMaterial({ color: A.capa, metalness: 0.05, roughness: 0.85, side: T.DoubleSide, ...f }) }); }
  const CIL = new T.CylinderGeometry(1, 1, 1, 9, 1), CILA = new T.CylinderGeometry(1, 1, 1, 9, 1, true), ESF = new T.SphereGeometry(1, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2), ESFC = new T.SphereGeometry(1, 9, 7), CUB = new T.BoxGeometry(1, 1, 1), CON = new T.ConeGeometry(1, 1, 6), TOR = new T.TorusGeometry(1, 0.12, 5, 12);
  const meio = new T.CylinderGeometry(1, 1, 1, 9, 1, true, -Math.PI / 2, Math.PI); // meia casca (frente)
  function caixa(j) { const b = new T.Box3(); j.children.forEach(m => { if (m.isMesh && m.userData.lpVeste) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox); } }); return b.isEmpty() ? null : b; }
  // medidas do corpo numa faixa de altura (pra a peça encostar no corpo)
  function fatia(j, y0, y1) { const b = new T.Box3(), v = new T.Vector3(); j.children.forEach(m => { if (!m.isMesh || !m.userData.lpVeste) return; const ps = m.geometry.attributes.position; for (let i = 0; i < ps.count; i++) { const y = ps.getY(i); if (y >= y0 && y <= y1) b.expandByPoint(v.set(ps.getX(i), y, ps.getZ(i))); } }); if (b.isEmpty()) return null; const c = b.getCenter(new T.Vector3()); return { c, w: (b.max.x - b.min.x) / 2, d: (b.max.z - b.min.z) / 2, b }; }
  function pc(p, geo, mat, x, y, z, sx, sy, sz, rx, ry, rz) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = true; m.userData.armadura = true; p.add(m); return m; }

  function tira(g) { const lst = []; g.traverse(o => { if (o.userData.armadura && !(o.parent && o.parent.userData.armadura)) lst.push(o); }); lst.forEach(o => o.parent.remove(o)); }

  window.ARMADURAS = ARMADURAS;
  window.vesteArmadura = function (g, id) {
    tira(g); const A = ARMADURAS[id]; if (!A || !g.userData.lp) return; const P = g.userData.lp.P, M = mats(id);
    // ---- peito ----
    const bs = caixa(P.spine); if (bs) { const c = bs.getCenter(new T.Vector3()), w = (bs.max.x - bs.min.x) / 2, d = (bs.max.z - bs.min.z) / 2, H = bs.max.y - bs.min.y;
      const y0 = bs.min.y + H * 0.38, y1 = bs.max.y - H * 0.06, cy = (y0 + y1) / 2;
      const fp = fatia(P.spine, y0, y1) || { c, w, d }; c.x = 0; fp.c.x = 0; c.z = fp.c.z; const peito = pc(P.spine, new T.CylinderGeometry(1.06, 0.88, 1, 9, 1), M.m, fp.c.x, cy, fp.c.z, fp.w * 1.08, y1 - y0, fp.d * 1.15);
      pc(P.spine, CUB, M.t, c.x, cy + (y1 - y0) * 0.05, c.z + fp.d * 1.12, w * 0.18, (y1 - y0) * 0.7, 0.02); // faixa do meio
      pc(P.spine, CUB, M.t, c.x, cy + (y1 - y0) * 0.18, c.z + fp.d * 1.12, w * 0.9, (y1 - y0) * 0.08, 0.02); // faixa do peito
      if (A.brilho) pc(P.spine, ESFC, M.t, c.x, cy + (y1 - y0) * 0.18, c.z + fp.d * 1.16, w * 0.16, w * 0.16, 0.03);
      for (let i = 0; i < 3; i++) { const yy = y0 - (i + 0.5) * H * 0.1, f = fatia(P.spine, yy - H * 0.05, yy + H * 0.05); if (f) pc(P.spine, CIL, i % 2 ? M.m2 : M.m, f.c.x, yy, f.c.z, f.w * 1.1, H * 0.085, f.d * 1.15); }
      pc(P.spine, TOR, M.t, c.x, y1, c.z, w * 0.55, d * 0.75, w * 0.5, Math.PI / 2); // gola
      // capa nas costas
      const capa = new T.Group(); capa.position.set(c.x, y1 - H * 0.03, c.z - fp.d * 1.2); P.spine.add(capa); capa.userData.armadura = true;
      const lar = w * 1.9, alt = H * 1.9; const cg = new T.PlaneGeometry(lar, alt, 3, 4); cg.translate(0, -alt / 2, 0); const ps = cg.attributes.position; for (let i = 0; i < ps.count; i++) { const yy = -ps.getY(i) / alt; ps.setX(i, ps.getX(i) * (1 + yy * 0.45)); ps.setZ(i, -Math.abs(ps.getX(i)) * 0.25 * (1 - yy) - yy * yy * 0.08); } cg.computeVertexNormals();
      const cm = new T.Mesh(cg, M.c); cm.castShadow = true; capa.add(cm); capa.rotation.x = 0.12; g.userData.capa = capa;
      pc(P.spine, ESFC, M.t, c.x - w * 0.8, y1 - H * 0.04, c.z - d * 1.05, w * 0.12, w * 0.12, w * 0.08); pc(P.spine, ESFC, M.t, c.x + w * 0.8, y1 - H * 0.04, c.z - d * 1.05, w * 0.12, w * 0.12, w * 0.08); }
    // ---- cintura e saiote ----
    const bh = caixa(P.hips); if (bh) { const H = bh.max.y - bh.min.y, yt = bh.max.y - H * 0.15, f = fatia(P.hips, bh.min.y, bh.max.y), c = f.c.setX(0), w = f.w, d = f.d;
      pc(P.hips, CIL, M.b, c.x, yt, c.z, w * 1.12, H * 0.28, d * 1.25); pc(P.hips, CUB, M.t, c.x, yt, c.z + d * 1.26, w * 0.32, H * 0.3, 0.03);
      [[0, 1], [-0.62, 0.78], [0.62, 0.78], [-1, 0], [1, 0]].forEach(([sx, sz], i) => { const pl = pc(P.hips, CUB, i % 2 ? M.m2 : M.m, c.x + sx * w * 0.95, yt - H * 0.55, c.z + sz * d * 1.2, (sz ? w * 0.55 : 0.03), H * 0.85, (sz ? 0.03 : d * 0.9), sz * 0.18, Math.atan2(sx, sz), 0); pl.rotation.order = 'YXZ'; pl.rotation.set(0.18, Math.atan2(sx, sz), 0); }); }
    // ---- braços ----
    ['L', 'R'].forEach(sd => { const sx = sd === 'L' ? -1 : 1;
      const ba = caixa(P['sh' + sd]); if (ba) { const c = ba.getCenter(new T.Vector3()), r = ((ba.max.x - ba.min.x) + (ba.max.z - ba.min.z)) / 4, L = ba.max.y - ba.min.y, ox = c.x + sx * r * 0.25;
        [0, 1, 2].forEach(k => pc(P['sh' + sd], ESF, k % 2 ? M.m2 : M.m, ox, ba.max.y - r * 0.35 - k * r * 0.42, c.z, r * (1.45 - k * 0.1), r * (1.0 - k * 0.12), r * (1.4 - k * 0.1), 0, 0, -sx * (0.3 + k * 0.1)));
        pc(P['sh' + sd], TOR, M.t, ox, ba.max.y - r * 0.38, c.z, r * 1.42, r * 1.36, r * 0.5, Math.PI / 2, 0, -sx * 0.3);
        if (A.espinhos) [0, 1, 2].forEach(k => pc(P['sh' + sd], CON, M.t, ox + sx * r * (0.4 + k * 0.1), ba.max.y + r * (0.5 - k * 0.15), c.z + (k - 1) * r * 0.6, r * 0.22, r * 0.9, r * 0.22, 0, 0, -sx * (0.5 + k * 0.1)));
        pc(P['sh' + sd], CIL, M.b, c.x, ba.min.y + L * 0.3, c.z, r * 1.08, L * 0.45, r * 1.08); }
      const bb = caixa(P['el' + sd]); if (bb) { const c = bb.getCenter(new T.Vector3()), r = Math.min(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2, L = bb.max.y - bb.min.y;
        pc(P['el' + sd], ESFC, M.m2, c.x, -L * 0.02, c.z, r * 1.1, r * 1.1, r * 1.1);
        const fa = fatia(P['el' + sd], bb.max.y - L * 0.7, bb.max.y - L * 0.25) || { c, w: r, d: r }; pc(P['el' + sd], new T.CylinderGeometry(0.85, 1.05, 1, 9, 1), M.m, fa.c.x, bb.max.y - L * 0.48, fa.c.z, fa.w * 1.25, L * 0.4, fa.d * 1.25);
        pc(P['el' + sd], CIL, M.t, fa.c.x, bb.max.y - L * 0.27, fa.c.z, fa.w * 1.32, L * 0.05, fa.d * 1.32);
        if (A.brilho) pc(P['el' + sd], CUB, M.t, c.x + sx * r * 1.2, bb.max.y - L * 0.48, c.z, 0.012, L * 0.3, r * 0.3); }
      // ---- pernas ----
      const bt = caixa(P['th' + sd]); if (bt) { const L = bt.max.y - bt.min.y, f = fatia(P['th' + sd], bt.min.y + L * 0.25, bt.max.y - L * 0.2); if (f) pc(P['th' + sd], meio, M.m, f.c.x, (bt.min.y + bt.max.y) / 2 - L * 0.02, f.c.z, f.w * 1.15, L * 0.58, f.d * 1.15); }
      const bk = caixa(P['kn' + sd]); if (bk) { const L = bk.max.y - bk.min.y, fj = fatia(P['kn' + sd], -L * 0.1, L * 0.05), fc = fatia(P['kn' + sd], -L * 0.7, -L * 0.15), fb = fatia(P['kn' + sd], bk.min.y, bk.min.y + L * 0.14);
        if (fj) { const r = Math.min(fj.w, fj.d); pc(P['kn' + sd], ESFC, M.t, fj.c.x, -L * 0.03, fj.b.max.z - r * 0.1, r * 0.75, r * 0.75, r * 0.45); if (A.espinhos) pc(P['kn' + sd], CON, M.t, fj.c.x, -L * 0.03, fj.b.max.z + r * 0.4, r * 0.22, r * 0.8, r * 0.22, Math.PI / 2); }
        if (fc) pc(P['kn' + sd], new T.CylinderGeometry(1.08, 0.9, 1, 9, 1), M.m, fc.c.x, -L * 0.43, fc.c.z, fc.w * 1.18, L * 0.56, fc.d * 1.18);
        if (fb) pc(P['kn' + sd], CIL, M.m2, fb.c.x, bk.min.y + L * 0.06, fb.c.z, fb.w * 1.15, L * 0.13, fb.d * 1.12); }
    });
    g.userData.armadura = id; window.__armG = g; };
  window.tiraArmadura = function (g) { tira(g); g.userData.armadura = null; };
  // a capa balança com o movimento
  window.animaArmadura = function (g, dt, vel) { const c = g && g.userData.capa; if (!c || !c.parent) return; const alvo = 0.12 + Math.min(1, (vel || 0) / 7) * 0.7 + Math.sin(performance.now() / 300) * 0.04; c.rotation.x += (alvo - c.rotation.x) * Math.min(1, dt * 6); };
})();
