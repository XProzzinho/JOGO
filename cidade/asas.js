// ===================== ASAS, AURÉOLA E AROS (trazidos do jogo antigo) =====================
(function () {
  const J = window.__jogo; if (!J) return; const T3 = THREE, T = THREE, S = J.S;
  function grp(p, x = 0, y = 0, z = 0) { const g = new T3.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; }
  const GRAD = (() => { const d = new Uint8Array([150, 150, 150, 255, 210, 210, 210, 255, 255, 255, 255, 255]); const t = new T3.DataTexture(d, 3, 1); t.minFilter = t.magFilter = T3.NearestFilter; t.needsUpdate = true; return t; })();
  const TM = {}; function tm(c) { return TM[c] || (TM[c] = new T3.MeshToonMaterial({ color: c, gradientMap: GRAD })); }
  const SPH = new T3.SphereGeometry(1, 20, 14), CYL = new T3.CylinderGeometry(1, 1, 1, 14), CONE = new T3.ConeGeometry(1, 1, 12), BOX = new T3.BoxGeometry(1, 1, 1);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T3.CanvasTexture(c); })();
  function glowSpr(p, x, y, z, s, c, a) { const m = new T3.Sprite(new T3.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: a == null ? 1 : a, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false })); m.position.set(x, y, z); m.scale.set(s, s, 1); p.add(m); return m; }
  const ENV = (() => { try { const R = J.renderer || null; if (!R) return null; const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#dfefff'); g.addColorStop(0.5, '#8aa0c0'); g.addColorStop(1, '#2a2a30'); x.fillStyle = g; x.fillRect(0, 0, 64, 32); const t = new T3.CanvasTexture(c); t.mapping = T3.EquirectangularReflectionMapping; return new T3.PMREMGenerator(R).fromEquirectangular(t).texture; } catch (e) { return null; } })();
  const COSM = { morcego: { nome: 'Asas de Morcego', icone: '🦇', desc: 'Batem quando você corre e pula. Dá pra voar.' },
    asa_neon: { nome: 'Asa Cyberpunk Neon', icone: '🪽', loja: 1, preco: 800, desc: '+25% de velocidade. Rastro de energia rosa.', b: { vel: 1.25 }, cor: '#e04aff', cor2: '#ff4ab0', placa: '#d8b8f4', metal: '#2a2a36', estilo: 'penas' },
    asa_shadow: { nome: 'Asa Cyberpunk Shadow', icone: '🪽', loja: 1, preco: 1000, desc: '+20% de dano. Partículas vermelhas.', b: { dano: 1.2 }, cor: '#ff2a2a', cor2: '#ff6a3a', placa: '#c81a22', metal: '#141418', estilo: 'laminas' },
    asa_celeste: { nome: 'Asa Sci-Fi Celestial', icone: '🪽', loja: 1, preco: 1200, desc: '+30% de regeneração de mana. Partículas azuis.', b: { mana: 1.3 }, cor: '#4ad8ff', cor2: '#bff4ff', placa: '#f0f4fa', metal: '#9aa4b8', estilo: 'penas' },
    asa_titan: { nome: 'Asa Sci-Fi Titan', icone: '🪽', loja: 1, preco: 1500, desc: '+35% de defesa. Explosão de energia ao decolar.', b: { def: 1.35 }, cor: '#ffa83a', cor2: '#ffe08a', placa: '#e0b040', metal: '#5a3a1a', estilo: 'placas', jato: 1 },
    asa_quantum: { nome: 'Asa Sci-Fi Quantum', icone: '🪽', loja: 1, preco: 1800, desc: '+40% de velocidade de voo. Asas holográficas.', b: { voo: 1.4 }, cor: '#7affe8', cor2: '#c8c8ff', placa: '#7affe8', metal: '#1a1a22', estilo: 'holo' },
    asa_thunder: { nome: 'Asa Cyberpunk Thunder', icone: '🪽', loja: 1, preco: 2200, desc: '+50% de velocidade de voo. Habilidade: Impulso Elétrico.', b: { voo: 1.5 }, cor: '#2ad8ff', cor2: '#8af0ff', placa: '#16181e', metal: '#0c0c10', estilo: 'morcego', jato: 1 },
    asa_galaxy: { nome: 'Asa Sci-Fi Galaxy', icone: '🪽', loja: 1, preco: 2500, desc: '+50% de regeneração de mana. Habilidade: Teleporte Galáctico.', b: { mana: 1.5 }, cor: '#a05aff', cor2: '#4a9aff', placa: '#8a5aff', metal: '#2a1a4a', estilo: 'borboleta' } };
  
  const ASAS = grp(null, 0, 0.44, -0.13); const ASAM = grp(ASAS); let ASA = {}; const ASAT = { morcego: { g: ASAM, A: ASA } };
  { const MEMB = new T3.MeshToonMaterial({ color: '#3a1f4a', gradientMap: GRAD, side: T3.DoubleSide }); const OSSO = tm('#1a0e24'); const GARRA = tm('#e8e0d0');
    const s = new T3.Shape(); s.moveTo(0, 0.04); s.lineTo(0.34, 0.3); s.lineTo(0.8, 0.36); s.quadraticCurveTo(0.62, 0.2, 0.88, 0.02); s.quadraticCurveTo(0.62, -0.04, 0.74, -0.3); s.quadraticCurveTo(0.5, -0.18, 0.44, -0.44); s.quadraticCurveTo(0.26, -0.22, 0.03, -0.26); s.lineTo(0, 0.04);
    const memGeo = new T3.ShapeGeometry(s, 10); const up = new T3.Vector3(0, 1, 0);
    const osso = (p, a, b, r) => { const A = new T3.Vector3(...a), B = new T3.Vector3(...b), d = B.clone().sub(A); const m = new T3.Mesh(CYL, OSSO); m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.set(r, d.length(), r); m.quaternion.setFromUnitVectors(up, d.normalize()); m.castShadow = true; p.add(m); };
    [['R', 1], ['L', -1]].forEach(([n, sx]) => { const w = grp(ASAM, 0.05 * sx, 0, 0); const g = grp(w); g.scale.x = sx; const mem = new T3.Mesh(memGeo, MEMB); mem.castShadow = true; g.add(mem);
      osso(g, [0, 0.04, 0.004], [0.34, 0.3, 0.004], 0.018); [[0.8, 0.36], [0.88, 0.02], [0.74, -0.3], [0.44, -0.44]].forEach(([x, y]) => osso(g, [0.34, 0.3, 0.004], [x, y, 0.004], 0.009));
      const c = new T3.Mesh(CONE, GARRA); c.position.set(0.36, 0.35, 0.004); c.scale.set(0.018, 0.07, 0.018); c.rotation.z = -0.5; g.add(c); ASA[n] = w; }); }
  // ---- asas tecnológicas (modelos feitos no código) ----
  { const NEON = {}; const neon = c => NEON[c] || (NEON[c] = new T3.MeshBasicMaterial({ color: c, toneMapped: false }));
    const lam = (L, W, ponta) => { const sh = new T3.Shape(); sh.moveTo(-W * 0.5, 0); sh.lineTo(W * 0.5, 0); sh.lineTo(W * 0.32, -L * 0.82); sh.lineTo(ponta ? W * 0.05 : 0, -L); sh.lineTo(-W * 0.22, -L * 0.78); sh.lineTo(-W * 0.5, 0); return new T3.ShapeGeometry(sh, 2); };
    const up = new T3.Vector3(0, 1, 0);
    const barra = (p, a, b, r, mat) => { const A = new T3.Vector3(...a), B = new T3.Vector3(...b), d = B.clone().sub(A); const m = new T3.Mesh(CYL, mat); m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.set(r, d.length(), r); m.quaternion.setFromUnitVectors(up, d.normalize()); m.castShadow = true; p.add(m); return m; };
    Object.keys(COSM).forEach(k => { const F = COSM[k]; if (!F.estilo) return; const G = grp(ASAS); G.scale.setScalar(0.78); G.visible = false; const A = {}; const holo = F.estilo === 'holo' || F.estilo === 'borboleta';
      const MP = holo ? new T3.MeshBasicMaterial({ color: F.placa, transparent: true, opacity: 0.5, side: T3.DoubleSide, toneMapped: false, depthWrite: false, blending: T3.AdditiveBlending }) : new T3.MeshStandardMaterial({ color: F.placa, roughness: 0.3, metalness: k === 'asa_celeste' ? 0.35 : 0.75, envMap: ENV, envMapIntensity: 1.1, side: T3.DoubleSide });
      const MM = new T3.MeshStandardMaterial({ color: F.metal, roughness: 0.35, metalness: 0.9, envMap: ENV, envMapIntensity: 1 });
      [['R', 1], ['L', -1]].forEach(([n, sx]) => { const w = grp(G, 0.06 * sx, 0, 0); const g = grp(w); g.scale.x = sx;
        // braço mecânico articulado
        const J = F.estilo === 'borboleta' ? [[0, 0.02], [0.3, 0.2], [0.62, 0.36], [0.95, 0.5]] : F.estilo === 'morcego' ? [[0, 0.04], [0.3, 0.42], [0.6, 0.68], [0.98, 0.62]] : [[0, 0.04], [0.24, 0.36], [0.5, 0.72], [0.82, 1.0]];
        for (let i = 0; i < J.length - 1; i++) { barra(g, [J[i][0], J[i][1], 0.01], [J[i + 1][0], J[i + 1][1], 0.01], 0.026 - i * 0.004, MM); barra(g, [J[i][0], J[i][1] + 0.012, 0.028], [J[i + 1][0], J[i + 1][1] + 0.012, 0.028], 0.006, neon(F.cor)); }
        J.forEach(([x, y], i) => { if (!i) return; const j = new T3.Mesh(SPH, neon(i % 2 ? F.cor : F.cor2)); j.position.set(x, y, 0.012); j.scale.setScalar(0.024); g.add(j); });
        // lâminas / penas
        const N = F.estilo === 'placas' ? 6 : F.estilo === 'borboleta' ? 5 : 8;
        for (let i = 0; i < N; i++) { const u = i / (N - 1); const seg = Math.min(J.length - 2, Math.floor(u * (J.length - 1) * 0.999)), f = u * (J.length - 1) - seg; const x = J[seg][0] + (J[seg + 1][0] - J[seg][0]) * f, y = J[seg][1] + (J[seg + 1][1] - J[seg][1]) * f;
          let L = 0.5 + u * 0.55, W = F.estilo === 'placas' ? 0.22 : F.estilo === 'laminas' ? 0.12 : 0.16, rz = 0.06 + u * 0.62;
          if (F.estilo === 'morcego') { L = 0.4 + Math.sin(u * Math.PI) * 0.45; W = 0.07; rz = 0.1 + u * 0.95; }
          if (F.estilo === 'borboleta') { L = 0.8 - Math.abs(u - 0.4) * 0.5; W = 0.32; rz = -0.2 + u * 1.9; }
          const b = new T3.Mesh(lam(L, W, F.estilo !== 'placas'), MP); b.position.set(x, y, 0.004 - i * 0.002); b.rotation.z = rz; b.castShadow = !holo; g.add(b);
          const e = new T3.Mesh(BOX, neon(i % 2 ? F.cor2 : F.cor)); e.position.set(x + Math.sin(rz) * L * 0.42, y - Math.cos(rz) * L * 0.42, 0.012); e.rotation.z = rz; e.scale.set(0.013, L * 0.72, 0.008); g.add(e); }
        if (F.estilo !== 'borboleta') [[J.length - 2, 2.45, 0.32], [J.length - 1, 2.15, 0.42]].forEach(([ji, rz, L]) => { const b = new T3.Mesh(lam(L, 0.09, true), MP); b.position.set(J[ji][0], J[ji][1], 0.006); b.rotation.z = rz; g.add(b); const e = new T3.Mesh(BOX, neon(F.cor)); e.position.set(J[ji][0] + Math.sin(rz) * L * 0.42, J[ji][1] - Math.cos(rz) * L * 0.42, 0.012); e.rotation.z = rz; e.scale.set(0.012, L * 0.7, 0.008); g.add(e); });
        if (F.estilo === 'borboleta') { for (let i = 0; i < 4; i++) { const b = new T3.Mesh(lam(0.5, 0.26, true), MP); b.position.set(0.14, -0.02, 0.006); b.rotation.z = 0.5 + i * 0.35; g.add(b); } }
        // pontas: brilho e propulsores
        const T = J[J.length - 1]; glowSpr(g, T[0], T[1], 0.03, 0.22, F.cor, 0.9);
        if (F.jato) { [[T[0], T[1]], [J[1][0], J[1][1]]].forEach(([x, y]) => { const c = new T3.Mesh(CYL, MM); c.position.set(x, y - 0.05, -0.02); c.scale.set(0.035, 0.09, 0.035); g.add(c); glowSpr(g, x, y - 0.12, -0.02, 0.16, F.cor, 0.95); }); }
        A[n] = w; });
      const core = new T3.Mesh(SPH, neon(F.cor)); core.position.set(0, 0.02, 0.02); core.scale.setScalar(0.045); G.add(core); glowSpr(G, 0, 0.02, 0.04, 0.3, F.cor, 0.8);
      ASAT[k] = { g: G, A }; }); }
  // ---- Asas do Abismo Etéreo ----
  const ASAS_ABISMO_MOD = (function (THREE) {
const ArcaneWingSystem = (function () {
  let sharedCache = null;

  /**
   * Gera textura de rugosidade/normal procedural para o metal forjado escuro
   */
  function createForgedMetalTextures() {
    const size = 256;
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const ctx = bumpCanvas.getContext('2d');

    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    // Ranhuras de forja e micro-marteladas
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const v = 105 + Math.floor(Math.random() * 50);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }

    ctx.strokeStyle = 'rgba(40, 40, 40, 0.35)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 90; i++) {
      ctx.beginPath();
      const y = Math.random() * size;
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + (Math.random() - 0.5) * 18);
      ctx.stroke();
    }

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    return bumpMap;
  }

  /**
   * Gera textura de partícula suave (brasa brilhante e fumaça etérea)
   */
  function createParticleTexture(isSmoke = false) {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
    if (isSmoke) {
      grad.addColorStop(0, 'rgba(126, 34, 206, 0.48)');
      grad.addColorStop(0.45, 'rgba(59, 7, 100, 0.25)');
      grad.addColorStop(1, 'rgba(15, 5, 28, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 250, 255, 1)');
      grad.addColorStop(0.22, 'rgba(232, 121, 249, 0.95)');
      grad.addColorStop(0.55, 'rgba(147, 51, 234, 0.45)');
      grad.addColorStop(1, 'rgba(59, 7, 100, 0)');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }

  /**
   * Shader GLSL customizado para as membranas rasgadas com veios arcanos animados,
   * furos orgânicos e bordas de fogo violeta.
   */
  function createArcaneMembraneShaderMaterial() {
    const vertexShader = `
      varying vec2 vUv;
      varying vec3 vLocalPos;
      varying vec3 vNormal;
      uniform float uTime;
      uniform float uFlapSpeed;

      void main() {
        vUv = uv;
        vLocalPos = position;
        vNormal = normal;

        // Ondulação aerodinâmica sutil na membrana durante o movimento
        vec3 pos = position;
        float distFromRoot = clamp(length(pos.xy) * 0.35, 0.0, 1.0);
        float ripple = sin(pos.x * 3.5 - uTime * (3.0 + uFlapSpeed * 2.5) + pos.y * 2.0) * 0.045 * distFromRoot;
        pos.z += ripple;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      varying vec2 vUv;
      varying vec3 vLocalPos;
      uniform float uTime;
      uniform float uEnergy;

      // Hash & Ruído 2D suave
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      // Fractional Brownian Motion (FBM) para chamas e filamentos
      float fbm(vec2 p) {
        float value = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          value += amp * noise(p);
          p *= 2.05;
          amp *= 0.5;
        }
        return value;
      }

      // Filamentos estilo relâmpago/veios arcanos (Ridged FBM)
      float ridgedFbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          float n = 1.0 - abs(noise(p) * 2.0 - 1.0);
          v += a * n * n;
          p *= 2.15;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;

        // Distorção de chama ascendente
        float flowTime = uTime * 1.15;
        vec2 warp = vec2(
          fbm(uv * 4.5 + vec2(0.0, -flowTime * 0.4)),
          fbm(uv * 4.5 + vec2(4.2, -flowTime * 0.6))
        );

        // Rede densa de veios de energia e relâmpagos
        float veinsPrimary = ridgedFbm(uv * 5.2 + warp * 1.35 + vec2(0.0, -flowTime * 0.25));
        float veinsFine = ridgedFbm(uv * 11.5 - warp * 1.8 + vec2(flowTime * 0.15, -flowTime * 0.4));

        float boltMask = smoothstep(0.68, 0.96, veinsPrimary) + smoothstep(0.76, 0.98, veinsFine) * 0.65;

        // Gradiente estrutural da raiz (escura) até as pontas inferiores (violeta/magenta)
        float edgeFactor = clamp(1.0 - uv.y * 0.85 + uv.x * 0.35, 0.0, 1.0);
        float rimFlame = fbm(uv * 9.0 + vec2(0.0, -flowTime * 1.3));

        // Furos orgânicos perfurados na membrana inferior (como na arte de referência)
        float hole1 = length((uv - vec2(0.42, 0.24)) * vec2(1.0, 1.25));
        float hole2 = length((uv - vec2(0.48, 0.20)) * vec2(1.1, 1.1));
        float hole3 = length((uv - vec2(0.64, 0.29)) * vec2(1.0, 1.2));
        float holeDist = min(min(hole1, hole2), hole3);
        float holeNoise = fbm(uv * 14.0) * 0.025;

        if (holeDist + holeNoise < 0.042) {
          discard;
        }

        // Borda brilhante ao redor dos furos
        float holeRim = smoothstep(0.085, 0.042, holeDist + holeNoise) * 1.35;

        // Paleta Dark Fantasy Arcana
        vec3 colObsidian = vec3(0.04, 0.015, 0.09);
        vec3 colDeepPurple = vec3(0.32, 0.06, 0.58);
        vec3 colNeonViolet = vec3(0.68, 0.18, 0.96);
        vec3 colHotMagenta = vec3(0.96, 0.65, 1.0);

        vec3 baseColor = mix(colObsidian, colDeepPurple, smoothstep(0.1, 0.85, edgeFactor + rimFlame * 0.25));
        baseColor = mix(baseColor, colNeonViolet, boltMask * 0.85);
        baseColor += colHotMagenta * pow(boltMask, 2.4) * 0.95;
        baseColor += colNeonViolet * holeRim;

        // Borda inferior flamejante e translúcida
        float bottomEdgeGlow = smoothstep(0.38, 0.02, uv.y) * smoothstep(0.25, 0.78, rimFlame);
        baseColor += mix(colNeonViolet, colHotMagenta, bottomEdgeGlow) * bottomEdgeGlow * 1.2;

        // Transparência nas bordas dissolvidas por fogo
        float alpha = mix(0.95, 0.62, smoothstep(0.35, 0.0, uv.y));
        alpha *= smoothstep(0.12, 0.42, rimFlame + uv.y * 0.85);
        alpha = clamp(alpha + boltMask * 0.35 + holeRim * 0.4, 0.0, 0.98);

        gl_FragColor = vec4(baseColor * uEnergy, alpha);
      }
    `;

    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uFlapSpeed: { value: 1.0 },
        uEnergy: { value: 1.0 }
      },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
  }

  /**
   * Inicializa e compartilha todos os materiais PBR e Shaders
   */
  function getMaterials() {
    if (sharedCache) return sharedCache;

    const metalBump = createForgedMetalTextures();
    const emberTex = createParticleTexture(false);
    const smokeTex = createParticleTexture(true);
    const membraneShaderMat = createArcaneMembraneShaderMaterial();

    // Metal escuro forjado de alta precisão (#1a1423)
    const darkForgedArmor = new THREE.MeshStandardMaterial({
      color: 0x1a1423,
      emissive: 0x16072b,
      emissiveIntensity: 0.3,
      bumpMap: metalBump,
      bumpScale: 0.015,
      metalness: 0.92,
      roughness: 0.25
    });

    // Bordas, garras e filigranas em bronze/prata envelhecida (#b89f82)
    const antiqueTrimMetal = new THREE.MeshStandardMaterial({
      color: 0xb89f82,
      emissive: 0x26190d,
      emissiveIntensity: 0.2,
      bumpMap: metalBump,
      bumpScale: 0.01,
      metalness: 0.94,
      roughness: 0.24
    });

    // Correntes metálicas escuras polidas
    const chainLinkMetal = new THREE.MeshStandardMaterial({
      color: 0x9b8ca6,
      metalness: 0.95,
      roughness: 0.22
    });

    // Cristal físico translúcido com iridescência e emissão interna
    const arcaneCrystalPhysical = new THREE.MeshStandardMaterial({
      color: 0xd946ef, emissive: 0x7e22ce, emissiveIntensity: 1.85, metalness: 0.08, roughness: 0.1, flatShading: true
    });

    // Sulcos rúnicos e núcleos incandescentes (disparam o Bloom)
    const runeEmissiveMat = new THREE.MeshBasicMaterial({
      color: 0xe879f9
    });

    const hotCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfdf4ff
    });

    sharedCache = {
      darkForgedArmor,
      antiqueTrimMetal,
      chainLinkMetal,
      arcaneCrystalPhysical,
      runeEmissiveMat,
      hotCoreMat,
      membraneShaderMat,
      emberTex,
      smokeTex
    };

    return sharedCache;
  }

  /**
   * Cria uma placa de armadura chanfrada extrudada (ExtrudeGeometry com bevel)
   */
  function createBeveledArmorPlate(width, height, depth, material) {
    const hw = width * 0.5;
    const hh = height * 0.5;

    const shape = new THREE.Shape();
    shape.moveTo(0, hh);
    shape.lineTo(hw, hh * 0.35);
    shape.lineTo(hw * 0.72, -hh);
    shape.lineTo(0, -hh * 0.75);
    shape.lineTo(-hw * 0.72, -hh);
    shape.lineTo(-hw, hh * 0.35);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: width * 0.08,
      bevelThickness: depth * 0.45
    });
    geo.center();

    return new THREE.Mesh(geo, material);
  }

  /**
   * Cria o engaste metálico multi-nível e o cristal losango facetado da ombreira
   */
  function createOrnateShoulderCrest() {
    const mats = getMaterials();
    const crestGroup = new THREE.Group();

    // Camada 1: Placa base de obsidiana chanfrada
    const basePlate = createBeveledArmorPlate(0.95, 1.18, 0.14, mats.darkForgedArmor);
    crestGroup.add(basePlate);

    // Camada 2: Moldura dourada/prateada envelhecida em losango com pontas salientes
    const frameBars = [
      { x: 0.21, y: 0.27, rz: 0.66 },
      { x: -0.21, y: 0.27, rz: -0.66 },
      { x: 0.21, y: -0.27, rz: -0.66 },
      { x: -0.21, y: -0.27, rz: 0.66 }
    ];
    frameBars.forEach((b) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.54, 0.18), mats.antiqueTrimMetal);
      bar.position.set(b.x, b.y, 0.07);
      bar.rotation.z = b.rz;
      crestGroup.add(bar);

      // Rebite metálico no centro de cada barra
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), mats.antiqueTrimMetal);
      rivet.position.set(b.x * 1.05, b.y * 1.05, 0.16);
      crestGroup.add(rivet);
    });

    // Garras superiores e inferiores segurando o cristal
    const clawGeo = new THREE.ConeGeometry(0.085, 0.34, 4);
    const topClaw = new THREE.Mesh(clawGeo, mats.antiqueTrimMetal);
    topClaw.position.set(0, 0.58, 0.11);
    topClaw.rotation.x = 0.25;
    topClaw.rotation.y = Math.PI / 4;
    crestGroup.add(topClaw);

    const botClaw = new THREE.Mesh(clawGeo, mats.antiqueTrimMetal);
    botClaw.position.set(0, -0.58, 0.11);
    botClaw.rotation.z = Math.PI;
    botClaw.rotation.x = -0.25;
    botClaw.rotation.y = Math.PI / 4;
    crestGroup.add(botClaw);

    // Chifres/esporas curvas saindo do topo da ombreira (como na imagem)
    const hornOuterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.16, 0.38, 0.04),
      new THREE.Vector3(-0.34, 0.72, 0.02),
      new THREE.Vector3(-0.18, 1.06, -0.05)
    ]);
    const hornOuter = new THREE.Mesh(
      new THREE.TubeGeometry(hornOuterCurve, 14, 0.06, 6, false),
      mats.darkForgedArmor
    );
    crestGroup.add(hornOuter);

    const hornInnerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.16, 0.38, 0.04),
      new THREE.Vector3(0.32, 0.74, 0.02),
      new THREE.Vector3(0.52, 0.98, -0.04)
    ]);
    const hornInner = new THREE.Mesh(
      new THREE.TubeGeometry(hornInnerCurve, 14, 0.055, 6, false),
      mats.antiqueTrimMetal
    );
    crestGroup.add(hornInner);

    // Cristal losango facetado translúcido
    const gemGeo = new THREE.OctahedronGeometry(0.32, 0);
    gemGeo.scale(0.76, 1.18, 0.48);
    const gemMesh = new THREE.Mesh(gemGeo, mats.arcaneCrystalPhysical.clone());
    gemMesh.position.z = 0.12;
    crestGroup.add(gemMesh);

    // Estrela de luz interna (núcleo incandescente)
    const coreGeo = new THREE.OctahedronGeometry(0.14, 0);
    coreGeo.scale(0.75, 1.18, 0.52);
    const coreMesh = new THREE.Mesh(coreGeo, mats.hotCoreMat);
    coreMesh.position.z = 0.15;
    crestGroup.add(coreMesh);

    crestGroup.userData.gemMesh = gemMesh;
    return crestGroup;
  }

  /**
   * Cria uma corrente catenária metálica elo por elo (alternados em 90 graus)
   */
  function createChainCatenary(p0, p1, p2, numLinks = 14) {
    const mats = getMaterials();
    const chain = new THREE.Group();
    const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
    const linkGeo = new THREE.TorusGeometry(0.038, 0.011, 7, 14);

    for (let i = 0; i <= numLinks; i++) {
      const t = i / numLinks;
      const pos = curve.getPoint(t);
      const tan = curve.getTangent(t);

      const link = new THREE.Mesh(linkGeo, mats.chainLinkMetal);
      link.position.copy(pos);
      link.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
      link.rotateY((i % 2) * (Math.PI / 2));
      chain.add(link);
    }

    return chain;
  }

  /**
   * Cria um pingente vertical articulado com corrente e ponta de estaca/cristal
   */
  function createChainPendant(chainLength = 0.72, links = 9) {
    const mats = getMaterials();
    const pivot = new THREE.Group();
    const linkGeo = new THREE.TorusGeometry(0.034, 0.01, 7, 14);
    const step = chainLength / links;

    for (let i = 0; i < links; i++) {
      const link = new THREE.Mesh(linkGeo, mats.chainLinkMetal);
      link.position.y = -i * step;
      link.rotation.y = (i % 2) * (Math.PI / 2);
      pivot.add(link);
    }

    // Pingente metálico pontiagudo com núcleo cristalino roxo
    const tipHolder = new THREE.Group();
    tipHolder.position.y = -chainLength - 0.15;

    const metalStake = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.15, 0).scale(0.6, 1.65, 0.42),
      mats.antiqueTrimMetal
    );
    tipHolder.add(metalStake);

    const gemCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.085, 0).scale(0.58, 1.5, 0.52),
      mats.runeEmissiveMat
    );
    tipHolder.add(gemCore);

    pivot.add(tipHolder);
    return pivot;
  }

  /**
   * Constrói UMA asa completa ultra-detalhada
   */
  function buildSingleWing(isLeft = false) {
    const mats = getMaterials();
    const wingRoot = new THREE.Group();
    wingRoot.name = isLeft ? 'ArcaneWingLeft' : 'ArcaneWingRight';

    const sideSign = isLeft ? -1 : 1;
    const wingBody = new THREE.Group();
    wingBody.scale.x = sideSign;
    wingRoot.add(wingBody);

    // 1. OMBREIRA COM CRISTAL CENTRAL E ENGASTE
    const crest = createOrnateShoulderCrest();
    crest.position.set(0.56, 0.74, 0.16);
    wingBody.add(crest);

    // 2. ARCO ÓSSEO/METÁLICO PRINCIPAL (ESPINHA EXTERNA EM FOICE)
    const primaryArchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.12, 0.34, 0.06),
      new THREE.Vector3(0.62, 0.82, 0.08),
      new THREE.Vector3(1.62, 0.96, 0.02),
      new THREE.Vector3(2.54, 0.34, -0.08),
      new THREE.Vector3(3.02, -0.72, -0.16),
      new THREE.Vector3(2.94, -1.88, -0.22),
      new THREE.Vector3(2.42, -2.76, -0.26)
    ]);

    // Núcleo estrutural contínuo com sulco rúnico brilhante
    const coreTube = new THREE.Mesh(
      new THREE.TubeGeometry(primaryArchCurve, 32, 0.055, 8, false),
      mats.darkForgedArmor
    );
    wingBody.add(coreTube);

    const runeVeinTube = new THREE.Mesh(
      new THREE.TubeGeometry(primaryArchCurve, 32, 0.022, 6, false),
      mats.runeEmissiveMat
    );
    runeVeinTube.position.z += 0.042;
    wingBody.add(runeVeinTube);

    // Placas de armadura sobrepostas, chanfradas e rebitadas ao longo do arco
    const numArmorPlates = 24;
    for (let i = 0; i < numArmorPlates; i++) {
      const t = i / (numArmorPlates - 1);
      const pt = primaryArchCurve.getPoint(t);
      const tan = primaryArchCurve.getTangent(t);

      const scaleFactor = (1.0 - t * 0.76) * 0.44 + 0.08;
      const plate = createBeveledArmorPlate(
        scaleFactor,
        scaleFactor * 1.25,
        scaleFactor * 0.32,
        i % 4 === 0 ? mats.antiqueTrimMetal : mats.darkForgedArmor
      );
      plate.position.copy(pt);
      plate.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
      wingBody.add(plate);

      // Rebite metálico na placa
      if (i < numArmorPlates - 3 && i % 2 === 0) {
        const rivet = new THREE.Mesh(
          new THREE.SphereGeometry(scaleFactor * 0.09, 6, 6),
          mats.antiqueTrimMetal
        );
        rivet.position.copy(pt);
        rivet.position.z += scaleFactor * 0.24;
        wingBody.add(rivet);
      }

      // Espinhos curvos salientes na borda externa da asa
      if (i > 2 && i < numArmorPlates - 2 && i % 3 === 0) {
        const claw = new THREE.Mesh(
          new THREE.ConeGeometry(scaleFactor * 0.24, scaleFactor * 1.35, 4),
          mats.antiqueTrimMetal
        );
        claw.position.copy(pt);
        claw.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
        claw.rotateZ(-0.62);
        claw.translateY(scaleFactor * 0.65);
        wingBody.add(claw);
      }
    }

    // 3. ARCO SECUNDÁRIO SUPERIOR E GARRAS INTERNAS DA BASE
    const secondaryUpperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.65, 0.88, 0.06),
      new THREE.Vector3(1.25, 1.15, 0.04),
      new THREE.Vector3(1.98, 0.88, -0.02)
    ]);
    const upperBlade = new THREE.Mesh(
      new THREE.TubeGeometry(secondaryUpperCurve, 16, 0.045, 5, false),
      mats.antiqueTrimMetal
    );
    wingBody.add(upperBlade);

    // 4. FALANGES ÓSSEAS RADIAIS QUE DIVIDEM A MEMBRANA
    const phalanxCurves = [
      // Falange Interna 1
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.45, 0.64, 0.05),
        new THREE.Vector3(0.28, 0.14, 0.02),
        new THREE.Vector3(0.36, -0.62, -0.03),
        new THREE.Vector3(0.64, -1.32, -0.07)
      ]),
      // Falange Central Longa
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.76, 0.74, 0.05),
        new THREE.Vector3(0.98, 0.04, 0.0),
        new THREE.Vector3(1.16, -0.98, -0.06),
        new THREE.Vector3(1.26, -2.06, -0.13)
      ]),
      // Falange Média-Externa
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.28, 0.86, 0.02),
        new THREE.Vector3(1.74, 0.04, -0.03),
        new THREE.Vector3(1.98, -0.92, -0.09),
        new THREE.Vector3(2.12, -1.84, -0.16)
      ])
    ];

    phalanxCurves.forEach((curve) => {
      const boneMesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.044, 6, false),
        mats.darkForgedArmor
      );
      wingBody.add(boneMesh);

      const glowRidge = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.017, 5, false),
        mats.runeEmissiveMat
      );
      glowRidge.position.z += 0.028;
      wingBody.add(glowRidge);

      // Garra pontiaguda na extremidade inferior de cada falange
      const endPt = curve.getPoint(1.0);
      const endTan = curve.getTangent(1.0);
      const tipSpike = new THREE.Mesh(
        new THREE.ConeGeometry(0.055, 0.24, 4),
        mats.antiqueTrimMetal
      );
      tipSpike.position.copy(endPt);
      tipSpike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), endTan);
      wingBody.add(tipSpike);
    });

    // 5. MEMBRANAS ETÉREAS RASGADAS COM SHADER GLSL (DUPLA CAMADA PARA VOLUME 3D)
    const membraneShape = new THREE.Shape();
    membraneShape.moveTo(0.2, 0.42);
    membraneShape.bezierCurveTo(0.78, 0.86, 1.72, 0.96, 2.48, 0.32);
    membraneShape.bezierCurveTo(2.94, -0.38, 3.02, -1.62, 2.42, -2.72);

    // Recortes profundos em arco na base da asa
    membraneShape.quadraticCurveTo(2.38, -1.92, 2.12, -1.82);
    membraneShape.quadraticCurveTo(1.82, -1.36, 1.62, -1.62);
    membraneShape.quadraticCurveTo(1.42, -1.46, 1.26, -2.04);
    membraneShape.quadraticCurveTo(0.98, -1.38, 0.78, -1.52);
    membraneShape.quadraticCurveTo(0.68, -1.18, 0.64, -1.3);
    membraneShape.quadraticCurveTo(0.34, -0.88, 0.22, -0.34);
    membraneShape.closePath();

    const membraneGeo = new THREE.ShapeGeometry(membraneShape, 28);
    const posAttr = membraneGeo.attributes.position;
    const uvAttr = membraneGeo.attributes.uv;

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);

      // Normaliza UVs para o shader procedural
      const u = THREE.MathUtils.clamp((vx - 0.15) / 2.9, 0, 1);
      const v = THREE.MathUtils.clamp((0.98 - vy) / 3.75, 0, 1);
      uvAttr.setXY(i, u, 1.0 - v);

      // Curvatura 3D côncava natural de asa
      const curveZ = -Math.pow(vx * 0.27, 2) * 0.4 + Math.sin(vx * 2.5) * 0.045 - Math.abs(vy) * 0.04;
      posAttr.setZ(i, curveZ);
    }
    membraneGeo.computeVertexNormals();

    // Camada principal da membrana GLSL
    const mainMembrane = new THREE.Mesh(membraneGeo, mats.membraneShaderMat);
    wingBody.add(mainMembrane);

    // Camada secundária de aura/profundidade deslocada levemente para trás
    const auraMembrane = new THREE.Mesh(membraneGeo, mats.membraneShaderMat);
    auraMembrane.position.set(0.03, -0.03, -0.035);
    auraMembrane.scale.set(1.015, 1.015, 1.0);
    wingBody.add(auraMembrane);

    // 6. CORRENTES METÁLICAS ELO POR ELO + PINGENTES COM FÍSICA DE PÊNDULO
    const chainInner = createChainCatenary(
      new THREE.Vector3(0.45, 0.56, 0.16),
      new THREE.Vector3(0.26, 0.2, 0.2),
      new THREE.Vector3(0.14, 0.34, 0.14),
      11
    );
    wingBody.add(chainInner);

    const chainOuter = createChainCatenary(
      new THREE.Vector3(0.66, 0.58, 0.17),
      new THREE.Vector3(1.22, 0.24, 0.18),
      new THREE.Vector3(1.74, 0.6, 0.1),
      16
    );
    wingBody.add(chainOuter);

    const pendantLong = createChainPendant(0.72, 9);
    pendantLong.position.set(0.42, 0.52, 0.17);
    wingBody.add(pendantLong);

    const pendantShort = createChainPendant(0.5, 6);
    pendantShort.position.set(0.73, 0.54, 0.17);
    wingBody.add(pendantShort);

    // 7. SISTEMA DUPLO DE PARTÍCULAS 3D (BRASAS NEON + FUMAÇA ETÉREA SOMBRIA)
    const emberCount = 85;
    const emberGeo = new THREE.BufferGeometry();
    const emberPos = new Float32Array(emberCount * 3);
    const emberData = [];

    for (let i = 0; i < emberCount; i++) {
      const t = Math.random();
      const basePt = primaryArchCurve.getPoint(t);
      emberPos[i * 3] = basePt.x + (Math.random() - 0.5) * 0.35;
      emberPos[i * 3 + 1] = basePt.y + (Math.random() - 0.5) * 0.35;
      emberPos[i * 3 + 2] = basePt.z + (Math.random() - 0.5) * 0.2;

      emberData.push({
        basePt: basePt.clone(),
        phase: Math.random() * Math.PI * 2,
        speed: 0.55 + Math.random() * 0.95,
        life: Math.random()
      });
    }
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));

    const emberMat = new THREE.PointsMaterial({
      size: 0.32,
      map: mats.emberTex,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0xe879f9
    });
    const emberPoints = new THREE.Points(emberGeo, emberMat);
    emberPoints.userData.pData = emberData;
    wingBody.add(emberPoints);

    // Volutas de fumaça sombria ao redor da asa
    const smokeCount = 45;
    const smokeGeo = new THREE.BufferGeometry();
    const smokePos = new Float32Array(smokeCount * 3);
    const smokeData = [];

    for (let i = 0; i < smokeCount; i++) {
      const t = Math.random();
      const basePt = primaryArchCurve.getPoint(t);
      smokePos[i * 3] = basePt.x;
      smokePos[i * 3 + 1] = basePt.y;
      smokePos[i * 3 + 2] = basePt.z - 0.05;

      smokeData.push({
        basePt: basePt.clone(),
        phase: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 0.45,
        life: Math.random()
      });
    }
    smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));

    const smokeMat = new THREE.PointsMaterial({
      size: 0.85,
      map: mats.smokeTex,
      transparent: true,
      opacity: 0.55,
      blending: THREE.NormalBlending,
      depthWrite: false,
      color: 0x6b21a8
    });
    const smokePoints = new THREE.Points(smokeGeo, smokeMat);
    smokePoints.userData.pData = smokeData;
    wingBody.add(smokePoints);

    wingRoot.userData = {
      crestGem: crest.userData.gemMesh,
      chainInner,
      chainOuter,
      pendantLong,
      pendantShort,
      emberPoints,
      smokePoints
    };

    return wingRoot;
  }

  /**
   * Cria o par completo de Asas Arcanas pronto para acoplar ao personagem
   */
  function createWingsPair(options = {}) {
    const scale = options.scale || 1.0;
    const initialEnergy = options.energyIntensity || 1.0;
    const mats = getMaterials();

    const wingsContainer = new THREE.Group();
    wingsContainer.name = 'ArcaneWingsPair';
    wingsContainer.scale.setScalar(scale);

    // Pivôs nos ombros para articulação realista
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-0.18, 0.1, 0);
    const leftWing = buildSingleWing(true);
    leftPivot.add(leftWing);
    wingsContainer.add(leftPivot);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(0.18, 0.1, 0);
    const rightWing = buildSingleWing(false);
    rightPivot.add(rightWing);
    wingsContainer.add(rightPivot);

    // Luzes pontuais roxas acopladas a cada asa
    let leftLight = null;
    let rightLight = null;
    if (options.withLight !== false) {
      leftLight = new THREE.PointLight(0xa855f7, 1.4, 5.5);
      leftLight.position.set(-1.1, 0.2, 0.35);
      wingsContainer.add(leftLight);

      rightLight = new THREE.PointLight(0xa855f7, 1.4, 5.5);
      rightLight.position.set(1.1, 0.2, 0.35);
      wingsContainer.add(rightLight);
    }

    let currentEnergy = initialEnergy;

    // Método para ajustar intensidade da energia/chamas em tempo real
    wingsContainer.userData.setEnergyIntensity = function (val) {
      currentEnergy = val;
      mats.membraneShaderMat.uniforms.uEnergy.value = val;
      leftWing.userData.emberPoints.material.opacity = Math.min(1.0, 0.85 * val);
      rightWing.userData.emberPoints.material.opacity = Math.min(1.0, 0.85 * val);
    };
    wingsContainer.userData.setEnergyIntensity(initialEnergy);

    // Loop de animação e física de pêndulo
    wingsContainer.userData.update = function (elapsedTime, deltaTime = 0.016, state = 'idle') {
      let flapFreq = 1.85;
      let flapAmpY = 0.19;
      let flapAmpZ = 0.06;
      let sweepBack = 0.24;

      if (state === 'fly') {
        flapFreq = 4.8;
        flapAmpY = 0.52;
        flapAmpZ = 0.15;
        sweepBack = 0.32;
      } else if (state === 'sprint') {
        flapFreq = 7.5;
        flapAmpY = 0.38;
        flapAmpZ = 0.2;
        sweepBack = 0.65;
      } else if (state === 'static') {
        flapFreq = 0.0;
        flapAmpY = 0.0;
        flapAmpZ = 0.0;
        sweepBack = 0.2;
      }

      // Atualiza uniforms do Shader GLSL
      mats.membraneShaderMat.uniforms.uTime.value = elapsedTime;
      mats.membraneShaderMat.uniforms.uFlapSpeed.value = flapFreq * 0.25;

      const wave = flapFreq > 0 ? Math.sin(elapsedTime * flapFreq) : 0;
      const secondaryWave = flapFreq > 0 ? Math.cos(elapsedTime * flapFreq - 0.55) : 0;

      // Rotação nos pivôs dos ombros
      rightPivot.rotation.y = -sweepBack - wave * flapAmpY;
      rightPivot.rotation.z = secondaryWave * flapAmpZ;

      leftPivot.rotation.y = sweepBack + wave * flapAmpY;
      leftPivot.rotation.z = -secondaryWave * flapAmpZ;

      // Física de pêndulo para correntes e pingentes
      const pendulumZ = Math.sin(elapsedTime * (flapFreq || 1.6) - 0.85) * ((flapAmpY || 0.12) * 0.52);
      const pendulumX = Math.cos(elapsedTime * 2.4) * 0.07 + (state === 'sprint' ? -0.25 : 0);

      [leftWing.userData, rightWing.userData].forEach((wData) => {
        wData.pendantLong.rotation.z = pendulumZ;
        wData.pendantLong.rotation.x = pendulumX;

        wData.pendantShort.rotation.z = pendulumZ * 1.18;
        wData.pendantShort.rotation.x = pendulumX * 0.85;

        // Oscilação sutil das correntes catenárias
        wData.chainOuter.rotation.x = pendulumX * 0.65;
        wData.chainInner.rotation.x = pendulumX * 0.5;

        // Pulso nos cristais das ombreiras
        const pulse = (1.55 + Math.sin(elapsedTime * 3.6) * 0.55) * currentEnergy;
        wData.crestGem.material.emissiveIntensity = pulse;

        // Atualiza brasas
        const ePts = wData.emberPoints;
        const ePos = ePts.geometry.attributes.position;
        const eList = ePts.userData.pData;
        for (let i = 0; i < eList.length; i++) {
          const d = eList[i];
          d.life += deltaTime * d.speed;
          if (d.life > 1.0) d.life -= 1.0;

          ePos.setXYZ(
            i,
            d.basePt.x + Math.sin(elapsedTime * 3.2 + d.phase) * 0.11,
            d.basePt.y + d.life * 0.58,
            d.basePt.z + Math.cos(elapsedTime * 2.6 + d.phase) * 0.08
          );
        }
        ePos.needsUpdate = true;

        // Atualiza fumaça sombria
        const sPts = wData.smokePoints;
        const sPos = sPts.geometry.attributes.position;
        const sList = sPts.userData.pData;
        for (let i = 0; i < sList.length; i++) {
          const d = sList[i];
          d.life += deltaTime * d.speed;
          if (d.life > 1.0) d.life -= 1.0;

          sPos.setXYZ(
            i,
            d.basePt.x + Math.cos(elapsedTime * 1.8 + d.phase) * 0.16,
            d.basePt.y + d.life * 0.72,
            d.basePt.z - 0.05 + Math.sin(elapsedTime * 1.5 + d.phase) * 0.1
          );
        }
        sPos.needsUpdate = true;
      });

      if (leftLight && rightLight) {
        const lInt = (1.35 + Math.sin(elapsedTime * 3.6) * 0.4) * currentEnergy;
        leftLight.intensity = lInt;
        rightLight.intensity = lInt;
      }
    };

    return wingsContainer;
  }

  return {
    create: createWingsPair
  };
})();


  return ArcaneWingSystem; })(T3);
    COSM.asa_abismo = { nome: 'Asas do Abismo Etéreo', icone: '😈', loja: 1, preco: 6500, desc: '+50% de velocidade de voo e +20% de dano. Armadura demoníaca com cristais, correntes, membranas de energia viva, brasas e fumaça.', b: { voo: 1.5, dano: 1.2 }, cor: '#d946ef', cor2: '#7e22ce' };
  const ABISMO = (() => { const G = grp(ASAS, 0, 0.06, -0.06); G.visible = false; const SC = 0.36; const W = ASAS_ABISMO_MOD.create({ scale: SC, energyIntensity: 1.0, withLight: false }); G.add(W);
    W.traverse(o => { if (o.isPoints) o.material.size *= SC * 0.9; if (o.isMesh) o.castShadow = true; }); ASAT.asa_abismo = { g: G, A: { R: new T3.Group(), L: new T3.Group() } }; return { G, W }; })();
  // ---- Auréola Solar (anel lendário que gira nas costas) ----
  const HALO = (() => { const T = T3, cv = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
    const ouro = (x, r0, r1) => { const g = x.createRadialGradient(0, 0, r0, 0, 0, r1); g.addColorStop(0, '#ffe9a0'); g.addColorStop(0.35, '#e8a830'); g.addColorStop(0.7, '#a8600a'); g.addColorStop(1, '#5a2a04'); return g; };
    const texA = cv(512, (x, n) => { const c = n / 2; x.translate(c, c); const N = 22; x.lineWidth = 1.6; x.strokeStyle = '#5a2a04';
      for (let i = 0; i < N; i++) { x.save(); x.rotate(i / N * Math.PI * 2); const L = (i % 2 ? 0.86 : 0.98) * c, w = c * 0.07; x.beginPath(); x.moveTo(-w, c * 0.5); x.bezierCurveTo(-w * 1.6, c * 0.7, w * 0.6, c * 0.78, -w * 0.3, L); x.bezierCurveTo(w * 1.8, c * 0.8, w * 1.5, c * 0.65, w, c * 0.5); x.closePath();
        const g = x.createLinearGradient(0, c * 0.5, 0, L); g.addColorStop(0, '#7a3a04'); g.addColorStop(0.45, '#d8901a'); g.addColorStop(0.8, '#ffd86a'); g.addColorStop(1, '#fff2c0'); x.fillStyle = g; x.fill(); x.stroke();
        x.beginPath(); x.moveTo(w * 0.6, c * 0.62); x.quadraticCurveTo(w * 3, c * 0.66, w * 2.6, c * 0.74); x.quadraticCurveTo(w * 1.8, c * 0.68, w * 0.8, c * 0.68); x.closePath(); x.fillStyle = '#c8801a'; x.fill(); x.stroke(); x.restore(); }
      x.beginPath(); x.arc(0, 0, c * 0.54, 0, Math.PI * 2); x.moveTo(c * 0.46, 0); x.arc(0, 0, c * 0.46, 0, Math.PI * 2, true); x.fillStyle = ouro(x, c * 0.46, c * 0.54); x.fill('evenodd'); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, c * 0.54, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, c * 0.46, 0, 7); x.stroke();
      for (let i = 0; i < 44; i++) { x.save(); x.rotate(i / 44 * Math.PI * 2); x.fillStyle = '#5a2a04'; x.fillRect(-1.5, c * 0.47, 3, c * 0.06); x.restore(); } });
    const texB = cv(512, (x, n) => { const c = n / 2; x.translate(c, c); x.beginPath(); x.arc(0, 0, c * 0.78, 0, Math.PI * 2); x.moveTo(c * 0.6, 0); x.arc(0, 0, c * 0.6, 0, Math.PI * 2, true); x.fillStyle = ouro(x, c * 0.6, c * 0.78); x.fill('evenodd'); x.lineWidth = 2.5; x.strokeStyle = '#5a2a04'; x.beginPath(); x.arc(0, 0, c * 0.78, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, c * 0.6, 0, 7); x.stroke();
      x.strokeStyle = '#6a1a04'; x.lineWidth = 2.5; x.lineCap = 'round'; let sd = 7; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
      for (let i = 0; i < 28; i++) { x.save(); x.rotate(i / 28 * Math.PI * 2); x.beginPath(); const r = c * 0.69; for (let k = 0; k < 3; k++) { const a = (rnd() - 0.5) * c * 0.05, b = (rnd() - 0.5) * c * 0.07; k ? x.lineTo(a, r + b) : x.moveTo(a, r + b); } x.stroke(); x.restore(); }
      for (let i = 0; i < 8; i++) { x.save(); x.rotate(i / 8 * Math.PI * 2 + 0.2); x.beginPath(); x.moveTo(-c * 0.05, c * 0.78); x.quadraticCurveTo(c * 0.02, c * 0.98, c * 0.14, c * 0.95); x.quadraticCurveTo(c * 0.05, c * 0.9, c * 0.06, c * 0.78); x.closePath(); x.fillStyle = '#ffd86a'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#5a2a04'; x.stroke();
        x.beginPath(); x.moveTo(-c * 0.04, c * 0.6); x.quadraticCurveTo(0, c * 0.42, c * 0.1, c * 0.4); x.quadraticCurveTo(c * 0.03, c * 0.48, c * 0.05, c * 0.6); x.closePath(); x.fill(); x.stroke(); x.restore(); }
      x.beginPath(); x.arc(0, 0, c * 0.22, 0, 7); x.lineWidth = 5; x.strokeStyle = '#ffd86a'; x.stroke(); x.lineWidth = 1.5; x.strokeStyle = '#5a2a04'; x.stroke(); });
    const texF = cv(256, (x, n) => { const c = n / 2; x.translate(c, c); for (let i = 0; i < 9; i++) { x.save(); x.rotate(i / 9 * Math.PI * 2); const g = x.createLinearGradient(0, 0, c, 0); g.addColorStop(0, 'rgba(255,40,20,0)'); g.addColorStop(0.5, 'rgba(230,20,10,.95)'); g.addColorStop(0.8, 'rgba(255,160,40,.95)'); g.addColorStop(1, 'rgba(255,240,180,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(c * 0.35, 0); x.bezierCurveTo(c * 0.6, -c * 0.25, c * 0.85, -c * 0.05, c * 0.98, -c * 0.22); x.bezierCurveTo(c * 0.8, c * 0.02, c * 0.6, c * 0.06, c * 0.35, 0); x.fill(); x.restore(); } });
    const glow = cv(128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,220,120,.9)'); g.addColorStop(0.5, 'rgba(255,150,40,.35)'); g.addColorStop(1, 'rgba(255,100,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    const pl = (t, sz) => new T.Mesh(new T.PlaneGeometry(sz, sz), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false }));
    const H = new T.Group(); H.position.set(0, 0.62, -0.62); H.visible = false;
    const G = new T.Sprite(new T.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: 0.4 })); G.scale.set(2.8, 2.8, 1); G.position.z = -0.06; H.add(G);
    const A = pl(texA, 2.3); A.position.z = -0.03; H.add(A); const B = pl(texB, 1.55); H.add(B); const F = pl(texF, 1.9); F.position.z = 0.02; H.add(F);
    const brilhoDe = (m, s, cor) => { const b = new T.Mesh(m.geometry, new T.MeshBasicMaterial({ map: m.material.map, color: cor, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, opacity: 0.55, side: T.DoubleSide })); b.scale.setScalar(s); b.position.z = 0.005; m.add(b); return b; };
    const brA = brilhoDe(A, 1.0, '#ffd070'), brB = brilhoDe(B, 1.0, '#ffe8a0'), brA2 = brilhoDe(A, 1.06, '#ff9a30'); brA2.material.opacity = 0.25;
    G.material.opacity = 0.6; G.scale.set(3.4, 3.4, 1);
    const anc = m => ({ p: m.position.clone(), q: m.quaternion.clone(), s: m.scale.clone() });
    return { H, A, B, F, G, brA, brB, brA2, ancA: anc(A), ancB: anc(B), elos: [], cd: 0 }; })();
  HALO.H.scale.setScalar(0.48);
  // ---- Auréola de luz sobre a cabeça (Deus Celestial) ----
  const AUR = (() => { const g = new T3.Group(); const ouro = new T3.MeshStandardMaterial({ color: '#ffd86a', emissive: '#ffb020', emissiveIntensity: 1.2, metalness: 0.8, roughness: 0.25 });
    const an = new T3.Mesh(new T3.TorusGeometry(0.2, 0.022, 10, 40), ouro); an.rotation.x = Math.PI / 2; g.add(an);
    const an2 = new T3.Mesh(new T3.TorusGeometry(0.2, 0.05, 8, 40), new T3.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: 0.35, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false })); an2.rotation.x = Math.PI / 2; g.add(an2);
    glowSpr(g, 0, 0, 0, 0.7, '#fff0a0', 0.5); return g; })();
  // ---- Aros de Nível (aparecem nos pés) ----
  const AROS = [
    { nv: 10, nome: 'Aro de Prata', c1: '#dfe6f0', c2: '#8a9ab8', glow: '#b8c8e8', forca: 0.35, pontas: 0, gemas: 4, chamas: 0 },
    { nv: 30, nome: 'Aro de Jade', c1: '#b8ffd0', c2: '#2aa86a', glow: '#5aff9a', forca: 0.45, pontas: 8, gemas: 6, chamas: 0 },
    { nv: 50, nome: 'Aro de Safira', c1: '#bfe8ff', c2: '#1a6aff', glow: '#3a9aff', forca: 0.55, pontas: 12, gemas: 8, chamas: 0 },
    { nv: 100, nome: 'Aro de Ametista', c1: '#efd0ff', c2: '#8a2ae8', glow: '#b45aff', forca: 0.7, pontas: 16, gemas: 8, chamas: 12 },
    { nv: 130, nome: 'Aro Carmesim', c1: '#ffd0d8', c2: '#e81a3a', glow: '#ff3a5a', forca: 0.8, pontas: 16, gemas: 10, chamas: 18 },
    { nv: 150, nome: 'Aro Solar', c1: '#fff6c0', c2: '#ffa010', glow: '#ffc23a', forca: 0.92, pontas: 20, gemas: 12, chamas: 24 },
    { nv: 200, nome: 'Aro do Firmamento', c1: '#ffffff', c2: '#ff5ad8', glow: '#ffe8ff', forca: 1, pontas: 24, gemas: 12, chamas: 30, arco: true }];
  const ARO_TEX = AROS.map((A, ti) => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256); const R = 226;
    const arco = () => { const g = x.createConicGradient(0, 0, 0); ['#ff5a8a', '#ffd23c', '#5aff9a', '#5ae8ff', '#a07aff', '#ff5ad8', '#ff5a8a'].forEach((h, i) => g.addColorStop(i / 6, h)); return g; };
    const c1 = A.arco && x.createConicGradient ? arco() : A.c1, c2 = A.c2; x.lineCap = 'round'; x.lineJoin = 'round';
    // fundo da faixa (escuro e translúcido, pra o aro ler bem no chão claro)
    x.beginPath(); x.arc(0, 0, R * 0.99, 0, 7); x.arc(0, 0, R * 0.72, 0, 7, true); x.fillStyle = 'rgba(10,6,24,.35)'; x.fill('evenodd');
    x.shadowColor = A.glow; x.shadowBlur = 8 + A.forca * 18;
    // chamas pra fora
    for (let i = 0; i < A.chamas; i++) { x.save(); x.rotate(i / A.chamas * Math.PI * 2); const L = 12 + (i % 3) * 6; x.beginPath(); x.moveTo(-6, -R * 0.94); x.quadraticCurveTo(-8, -R * 0.94 - L * 0.6, 2, -R * 0.94 - L); x.quadraticCurveTo(6, -R * 0.94 - L * 0.4, 6, -R * 0.94); x.closePath(); x.fillStyle = c2; x.globalAlpha = 0.8; x.fill(); x.restore(); } x.globalAlpha = 1;
    // pontas
    for (let i = 0; i < A.pontas; i++) { x.save(); x.rotate(i / A.pontas * Math.PI * 2 + 0.13); const L = i % 2 ? 10 : 18; x.beginPath(); x.moveTo(-5, -R * 0.95); x.lineTo(0, -R * 0.95 - L); x.lineTo(5, -R * 0.95); x.closePath(); x.fillStyle = c1; x.fill(); x.restore(); }
    // anéis
    x.strokeStyle = c1; x.lineWidth = 6 + A.forca * 6; x.beginPath(); x.arc(0, 0, R * 0.93, 0, 7); x.stroke();
    x.strokeStyle = c2; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, R * 0.75, 0, 7); x.stroke();
    x.setLineDash([6, 7]); x.lineWidth = 1.6; x.strokeStyle = c1; x.beginPath(); x.arc(0, 0, R * 0.885, 0, 7); x.stroke(); x.setLineDash([]);
    // runas + o número do nível
    x.font = 'bold 22px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const RU = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'; const N = 24;
    for (let i = 0; i < N; i++) { x.save(); x.rotate(i / N * Math.PI * 2); if (i % 6 === 0) { x.font = 'bold 21px sans-serif'; x.fillStyle = '#ffffff'; x.fillText(String(A.nv), 0, -R * 0.815); x.font = 'bold 22px serif'; } else { x.fillStyle = c1; x.fillText(RU[(i * 5 + ti * 3) % RU.length], 0, -R * 0.815); } x.restore(); }
    // gemas
    for (let i = 0; i < A.gemas; i++) { x.save(); x.rotate((i + 0.5) / A.gemas * Math.PI * 2); x.translate(0, -R * 0.93); x.rotate(Math.PI / 4); const s = 7 + A.forca * 5; x.fillStyle = '#ffffff'; x.fillRect(-s, -s, s * 2, s * 2); x.fillStyle = c2; x.fillRect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2); x.restore(); }
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return t; });
  const ARO = (() => { const G = new T3.Group(); const geo = new T3.PlaneGeometry(1, 1);
    const L = AROS.map((A, i) => { const g = new T3.Group(); g.position.y = 0.05 + i * 0.3; G.add(g); const s = 1.75 + i * 0.1;
      const m = new T3.Mesh(geo, new T3.MeshBasicMaterial({ map: ARO_TEX[i], transparent: true, depthWrite: false, side: T3.DoubleSide, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.scale.setScalar(s); g.add(m);
      const m2 = new T3.Mesh(geo, m.material.clone()); m2.material.blending = T3.AdditiveBlending; m2.material.color.set(A.glow); m2.material.opacity = 0.3; m2.rotation.x = -Math.PI / 2; m2.scale.setScalar(s * 1.04); m2.position.y = 0.005; g.add(m2);
      const fa = []; const nf = Math.round(4 + A.forca * 10); for (let k = 0; k < nf; k++) { const sp = glowSpr(g, 0, 0, 0, 0.18, A.glow, 0); fa.push({ sp, a: Math.random() * 6, h: Math.random(), v: 0.5 + Math.random() }); }
      return { g, m, m2, s, A, fa, dir: i % 2 ? -1 : 1 }; }); return { G, L }; })();

  // ---------------- itens na mochila ----------------
  const LISTA = Object.keys(COSM); S.inv = S.inv || {};
  if (!S.asasV1) { S.asasV1 = 1; LISTA.forEach(k => S.inv[k] = 1); S.inv.aureola = 1; S.inv.aureolaSolar = 1; S.inv.aros = 1; J.salva(); }
  const ITENS = window.__celItens; if (ITENS) { LISTA.forEach(k => { const F = COSM[k]; ITENS[k] = [F.icone && F.icone.length < 4 ? F.icone : '🪽', F.nome, F.desc + ' Dá pra voar com elas (botão 🪽 VOAR).', 'vestir']; });
    ITENS.aureola = ['😇', 'Auréola Celestial', 'Anel de luz dourada flutuando sobre a cabeça.', 'vestir']; ITENS.aureolaSolar = ['☀️', 'Auréola Solar', 'O anel lendário de ouro que gira nas costas (os dois anéis giram pra lados opostos).', 'vestir']; ITENS.aros = ['💫', 'Aros de Nível', 'Os 7 aros (Prata, Jade, Safira, Ametista, Carmesim, Solar e Firmamento) girando nos pés.', 'vestir']; }
  // armaduras
  const ARM = window.ARMADURAS || {}; if (!S.armV1) { S.armV1 = 1; Object.keys(ARM).forEach(id => S.inv['arm_' + id] = 1); J.salva(); }
  if (ITENS) Object.entries(ARM).forEach(([id, A]) => { ITENS['arm_' + id] = [A.ic, 'Armadura ' + A.nome, A.desc + ' Com capa que balança quando você corre.', 'vestir']; });
  function corpoG() { const P = J.jog.lp && J.jog.lp.P; return P ? P.hips.parent : null; }
  function veste(k) { if (k.startsWith('arm_')) { const id = k.slice(4), g = corpoG(); S.armadura = S.armadura === id ? null : id; J.salva(); if (g && window.vesteArmadura) { if (S.armadura) vesteArmadura(g, S.armadura); else tiraArmadura(g); } const st = J.status(); J.jog.hp = Math.min(J.jog.hp, st.hp); return !!S.armadura; } if (COSM[k]) { S.cosm = S.cosm === k ? null : k; if (!S.cosm && voando) voa(false); } else S[k] = !S[k]; J.salva(); monta(); return S.cosm === k || !!S[k]; }
  function vestido(k) { if (k.startsWith('arm_')) return S.armadura === k.slice(4); return COSM[k] ? S.cosm === k : !!S[k]; }

  // ---------------- prende no personagem ----------------
  let spineAt = null, headAt = null;
  function monta() { const P = J.jog.lp && J.jog.lp.P; if (!P) return; spineAt = P.spine; headAt = P.head; const k = J.jog.lp ? 1 : 1;
    P.spine.add(ASAS); ASAS.position.set(0, 0.44, -0.16); P.spine.add(HALO.H); HALO.H.position.set(0, 0.6, -0.7); P.head.add(AUR); AUR.position.set(0, 0.3, -0.02); J.jog.g.add(ARO.G);
    const kc = S.cosm; ASAS.visible = !!(kc && ASAT[kc]); Object.keys(ASAT).forEach(t => { ASAT[t].g.visible = t === kc; }); if (kc && ASAT[kc]) ASA = ASAT[kc].A;
    HALO.H.visible = !!S.aureolaSolar; AUR.visible = !!S.aureola; ARO.G.visible = !!S.aros; btn.hidden = !ASAS.visible; }

  // ---------------- voo ----------------
  let voando = false, alt = 0, asaT = 0, sobe = 0; J.ASAS = { veste, vestido, get voando() { return voando; } }; window.__asas = J.ASAS;
  const css = document.createElement('style'); css.textContent = `#bVoar,#bSobe,#bDesce{position:fixed;right:22px;z-index:30;border-radius:50%;border:2px solid #a07aff;background:radial-gradient(circle,#2a1a5a,#0a0a20);color:#fff;font-size:11px;font-weight:800;width:58px;height:58px;box-shadow:0 0 14px rgba(170,120,255,.8)}#bVoar{bottom:200px}#bSobe{bottom:330px}#bDesce{bottom:265px}#bVoar.on{background:radial-gradient(circle,#7c3aed,#2a1060)}body.criando #bVoar,body.criando #bSobe,body.criando #bDesce{display:none}`; document.head.appendChild(css);
  const mk = (id, h) => { const b = document.createElement('button'); b.id = id; b.innerHTML = h; b.hidden = true; document.body.appendChild(b); return b; };
  const btn = mk('bVoar', '🪽<br>VOAR'), bS = mk('bSobe', '⬆️<br>SOBE'), bD = mk('bDesce', '⬇️<br>DESCE');
  function voa(on) { voando = on; btn.classList.toggle('on', on); btn.innerHTML = on ? '🪂<br>POUSAR' : '🪽<br>VOAR'; bS.hidden = bD.hidden = !on; if (on) { alt = Math.max(alt, 3); J.sistema('Você abriu as asas e levantou voo!', false, '🪽 VOO'); if (S.cosm === 'asa_titan') J.onda && J.onda(J.jog.g.position.x, J.jog.g.position.z, '#ffa83a', 5); } }
  const seg = (b, v) => { b.addEventListener('pointerdown', e => { e.preventDefault(); sobe = v; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { sobe = 0; })); };
  seg(bS, 1); seg(bD, -1); btn.addEventListener('pointerdown', e => { e.preventDefault(); if (J.jog.emDG || J.emSala) { J.sistema('Aqui dentro não dá pra voar.', false, '🪽 VOO'); return; } voa(!voando); });
  addEventListener('keydown', e => { if (e.code === 'KeyF' && ASAS.visible) voa(!voando); if (e.code === 'Space') sobe = 1; if (e.code === 'KeyC') sobe = -1; }); addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'KeyC') sobe = 0; });

  let t0 = performance.now(), gT = 0;
  function frame(agora) { requestAnimationFrame(frame); const dt = Math.min(0.05, (agora - t0) / 1000); t0 = agora; gT += dt; const jog = J.jog; if (!jog || !jog.lp) return;
    if (jog.lp.P.spine !== spineAt) monta(); const p = jog.g.position, vel = jog.vel || 0;
    if ((jog.emDG || J.emSala || jog.morto) && voando) voa(false);
    // altura do voo
    if (voando) { alt = Math.max(0.6, Math.min(40, alt + sobe * dt * 7)); p.y += (alt + Math.sin(gT * 2.2) * 0.12 - p.y) * Math.min(1, dt * 4); } else if (!jog.emDG && p.y > 0.001) { p.y = Math.max(0, p.y - dt * 9); alt = 0; }
    // bater as asas
    if (ASAS.visible) { const f = voando ? 13 : vel > 4.2 ? 9 : vel > 0.4 ? 4 : 2, a = voando ? 0.7 : vel > 4.2 ? 0.45 : vel > 0.4 ? 0.25 : 0.12; asaT += dt * f;
      const ang = 0.45 + Math.sin(asaT) * a; if (ASA.R) { ASA.R.rotation.y = ang; ASA.L.rotation.y = -ang; ASA.R.rotation.z = Math.sin(asaT) * a * 0.3; ASA.L.rotation.z = -ASA.R.rotation.z; }
      if (ABISMO.G.visible) try { ABISMO.W.userData.update(gT, dt, voando ? (vel > 6 ? 'sprint' : 'fly') : (vel > 4.2 ? 'sprint' : 'idle')); } catch (e) {} }
    // inclina o corpo pra frente voando
    if (jog.modelo && !jog.morto) jog.modelo.rotation.x = voando && vel > 1 ? 0.5 : 0;
    if (window.animaArmadura && window.__armG) animaArmadura(window.__armG, dt, voando ? 7 : vel);
    if (HALO.H.visible) { HALO.A.rotation.z += dt * 0.55; HALO.B.rotation.z -= dt * 1.5; HALO.F.rotation.z += dt * 0.8; HALO.G.material.opacity = 0.5 + Math.sin(gT * 3) * 0.12; }
    if (AUR.visible) { AUR.rotation.y += dt * 1.2; AUR.position.y = 0.3 + Math.sin(gT * 2) * 0.02; }
    if (ARO.G.visible) ARO.L.forEach((o, i) => { o.g.position.y = 0.05 + i * 0.3 + Math.sin(gT * 1.6 + i) * 0.03; const k = 1 + Math.sin(gT * 2.4 + i) * 0.025; o.m.scale.setScalar(o.s * k); o.m2.scale.setScalar(o.s * 1.04 * k); o.m.rotation.z += dt * o.dir * (0.6 + i * 0.12); o.m2.rotation.z = o.m.rotation.z;
      o.fa.forEach(f => { f.h += dt * f.v * 0.5; if (f.h > 1) { f.h = 0; f.a = Math.random() * 6; } const r = o.s * 0.45 * k; f.sp.position.set(Math.cos(f.a) * r, f.h * (0.6 + o.A.forca * 1.4), Math.sin(f.a) * r); f.sp.material.opacity = (1 - f.h) * 0.9; }); }); }
  requestAnimationFrame(frame);
})();
