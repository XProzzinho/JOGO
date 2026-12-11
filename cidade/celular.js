// =====================================================================================
//  HunterOS — o celular do caçador dentro do jogo (GPS de portais, Status, Mochila, Guilda)
//  Tudo ligado ao jogo: portais de verdade no radar, atributos mudam o personagem,
//  itens da mochila funcionam e a guilda comenta o que acontece na cidade.
// =====================================================================================
(function () {
  const J = window.__jogo; if (!J) return; const S = J.S, $ = id => document.getElementById(id);
  const css = document.createElement('style'); css.textContent = `
  #celBtn { position: fixed; right: 150px; top: 62px; z-index: 6; width: 46px; height: 46px; border-radius: 12px; border: 1px solid #4a6a9a; background: linear-gradient(180deg, #1c2a44, #0a1020); color: #fff; font-size: 22px; box-shadow: 0 0 14px rgba(90, 170, 255, .5); display: flex; align-items: center; justify-content: center; }
  #celBtn .bd { position: absolute; top: -6px; right: -6px; background: #ef4444; color: #fff; font-size: 11px; font-weight: 800; min-width: 20px; height: 20px; border-radius: 10px; display: none; align-items: center; justify-content: center; padding: 0 5px; border: 2px solid #0f172a; }
  #celFundo { position: fixed; inset: 0; z-index: 40; background: rgba(2, 4, 10, .55); display: none; align-items: center; justify-content: center; }
  #cel { width: 360px; height: 740px; transform-origin: center; flex: none; }
  #cel * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  #cel .phone-frame { width: 360px; height: 740px; background: #0b0e14; border-radius: 48px; border: 6px solid #2c313c; box-shadow: 0 25px 60px rgba(0,0,0,.8), inset 0 0 0 2px #14171f; position: relative; overflow: hidden; display: flex; flex-direction: column; color: #fff; }
  #cel .notch { width: 110px; height: 26px; background: #000; border-radius: 20px; position: absolute; top: 10px; left: 50%; transform: translateX(-50%); z-index: 50; display: flex; align-items: center; justify-content: flex-end; padding-right: 10px; }
  #cel .camera-lens { width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle, #1e3a8a 20%, #090d16 70%); border: 1px solid #1e293b; }
  #cel .wallpaper { position: absolute; inset: 0; background: linear-gradient(160deg, #0f172a 0%, #1e1b4b 50%, #090d16 100%); z-index: 0; }
  #cel .status-bar { position: relative; z-index: 40; display: flex; justify-content: space-between; align-items: center; padding: 14px 24px 8px; font-size: 12px; font-weight: 600; color: #e2e8f0; }
  #cel .push-notification { position: absolute; top: 44px; left: 12px; right: 12px; background: rgba(15,23,42,.94); border: 1px solid rgba(239,68,68,.5); border-radius: 18px; padding: 12px 14px; z-index: 45; box-shadow: 0 10px 25px rgba(0,0,0,.6); cursor: pointer; display: none; }
  #cel .push-notification:active { transform: scale(.97); }
  #cel .push-header { display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #f87171; font-weight: 700; margin-bottom: 4px; }
  #cel .push-body { font-size: 12px; color: #f1f5f9; line-height: 1.3; } #cel .push-action { margin-top: 6px; font-size: 11px; color: #38bdf8; font-weight: 600; }
  #cel .screen-area { position: relative; z-index: 10; flex: 1; display: flex; flex-direction: column; padding: 118px 18px 20px; overflow-y: auto; }
  #cel .hunter-widget { background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.12); border-radius: 22px; padding: 14px 16px; margin-bottom: 24px; }
  #cel .widget-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
  #cel .hunter-name { font-size: 15px; font-weight: 700; } #cel .hunter-sub { font-size: 12px; color: #94a3b8; }
  #cel .rank-pill { background: linear-gradient(135deg, #f59e0b, #d97706); color: #000; font-weight: 800; font-size: 13px; padding: 4px 10px; border-radius: 10px; }
  #cel .xp-bar-bg { width: 100%; height: 7px; background: rgba(255,255,255,.1); border-radius: 10px; overflow: hidden; } #cel .xp-bar-fill { height: 100%; background: linear-gradient(90deg, #38bdf8, #818cf8); width: 0; transition: width .3s; }
  #cel .app-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px 10px; margin-bottom: auto; }
  #cel .app-item { display: flex; flex-direction: column; align-items: center; gap: 6px; cursor: pointer; position: relative; }
  #cel .app-item:active .app-icon { transform: scale(.9); }
  #cel .app-icon { width: 62px; height: 62px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 26px; box-shadow: 0 6px 15px rgba(0,0,0,.45); transition: transform .15s; position: relative; border: 1px solid rgba(255,255,255,.15); }
  #cel .app-icon img { width: 100%; height: 100%; object-fit: cover; border-radius: 15px; display: block; }
  #cel .badge { position: absolute; top: -6px; right: -6px; background: #ef4444; color: #fff; font-size: 11px; font-weight: 700; min-width: 20px; height: 20px; border-radius: 10px; display: none; align-items: center; justify-content: center; padding: 0 5px; border: 2px solid #0f172a; z-index: 5; }
  #cel .app-label { font-size: 11px; color: #e2e8f0; font-weight: 500; text-align: center; }
  #cel .dock { background: rgba(255,255,255,.08); border-radius: 26px; padding: 10px 16px; display: flex; justify-content: space-around; margin-bottom: 8px; }
  #cel .dock-icon { width: 48px; height: 48px; border-radius: 14px; background: rgba(255,255,255,.1); display: flex; align-items: center; justify-content: center; cursor: pointer; overflow: hidden; border: 1px solid rgba(255,255,255,.12); }
  #cel .dock-icon img { width: 100%; height: 100%; object-fit: cover; }
  #cel .app-window { position: absolute; inset: 0; background: #0f172a; z-index: 30; display: none; flex-direction: column; padding: 46px 18px 24px; animation: celSobe .22s ease-out; }
  #cel .app-window.active { display: flex; }
  @keyframes celSobe { from { transform: translateY(30px); opacity: 0; } to { transform: none; opacity: 1; } }
  #cel .app-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,.1); margin-bottom: 14px; }
  #cel .back-btn { background: rgba(255,255,255,.1); border: none; color: #38bdf8; padding: 6px 12px; border-radius: 10px; font-size: 12px; font-weight: 600; cursor: pointer; }
  #cel .app-title { font-size: 16px; font-weight: 700; }
  #cel .app-content { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
  #cel .card { background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08); border-radius: 16px; padding: 12px; }
  #cel .btn { background: #0284c7; color: #fff; border: none; padding: 10px 14px; border-radius: 12px; font-weight: 600; font-size: 13px; cursor: pointer; width: 100%; }
  #cel .btn:active { opacity: .85; } #cel .btn-warn { background: #d97706; color: #000; } #cel .btn-success { background: #059669; } #cel .btn:disabled { opacity: .4; }
  #cel .stat-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,.06); font-size: 13px; }
  #cel .stat-controls button { background: rgba(56,189,248,.2); border: 1px solid #38bdf8; color: #38bdf8; border-radius: 6px; padding: 3px 7px; font-size: 11px; font-weight: 700; margin-left: 4px; cursor: pointer; }
  #cel .stat-controls button:disabled { opacity: .3; }
  #cel .radar-box { height: 300px; flex: none; background: #022c22 url(ui/radar.jpg) center / cover; border: 1px solid #22d3ee; border-radius: 18px; position: relative; overflow: hidden; }
  #cel .radar-varre { position: absolute; inset: 0; background: conic-gradient(from 0deg, rgba(34,211,238,.35), transparent 22%); border-radius: 50%; animation: celVarre 3s linear infinite; mix-blend-mode: screen; transform: scale(1.4); }
  @keyframes celVarre { to { transform: scale(1.4) rotate(360deg); } }
  #cel .beacon { position: absolute; width: 22px; height: 22px; border-radius: 50%; background: #ef4444; transform: translate(-50%, -50%); cursor: pointer; animation: celPulso 1.5s infinite; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 900; color: #fff; text-shadow: 0 0 3px #000; z-index: 2; }
  #cel .beacon.discovered { animation: none; box-shadow: 0 0 12px currentColor; border: 2px solid #fff; }
  #cel .beacon.sel { outline: 3px solid #fff; outline-offset: 2px; }
  #cel .eu { position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; border-radius: 50%; background: #38bdf8; border: 2px solid #fff; transform: translate(-50%, -50%); box-shadow: 0 0 10px #38bdf8; z-index: 3; }
  @keyframes celPulso { 0% { box-shadow: 0 0 0 0 rgba(239,68,68,.7); } 70% { box-shadow: 0 0 0 14px rgba(239,68,68,0); } 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0); } }
  #cel .inv-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  #cel .inv-slot { aspect-ratio: 1; background: rgba(139,92,246,.12); border: 1px solid rgba(167,139,250,.35); border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 24px; cursor: pointer; position: relative; }
  #cel .inv-slot span { font-size: 10px; color: #cbd5e1; margin-top: 4px; } #cel .inv-slot b { position: absolute; top: 4px; right: 7px; font-size: 11px; color: #e9d5ff; }
  #cel .chat-messages { flex: 1; background: rgba(0,0,0,.3); border-radius: 14px; padding: 10px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; min-height: 200px; }
  #cel .msg2 { background: rgba(255,255,255,.08); padding: 8px 10px; border-radius: 12px; font-size: 12px; max-width: 85%; } #cel .msg2.me { background: rgba(2,132,199,.35); align-self: flex-end; } #cel .msg2.sis { background: rgba(239,68,68,.15); align-self: center; font-size: 11px; color: #fecaca; }
  #cel .chat-input-row { display: flex; gap: 6px; }
  #cel .chat-input-row input { flex: 1; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.15); border-radius: 10px; padding: 8px 10px; color: #fff; font-size: 12px; user-select: text; -webkit-user-select: text; }
  #cel .home-indicator { width: 120px; height: 5px; background: rgba(255,255,255,.45); border-radius: 4px; position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); z-index: 50; cursor: pointer; }
  #cel .ic-wanted { background: linear-gradient(135deg, #7f1d1d, #ef4444); font-size: 30px; }
  #cel .hunter-name.pk { color: #ef4444; text-shadow: 0 0 10px rgba(239,68,68,.6); }
  #cel .wanted-card { background: linear-gradient(145deg, rgba(127,29,29,.35), rgba(15,23,42,.9)); border: 1px solid rgba(239,68,68,.45); border-radius: 16px; padding: 12px; }
  #cel .danger-bg { width: 100%; height: 6px; background: rgba(255,255,255,.1); border-radius: 6px; margin: 6px 0; overflow: hidden; } #cel .danger-fill { height: 100%; background: linear-gradient(90deg, #f59e0b, #ef4444); }
  #cel .loot-box { background: rgba(234,179,8,.15); border: 1px solid #eab308; border-radius: 14px; padding: 12px; }
  #cel .btn-danger { background: #dc2626; }
  #cel .pk-beacon { position: absolute; width: 20px; height: 20px; border-radius: 50%; background: #ef4444; border: 2px solid #fff; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 900; z-index: 2; animation: celPulso 1.2s infinite; cursor: pointer; }
  `; document.head.appendChild(css);

  const btn = document.createElement('button'); btn.id = 'celBtn'; btn.innerHTML = '📱<span class="bd" id="celBd"></span>'; document.body.appendChild(btn);
  const fundo = document.createElement('div'); fundo.id = 'celFundo'; document.body.appendChild(fundo);
  fundo.innerHTML = `<div id="cel"><div class="phone-frame"><div class="wallpaper"></div><div class="notch"><div class="camera-lens"></div></div>
  <div class="status-bar"><span id="cHora">--:--</span><span><span id="cOuro"></span> • <span id="cRede">5G • 94%</span></span></div>
  <div class="push-notification" id="cPush"><div class="push-header"><span id="cPushT">⚠️ ALERTA HUNTERNET • AGORA</span><span id="cPushD"></span></div><div class="push-body" id="cPushB"></div><div class="push-action">Toque para traçar rota no GPS →</div></div>
  <div class="screen-area">
    <div class="hunter-widget"><div class="widget-top"><div><div class="hunter-name" id="cNome"></div><div class="hunter-sub" id="cNivel"></div></div><div class="rank-pill" id="cRank"></div></div><div class="xp-bar-bg"><div class="xp-bar-fill" id="cXp"></div></div></div>
    <div class="app-grid">
      <div class="app-item" data-app="gps"><div class="app-icon"><img src="ui/app_gps.jpg"><div class="badge" id="bGps"></div></div><span class="app-label">GPS Portais</span></div>
      <div class="app-item" data-app="wanted"><div class="app-icon ic-wanted">☠️<div class="badge" id="bWanted"></div></div><span class="app-label">Procurados</span></div>
      <div class="app-item" data-app="status"><div class="app-icon"><img src="ui/app_status.jpg"><div class="badge" id="bStatus"></div></div><span class="app-label">Status</span></div>
      <div class="app-item" data-app="inv"><div class="app-icon"><img src="ui/app_mochila.jpg"></div><span class="app-label">Mochila</span></div>
      <div class="app-item" data-app="guild"><div class="app-icon"><img src="ui/app_guilda.jpg"><div class="badge" id="bGuild"></div></div><span class="app-label">Guilda</span></div>
    </div>
    <div class="dock"><div class="dock-icon" data-app="gps"><img src="ui/app_gps.jpg"></div><div class="dock-icon" data-app="wanted" style="background:linear-gradient(135deg,#7f1d1d,#ef4444);font-size:22px">☠️</div><div class="dock-icon" data-app="guild"><img src="ui/app_guilda.jpg"></div><div class="dock-icon" data-app="status"><img src="ui/app_status.jpg"></div><div class="dock-icon" data-app="inv"><img src="ui/app_mochila.jpg"></div></div>
  </div>
  <div class="app-window" id="app_status"><div class="app-header"><button class="back-btn">‹ Início</button><span class="app-title">Status do Caçador</span><span style="width:45px"></span></div><div class="app-content">
    <div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><div><strong id="stRank" style="font-size:18px;color:#fbbf24"></strong><div id="stLevel" style="font-size:12px;color:#94a3b8"></div></div><div style="text-align:right"><span style="font-size:12px;color:#38bdf8">Pontos livres</span><div id="stPts" style="font-size:20px;font-weight:800"></div></div></div>
      <div id="stVals" style="font-size:12px;color:#cbd5e1;margin-top:8px;line-height:1.6"></div><button class="btn" id="stVisual" style="margin-top:10px;background:#4338ca">🎭 Mudar aparência (rosto e máscara)</button></div>
    <div class="card" style="border-color:rgba(239,68,68,.4)"><div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:13px;color:#f87171">⚔️ Zona Externa (PvP / Crime)</strong><span id="stPerigo" style="font-size:11px;font-weight:700"></span></div><div class="danger-bg"><div class="danger-fill" id="stPerigoB"></div></div><p style="font-size:11px;color:#cbd5e1">Abater caçadores fora dos portais deixa seu nome vermelho (+10 de Perigo por abate). Se morrer com o nome vermelho, vai pra cadeia: 2 minutos por nível de perigo.</p></div>
    <div class="card" id="stExame" style="display:none;border-color:#f59e0b;background:rgba(245,158,11,.12)"><strong style="color:#fbbf24;font-size:13px">🏆 Medição de Poder disponível!</strong><p style="font-size:12px;color:#e2e8f0;margin:4px 0 8px" id="stExameT"></p><button class="btn btn-warn" id="stIr">Traçar rota até a Associação</button></div>
    <div class="card">${[['str', 'Força', 'mais dano no ataque'], ['agi', 'Agilidade', 'mais velocidade e crítico'], ['int', 'Inteligência', 'mais mana']].map(([k, n, d]) => `<div class="stat-row"><span>${n}: <strong id="v_${k}"></strong><br><small style="color:#64748b;font-size:10px">${d}</small></span><div class="stat-controls"><button data-s="${k}" data-n="1">+1</button><button data-s="${k}" data-n="5">+5</button><button data-s="${k}" data-n="10">+10</button></div></div>`).join('')}</div>
  </div></div>
  <div class="app-window" id="app_wanted"><div class="app-header"><button class="back-btn">‹ Início</button><span class="app-title">☠️ Mural de Procurados</span><span style="width:45px"></span></div><div class="app-content">
    <div id="wLoot"></div><div id="wLista" style="display:flex;flex-direction:column;gap:10px"></div>
  </div></div>
  <div class="app-window" id="app_gps"><div class="app-header"><button class="back-btn">‹ Início</button><span class="app-title">GPS & Radar de Portais</span><span style="width:45px"></span></div><div class="app-content">
    <div class="radar-box" id="radar"><div class="radar-varre"></div><div class="eu"></div></div>
    <div class="card" id="gpsInfo"></div>
  </div></div>
  <div class="app-window" id="app_inv"><div class="app-header"><button class="back-btn">‹ Início</button><span class="app-title">Mochila Espacial</span><span style="width:45px"></span></div><div class="app-content">
    <div class="card" style="display:flex;justify-content:space-between;font-size:13px"><span>💰 Moedas</span><strong id="invMoedas"></strong></div>
    <div class="inv-grid" id="invGrade"></div><div class="card" id="invDet"></div>
  </div></div>
  <div class="app-window" id="app_guild"><div class="app-header"><button class="back-btn">‹ Início</button><span class="app-title">Guilda & Contatos</span><span style="width:45px"></span></div><div class="app-content">
    <div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:14px;color:#34d399">🛡️ Guilda: Vanguarda</strong><span style="font-size:11px;color:#94a3b8">3 / 10 membros</span></div><div style="font-size:12px;color:#cbd5e1;margin-top:6px" id="gMembros"></div></div>
    <div class="chat-messages" id="chatBox"></div>
    <div class="chat-input-row"><input type="text" id="chatInput" placeholder="Mensagem para a guilda..."><button class="btn" style="width:auto;padding:8px 14px" id="chatEnv">Enviar</button></div>
  </div></div>
  <div class="home-indicator" id="cHome"></div></div></div>`;

  // ---------- abrir / fechar ----------
  let aberto = false, appAtual = null; const tap = (el, fn) => { el.addEventListener('click', e => { e.stopPropagation(); fn(e); }); };
  function escala() { const k = Math.min(1, (innerHeight * 0.96) / 740, (innerWidth * 0.96) / 360); $('cel').style.transform = `scale(${k})`; $('cel').style.margin = `${(740 * k - 740) / 2}px ${(360 * k - 360) / 2}px`; }
  function abre(app) { if (S.presoAte > Date.now()) { J.sistema('Você está preso. O celular foi confiscado.', true); return; } aberto = true; fundo.style.display = 'flex'; escala(); atualiza(); if (app) abreApp(app); J.bip(1200); }
  function fecha() { aberto = false; fundo.style.display = 'none'; fechaApps(); }
  function abreApp(id) { fechaApps(); appAtual = id; $('app_' + id).classList.add('active'); if (id === 'guild') { S.chatLido = S.chat.length; J.salva(); } atualiza(); }
  function fechaApps() { appAtual = null; fundo.querySelectorAll('.app-window').forEach(w => w.classList.remove('active')); }
  tap(btn, () => abre()); tap(fundo, e => { if (e.target === fundo) fecha(); }); tap($('cHome'), () => appAtual ? fechaApps() : fecha());
  fundo.querySelectorAll('[data-app]').forEach(el => tap(el, () => abreApp(el.dataset.app))); fundo.querySelectorAll('.back-btn').forEach(el => tap(el, fechaApps));
  ['touchstart', 'touchmove', 'mousedown', 'wheel'].forEach(ev => fundo.addEventListener(ev, e => e.stopPropagation(), { passive: true })); addEventListener('resize', () => aberto && escala());

  // ---------- dados do jogo ----------
  const dist = d => Math.round(Math.hypot(d.x - J.jog.g.position.x, d.z - J.jog.g.position.z));
  const corR = r => (J.RANKS[r] || {}).cor || '#ef4444';
  const naoVistos = () => J.POR.filter(p => !p.d.descoberto && !p.d.teste);
  let sel = null; // portal selecionado no radar
  function widget() { const cl = S.rank ? J.CL(S.rank) : null; const pk = S.perigo > 0; $('cNome').textContent = (S.nome && S.nome !== 'Caçador' ? S.nome + ' ' : '') + (pk ? '[PK - CRIMINOSO]' : '• Caçador'); $('cNome').classList.toggle('pk', pk); $('cOuro').textContent = '💰 ' + (S.moedas || 0).toLocaleString('pt-BR'); $('cNivel').textContent = `Nível ${S.nv} • ` + (S.perigo > 0 ? `Perigo: ${S.perigo}/100` : `XP ${Math.floor(S.xp).toLocaleString('pt-BR')} / ${J.xpPara(S.nv).toLocaleString('pt-BR')}`);
    $('cRank').textContent = 'RANK ' + (S.rank || '?'); $('cRank').style.background = cl ? `linear-gradient(135deg, ${cl[2]}, #0f172a 160%)` : '#64748b'; $('cXp').style.width = Math.min(100, S.xp / J.xpPara(S.nv) * 100) + '%'; }
  function badges() { const n = naoVistos().length, br = J.POR.some(p => p.d.estado === 'quebrado'); const bG = $('bGps'); bG.style.display = n || br ? 'flex' : 'none'; bG.textContent = br ? '!' : n;
    const nc = S.chat.length - (S.chatLido || 0); $('bGuild').style.display = nc > 0 ? 'flex' : 'none'; $('bGuild').textContent = nc;
    const pkN = window.__pk ? __pk.procurados().length : 0; $('bWanted').style.display = pkN ? 'flex' : 'none'; $('bWanted').textContent = pkN;
    const pts = S.pontos > 0 || S.giros > 0; $('bStatus').style.display = pts ? 'flex' : 'none'; $('bStatus').textContent = '!';
    const tot = (n || br ? 1 : 0) + (nc > 0 ? nc : 0); $('celBd').style.display = tot ? 'flex' : 'none'; $('celBd').textContent = br ? '!' : tot; }
  // notificação push: quebra de dungeon > portal não identificado mais perto
  function push() { const q = J.POR.filter(p => p.d.estado === 'quebrado').sort((a, b) => dist(a.d) - dist(b.d))[0], nv = naoVistos().sort((a, b) => dist(a.d) - dist(b.d))[0], p = q || nv; const el = $('cPush');
    if (!p || appAtual || S.pushFechado === p.d.id + p.d.estado) { el.style.display = 'none'; return; } el.style.display = 'block'; el.dataset.id = p.d.id;
    $('cPushT').textContent = q ? '🚨 EMERGÊNCIA HUNTERNET • AGORA' : '⚠️ ALERTA HUNTERNET • AGORA'; $('cPushD').textContent = dist(p.d) + 'm';
    $('cPushB').textContent = q ? `Quebra de dungeon de Classe ${p.d.rank}! Monstros estão destruindo a cidade.` : 'Fenda dimensional instável detectada perto de você!'; }
  tap($('cPush'), () => { const p = J.POR.find(p => String(p.d.id) === $('cPush').dataset.id); S.pushFechado = p ? p.d.id + p.d.estado : null; sel = p || null; abreApp('gps'); });
  // ---------- Status ----------
  function status() { const st = J.status(), cl = S.rank ? J.CL(S.rank) : null; $('stRank').textContent = 'RANK ' + (S.rank || '?'); $('stRank').style.color = cl ? cl[2] : '#94a3b8';
    $('stLevel').textContent = `Nível ${S.nv} (XP: ${Math.floor(S.xp).toLocaleString('pt-BR')}/${J.xpPara(S.nv).toLocaleString('pt-BR')})`; $('stPts').textContent = S.pontos;
    $('stVals').innerHTML = `❤️ Vida ${st.hp} · 🔷 Mana ${st.mp}<br>⚔️ Ataque ${Math.round(st.atk)} · 💨 Agilidade ${st.agi}` + (S.despertar ? '<br><b style="color:#e879f9">⚡ Despertar Duplo liberado</b>' : '');
    ['str', 'agi', 'int'].forEach(k => { $('v_' + k).textContent = S.attr[k]; }); fundo.querySelectorAll('.stat-controls button').forEach(b => { b.disabled = S.pontos < +b.dataset.n; });
    $('stPerigo').textContent = `Perigo: ${S.perigo || 0}/100`; $('stPerigo').style.color = S.perigo > 0 ? '#ef4444' : '#94a3b8'; $('stPerigoB').style.width = (S.perigo || 0) + '%';
    $('stExame').style.display = S.giros > 0 ? 'block' : 'none'; $('stExameT').textContent = `Você tem ${S.giros} tentativa(s) de medição de poder na Associação dos Caçadores. Sua classe muda seus atributos.`; }
  fundo.querySelectorAll('.stat-controls button').forEach(b => tap(b, () => { const n = +b.dataset.n; if (S.pontos < n) return; S.pontos -= n; S.attr[b.dataset.s] += n; J.salva(); J.bip(900); atualiza(); }));
  tap($('stVisual'), () => { fecha(); if (window.__criar) __criar.abre(false); });
  tap($('stIr'), () => { const [x, z] = J.portaAssoc(); J.guia(x, z); fecha(); J.sistema('Rota marcada até a <b>Associação dos Caçadores</b>.', false, '🧭 GPS'); });
  // ---------- GPS ----------
  const ALC = 320; // metros do centro até a borda do radar
  function radar() { const box = $('radar'); box.querySelectorAll('.beacon, .assoc').forEach(e => e.remove()); const q = J.jog.g.position;
    const pos = (x, z) => { let dx = (x - q.x) / ALC, dz = (z - q.z) / ALC; const d = Math.hypot(dx, dz); if (d > 0.46) { dx *= 0.46 / d; dz *= 0.46 / d; } return [50 + dx * 100, 50 + dz * 100]; };
    const [ax, az] = J.portaAssoc(), [px, py] = pos(ax, az); const a = document.createElement('div'); a.className = 'assoc'; a.style.cssText = `position:absolute;left:${px}%;top:${py}%;transform:translate(-50%,-50%);font-size:18px;z-index:2;cursor:pointer;filter:drop-shadow(0 0 4px #38bdf8)`; a.textContent = '🏛'; a.title = 'Associação dos Caçadores'; box.appendChild(a);
    tap(a, () => { sel = 'assoc'; info(); radarSel(); });
    if (window.__pk) __pk.procurados().forEach(n => { const [x, y] = pos(n.g.position.x, n.g.position.z), b = document.createElement('div'); b.className = 'pk-beacon'; b.style.left = x + '%'; b.style.top = y + '%'; b.textContent = '!'; tap(b, () => { sel = 'pk:' + n.id; info(); }); box.appendChild(b); });
    J.POR.forEach(p => { if (dist(p.d) < 60) p.d.descoberto = true; const [x, y] = pos(p.d.x, p.d.z), b = document.createElement('div'); const vis = p.d.descoberto || p.d.teste;
      b.className = 'beacon' + (vis ? ' discovered' : '') + (sel === p ? ' sel' : ''); b.style.left = x + '%'; b.style.top = y + '%';
      if (p.d.estado === 'quebrado') { b.style.background = '#ef4444'; b.textContent = '☠'; b.style.animation = 'celPulso .7s infinite'; } else if (vis) { b.style.background = corR(p.d.rank); b.style.color = corR(p.d.rank); b.textContent = p.d.rank; b.style.color = '#fff'; }
      tap(b, () => { sel = p; info(); radarSel(); }); b._p = p; box.appendChild(b); }); }
  function radarSel() { $('radar').querySelectorAll('.beacon').forEach(b => b.classList.toggle('sel', b._p === sel)); }
  function info() { const el = $('gpsInfo');
    if (sel === 'assoc') { const [x, z] = J.portaAssoc(); el.innerHTML = `<strong style="font-size:13px;color:#38bdf8">🏛 Associação dos Caçadores (${dist({ x, z })}m)</strong><p style="font-size:12px;color:#cbd5e1;margin:6px 0 10px">Medição de poder e classificação dos caçadores.</p><button class="btn" id="gRota">🧭 Traçar rota</button>`; tap($('gRota'), () => rota(x, z)); return; }
    if (typeof sel === 'string' && sel.startsWith('pk:') && window.__pk) { const n = __pk.NPC.find(n => n.id === sel.slice(3)); if (n && !n.morto) { el.innerHTML = `<strong style="font-size:13px;color:#ef4444">🎯 Procurado: ${n.nome} (Rank ${n.rank} • Nv.${n.nivel})</strong><p style="font-size:12px;color:#cbd5e1;margin:6px 0 10px">Localização: <b>${n.area}</b> (${dist(n.g.position)}m) • Perigo ${n.perigo}/100 • Recompensa <b style="color:#fde047">${n.recompensa.toLocaleString('pt-BR')} de ouro</b>.</p><button class="btn btn-danger" id="gRota">🎯 Rastrear e caçar</button>`; tap($('gRota'), () => { __pk.rastrear(n.id); fecha(); J.sistema(`Rastreando <b>${n.nome}</b>. Siga a seta.`, false, '🎯 PROCURADO'); }); return; } sel = null; }
    if (!sel || !J.POR.includes(sel)) { const n = naoVistos().length; el.innerHTML = `<strong style="font-size:13px;color:#f87171">📡 Radar ativo</strong><p style="font-size:12px;color:#cbd5e1;margin-top:6px">${n ? `${n} sinal(is) não identificado(s) na região. Toque num sinal pulsante pra revelar o nível do portal.` : 'Todos os portais da região estão identificados. Toque num portal pra traçar a rota.'}</p>`; return; }
    const d = sel.d, m = dist(d);
    if (d.estado === 'quebrado') { el.innerHTML = `<strong style="font-size:13px;color:#f87171">🚨 Quebra de Dungeon — Classe ${d.rank} (${m}m)</strong><p style="font-size:12px;color:#cbd5e1;margin:6px 0 10px">Os monstros saíram do portal. Vá até lá e elimine todos!</p><button class="btn btn-warn" id="gRota">🧭 Traçar rota</button>`; tap($('gRota'), () => rota(d.x, d.z)); return; }
    if (!d.descoberto && !d.teste) { el.innerHTML = `<strong style="font-size:13px;color:#f87171">🔴 Sinal não identificado (${m}m)</strong><p style="font-size:12px;color:#cbd5e1;margin:6px 0 10px">Ative o GPS pra revelar o nível do portal aos outros caçadores da guilda.</p><button class="btn btn-success" id="gAtiva">📡 Ativar GPS & Marcar Portal</button>`;
      tap($('gAtiva'), () => { d.descoberto = true; J.emite('marcado', d.rank); J.salva(); J.ganhaXp(50); J.bip(1300); falaGuilda('sis', `${S.nome || 'Você'} marcou um portal de Classe ${d.rank} a ${m}m.`); setTimeout(() => falaGuilda('Lucas', d.rank === 'S' || d.rank === 'A' ? `Classe ${d.rank}?! Esse é perigoso, vai com cuidado.` : `Valeu por marcar! Classe ${d.rank} dá pra fechar tranquilo.`), 1500); info(); radar(); }); return; }
    el.innerHTML = `<strong style="font-size:13px;color:${corR(d.rank)}">💀 Portal Classe ${d.rank}${d.teste ? ' — TESTE' : ''} (${m}m)</strong><p style="font-size:12px;color:#cbd5e1;margin:6px 0 10px">${d.teste ? 'Portal de teste: não quebra.' : 'Quebra de dungeon em <b>' + J.fmt(d.quebra - Date.now()) + '</b>.'}</p><button class="btn" id="gRota">🧭 Traçar rota</button>`; tap($('gRota'), () => rota(d.x, d.z)); }
  function rota(x, z) { J.guia(x, z); fecha(); J.sistema('Rota marcada no GPS. Siga a seta.', false, '🧭 GPS'); }
  // ---------- Procurados ----------
  function procurados() { const pk = window.__pk; if (!pk) return; const lo = $('wLoot'), q = J.jog.g.position;
    lo.innerHTML = pk.OURO.map((o, i) => { const s = Math.max(0, Math.ceil((o.protegidoAte - Date.now()) / 1000)), d = Math.round(Math.hypot(o.g.position.x - q.x, o.g.position.z - q.z)); return `<div class="loot-box"><strong style="font-size:13px;color:#fde047">💰 Recompensa caída no chão!</strong><p style="font-size:12px;color:#fef9c3;margin:4px 0 8px">${o.de} foi preso! <b>${o.valor.toLocaleString('pt-BR')}</b> de ouro caíram no chão a ${d}m. (${s ? `Protegido pra você por ${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : 'Proteção expirada! Qualquer caçador perto pode pegar!'})</p><button class="btn btn-warn" data-o="${i}">Ir pegar o dinheiro</button></div>`; }).join('');
    lo.querySelectorAll('[data-o]').forEach(b => tap(b, () => { const o = pk.OURO[+b.dataset.o]; if (o) { J.guiaObj(o.g.position); fecha(); J.sistema('Rota marcada até o ouro no chão.', false, '💰'); } }));
    const lista = pk.procurados(), el = $('wLista'); if (!lista.length) { el.innerHTML = '<div class="card"><p style="font-size:12px;color:#94a3b8">Nenhum criminoso PK ativo na região no momento.</p></div>'; return; }
    el.innerHTML = lista.map(n => `<div class="wanted-card"><div style="display:flex;justify-content:space-between;align-items:center"><strong style="color:#f87171;font-size:14px">☠️ ${n.nome}</strong><span style="background:#ef4444;color:#fff;font-size:10px;font-weight:800;padding:2px 7px;border-radius:8px">RANK ${n.rank} • Nv.${n.nivel}</span></div>
      <div style="font-size:11px;color:#cbd5e1;margin-top:4px">Periculosidade: <strong>${n.perigo}/100</strong> • Pena se preso: ${n.perigo / 10 * 2} min • ${dist(n.g.position)}m (${n.area})</div><div class="danger-bg"><div class="danger-fill" style="width:${n.perigo}%"></div></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><span style="font-size:12px;color:#fde047;font-weight:700">💰 ${n.recompensa.toLocaleString('pt-BR')} Ouro</span><div style="display:flex;gap:6px"><button class="btn" style="padding:6px 10px;width:auto" data-r="${n.id}">Rastrear GPS</button><button class="btn btn-danger" style="padding:6px 10px;width:auto" data-c="${n.id}">Caçar</button></div></div></div>`).join('');
    el.querySelectorAll('[data-r]').forEach(b => tap(b, () => { sel = 'pk:' + b.dataset.r; abreApp('gps'); }));
    el.querySelectorAll('[data-c]').forEach(b => tap(b, () => { const n = pk.rastrear(b.dataset.c); fecha(); if (n) J.sistema(`Caçando <b>${n.nome}</b>! Siga a seta e abata o alvo.`, true, '🎯 PROCURADO'); })); }
  // ---------- Mochila ----------
  const ITENS = { espadaGelo: ['⚔️', 'Espada de Gelo', '+60 de Ataque quando empunhada. Lâmina de gelo com corte azul.', 'equipar'], adaga: ['🗡️', 'Adaga de Presa', '+15 de Ataque (equipada) • Rank D'], pocao: ['🧪', 'Poção de Cura', 'Recupera toda a vida.', 'usar'], mana: ['💎', 'Pedra de Mana', 'Cristal extraído de portal. Recupera toda a mana.', 'usar'], chave: ['🗝️', 'Chave de Instância', 'Abre uma masmorra secreta (em breve).'], algema: ['⛓️', 'Algema Rúnica', 'Imobiliza um procurado PK a até 8 m por 6 segundos.', 'usar'], manto: ['🧥', 'Manto Sombrio', '+12 de Agilidade (equipado)'] };
  window.__celItens = ITENS; let itemSel = null;
  function mochila() { Object.entries(J.ARMAS).forEach(([id, A]) => { if (!ITENS[id]) ITENS[id] = [A.ic || '⚔️', A.nome, `+${A.atk} de Ataque quando empunhada.${A.tipo ? ' ' + A.tipo + ' da Loja da Associação.' : ''}`, 'equipar']; }); $('invMoedas').textContent = '💰 ' + (S.moedas || 0).toLocaleString('pt-BR'); const g = $('invGrade'); g.innerHTML = '';
    Object.entries(ITENS).forEach(([k, it]) => { const n = S.inv[k] || 0; if (!n) return; const d = document.createElement('div'); d.className = 'inv-slot'; if (S.equip === k || (it[3] === 'vestir' && window.__asas && __asas.vestido(k))) d.style.cssText = 'border-color:#7ee8ff;box-shadow:0 0 12px rgba(126,232,255,.7)'; d.innerHTML = `${it[0]}<span>${it[1].split(' ')[0]}</span>${n > 1 ? `<b>x${n}</b>` : ''}`; tap(d, () => { itemSel = k; detalhe(); }); g.appendChild(d); });
    for (let i = g.children.length; i < 6; i++) { const d = document.createElement('div'); d.className = 'inv-slot'; d.style.opacity = .4; d.innerHTML = '➕<span>Vazio</span>'; g.appendChild(d); } detalhe(); }
  function detalhe() { const el = $('invDet'), it = ITENS[itemSel]; if (!it || !S.inv[itemSel]) { el.innerHTML = '<strong style="font-size:13px;color:#a78bfa">Selecione um item</strong><p style="font-size:12px;color:#94a3b8;margin-top:4px">Toque em qualquer espaço da dimensão espacial pra inspecionar. Ao fechar portais você ganha poções e pedras de mana.</p>'; return; }
    el.innerHTML = `<strong style="font-size:13px;color:#a78bfa">${it[0]} ${it[1]}${S.inv[itemSel] > 1 ? ' x' + S.inv[itemSel] : ''}</strong><p style="font-size:12px;color:#e2e8f0;margin:4px 0 ${it[3] ? 10 : 0}px">${it[2]}</p>` + (it[3] ? `<button class="btn" id="iUsa" style="background:#7c3aed">${it[3] === 'equipar' ? (S.equip === itemSel ? 'Guardar na mochila' : 'Empunhar') : it[3] === 'vestir' ? (window.__asas && __asas.vestido(itemSel) ? 'Tirar' : 'Vestir') : 'Usar'}</button>` : '');
    if (it[3]) tap($('iUsa'), () => { const st = J.status(); if (it[3] === 'equipar') { const vai = S.equip === itemSel ? null : itemSel; J.equipaArma(vai); J.sistema(vai ? `Você empunhou a <b>${it[1]}</b>.` : `Você guardou a <b>${it[1]}</b>. Voltou pras adagas.`, false, '⚔️ ARMA'); J.bip(1100); setTimeout(mochila, 50); return; } if (it[3] === 'vestir') { const on = __asas.veste(itemSel); J.sistema(on ? `Você vestiu <b>${it[1]}</b>.` : `Você tirou <b>${it[1]}</b>.`, false, '🪽 VISUAL'); J.bip(1100); setTimeout(mochila, 50); return; } if (itemSel === 'algema') { const r = window.__pk ? __pk.algema() : ''; J.sistema(r, false, '⛓️ ALGEMA'); fecha(); return; } if (itemSel === 'pocao') J.jog.hp = st.hp; else J.jog.mp = st.mp; S.inv[itemSel]--; J.salva(); J.bip(1000); J.sistema(`Você usou <b>${it[1]}</b>.`, false, '🎒 MOCHILA'); mochila(); }); }
  // ---------- Guilda ----------
  function falaGuilda(quem, txt) { S.chat.push([quem, txt, Date.now()]); if (S.chat.length > 40) S.chat.splice(0, S.chat.length - 40); if (appAtual === 'guild' && aberto) S.chatLido = S.chat.length; J.salva(); atualiza(); }
  function chat() { const b = $('chatBox'); b.innerHTML = S.chat.map(([q, t]) => q === 'sis' ? `<div class="msg2 sis">${t}</div>` : `<div class="msg2${q === 'eu' ? ' me' : ''}"><strong>${q === 'eu' ? 'Você' : q}:</strong> ${t.replace(/</g, '&lt;')}</div>`).join(''); b.scrollTop = b.scrollHeight;
    $('gMembros').innerHTML = `🟢 ${S.nome || 'Você'} (Líder) • 🟢 Lucas (Tank) • ${new Date().getHours() % 2 ? '⚫' : '🟢'} Marina (Suporte)`; }
  const RESP = [() => 'Bora! Quer que eu vá junto no próximo portal?', () => `Você tá nível ${S.nv} já? Tá voando!`, () => S.rank ? `Caçador Classe ${S.rank} na guilda, que orgulho!` : 'Já fez a medição de poder na Associação?', () => { const p = J.POR.filter(p => p.d.estado === 'aberto' && !p.d.teste).sort((a, b) => dist(a.d) - dist(b.d))[0]; return p ? `Tem um portal Classe ${p.d.rank} a ${dist(p.d)}m de você.` : 'A cidade tá calma agora.'; }, () => 'Cuidado com as quebras de dungeon, hein.', () => `Levei umas poções, se precisar é só falar.`];
  function envia() { const i = $('chatInput'), t = i.value.trim(); if (!t) return; i.value = ''; falaGuilda('eu', t); setTimeout(() => falaGuilda(Math.random() < 0.5 ? 'Lucas' : 'Marina', RESP[Math.floor(Math.random() * RESP.length)]()), 1200 + Math.random() * 1500); }
  tap($('chatEnv'), envia); $('chatInput').addEventListener('keydown', e => { if (e.key === 'Enter') envia(); });
  if (!S.chat.some(c => c[1].includes('PK'))) S.chat.push(['Lucas', 'Cuidado perto do centro, tem procurados PK com recompensa alta no radar!', Date.now()]);
  if (!S.chat.length) { S.chat.push(['Lucas', 'Alguém viu o alerta do portal aqui perto?', Date.now()], ['Marina', 'Vi no GPS! Quem marcar primeiro ganha XP.', Date.now()]); }
  // a guilda comenta o que acontece na cidade
  J.EV.addEventListener('portal', e => { const d = e.detail; if (!d.teste) setTimeout(() => falaGuilda('Lucas', `Alerta da HunterNet: fenda nova a ${dist(d)}m de você! Alguém marca no GPS?`), 2500); });
  J.EV.addEventListener('crime', e => setTimeout(() => falaGuilda('Marina', `Você abateu ${e.detail} fora do portal?! Seu nome tá vermelho no radar, cuidado com os caçadores de recompensa!`), 1500));
  J.EV.addEventListener('quebra', e => falaGuilda('sis', `🚨 Quebra de dungeon de Classe ${e.detail.rank}! Todos os caçadores pra lá!`));
  J.EV.addEventListener('dgfim', e => setTimeout(() => falaGuilda('Marina', `Mandou bem fechando o portal Classe ${e.detail}! 👏`), 1500));
  J.EV.addEventListener('nivel', e => { if (e.detail % 5 === 0) falaGuilda('Lucas', `Nível ${e.detail}! Parabéns, líder!`); });
  // ---------- atualização ----------
  function atualiza() { widget(); badges(); push(); if (appAtual === 'status') status(); if (appAtual === 'gps') { radar(); info(); } if (appAtual === 'inv') mochila(); if (appAtual === 'wanted') procurados(); if (appAtual === 'guild') chat(); }
  setInterval(() => { const h = new Date(); $('cHora').textContent = h.getHours().toString().padStart(2, '0') + ':' + h.getMinutes().toString().padStart(2, '0'); badges(); if (aberto && appAtual !== 'guild') atualiza(); }, 1000);
  try { navigator.getBattery && navigator.getBattery().then(b => { const f = () => { $('cRede').textContent = '5G • ' + Math.round(b.level * 100) + '%'; }; f(); b.addEventListener('levelchange', f); }); } catch (e) {}
  window.__cel = { abre, fecha, abreApp };
})();
