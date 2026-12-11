// =====================================================================================
//  CRIAÇÃO DO PERSONAGEM — nome, corpo, rosto de adulto (POLYGON Adult Face Plates) e máscara (POLYGON Halloween Masks)
//  Aparece na primeira vez (conta nova). Depois dá pra abrir de novo pelo app Status do celular.
// =====================================================================================
(function () {
  const J = window.__jogo; if (!J) return; const S = J.S, $ = id => document.getElementById(id);
  const CORPOS = [['codigo', 'Original (código)'], ['Rogue_Hooded', 'Encapuzado'], ['Knight', 'Cavaleiro'], ['Barbarian', 'Bárbaro'], ['Mage', 'Maga'], ['Rogue', 'Ladina'], ['Ranger', 'Patrulheiro'], ['Druid', 'Druida'], ['Engineer', 'Engenheiro']];
  const PELES = ['#f2c9a8', '#f2b48e', '#e8b090', '#c88a60', '#9a6440', '#6a4028']; const CABC = ['#1c1a28', '#5a3a22', '#c89a4a', '#e8e0d0', '#c8402a', '#3a6aff', '#8a4aff', '#2ab87a']; const ROUPAS = ['#2c3e5e', '#1a1a22', '#8a1a2a', '#2a6a3a', '#6a4a2a', '#4a2a6a', '#c8c8d0', '#d87a1a'];
  const MASC_IC = { peste: '🐦', alpaca: '🦙', alpacaPirata: '🏴‍☠️', alpacaBruxa: '🧙', alpacaDiabo: '😈', alpacaAnjo: '😇', demonio: '👹', led: '💡', abobora: '🎃' };
  const css = document.createElement('style'); css.textContent = `
  body.criando #status, body.criando #msgs, body.criando #mm, body.criando #btnPortais, body.criando #celBtn, body.criando .bt, body.criando #missRast { display: none !important; }
  #criar { position: fixed; inset: 0; z-index: 25; display: none; pointer-events: none; font-family: system-ui; color: #e8f4ff; }
  #criar .pn { pointer-events: auto; position: absolute; right: 10px; top: 10px; bottom: 10px; width: min(48vw, 400px); overflow-y: auto; padding: 14px 14px 12px; }
  @media (orientation: portrait) { #criar .pn { left: 8px; right: 8px; top: auto; width: auto; height: 52vh; } }
  #criar h3 { margin: 0 0 6px !important; } #criar .tt { font-size: 12px; font-weight: 800; letter-spacing: 1px; color: #7ecfff; margin: 12px 0 6px; text-transform: uppercase; }
  #criar input { width: 100%; padding: 10px 12px; border-radius: 8px; border: 1px solid #3c5878; background: rgba(5,10,20,.7); color: #fff; font-size: 15px; font-weight: 700; user-select: text; -webkit-user-select: text; }
  #criar .gr { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
  #criar .op { border-radius: 10px; border: 1.5px solid #2e4868; background: rgba(20,32,52,.85); color: #e8f4ff; padding: 6px 3px; font-size: 11px; font-weight: 700; display: flex; flex-direction: column; align-items: center; gap: 3px; cursor: pointer; text-align: center; }
  #criar .op img { width: 52px; height: 52px; object-fit: cover; border-radius: 8px; } #criar .op .e { font-size: 26px; line-height: 34px; }
  #criar .op.sel { border-color: #ffd23c; box-shadow: 0 0 12px rgba(255,210,60,.6); background: rgba(60,48,12,.6); }
  #criar .pele { width: 34px; height: 34px; border-radius: 50%; border: 2px solid #0a1020; display: inline-block; margin-right: 6px; cursor: pointer; } #criar .pele.sel { outline: 3px solid #ffd23c; }
  #criar .ok { width: 100%; margin-top: 14px; padding: 13px; border: 0; border-radius: 8px; background: linear-gradient(180deg, #6a7aff, #3a2ad0); color: #fff; font-weight: 900; font-size: 16px; letter-spacing: 1px; }
  #criar .gir { pointer-events: auto; position: absolute; left: 12px; bottom: 14px; display: flex; gap: 8px; } #criar .gir button { width: 52px; height: 52px; border-radius: 50%; border: 1.5px solid #4a6a9a; background: rgba(10,16,30,.85); color: #fff; font-size: 22px; }
  @media (orientation: portrait) { #criar .gir { bottom: calc(52vh + 22px); } }`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'criar'; document.body.appendChild(el);
  ['touchstart', 'touchmove', 'mousedown', 'wheel', 'keydown'].forEach(e => el.addEventListener(e, ev => ev.stopPropagation(), { passive: true }));
  let V = null, fixo = null, primeira = false;
  function desenha() { el.innerHTML = `<div class="pn sis"><h3>${primeira ? 'CRIAR CAÇADOR' : 'APARÊNCIA'}</h3>
    <div class="tt">Nome</div><input id="cNomeIn" maxlength="16" value="${(V.nome || '').replace(/"/g, '')}" placeholder="Nome do caçador">
    <div class="tt">Corpo</div><div class="gr">${CORPOS.map(([k, n]) => `<div class="op${V.corpo === k ? ' sel' : ''}" data-corpo="${k}">${k === 'codigo' ? '<span class="e" style="font-size:34px;line-height:52px">🧍</span>' : `<img src="../icones/kk_${k}.png">`}${n}</div>`).join('')}</div>
    ${V.corpo === 'codigo' ? `<div class="tt">Cabelo</div><div class="gr">${LP_CABELOS.map(([k, n]) => `<div class="op${(V.cabelo || 'espetado') === k ? ' sel' : ''}" data-cab="${k}">${n}</div>`).join('')}</div>
      <div class="tt">Cor do cabelo</div><div>${CABC.map(c => `<span class="pele${(V.cabC || CABC[0]) === c ? ' sel' : ''}" data-cabc="${c}" style="background:${c}"></span>`).join('')}</div>
      <div class="tt">Cor da roupa</div><div>${ROUPAS.map(c => `<span class="pele${(V.roupa || ROUPAS[0]) === c ? ' sel' : ''}" data-roupa="${c}" style="background:${c}"></span>`).join('')}</div>
      <div class="tt">Cor da pele</div><div>${PELES.map(c => `<span class="pele${V.pele === c ? ' sel' : ''}" data-pele="${c}" style="background:${c}"></span>`).join('')}</div>` : ''}
    <div class="tt">Rosto de adulto</div><div class="gr"><div class="op${!V.rosto ? ' sel' : ''}" data-rosto=""><span class="e">🙂</span>Original</div>${Object.entries(J.ROSTOS).map(([k, r]) => `<div class="op${V.rosto === k ? ' sel' : ''}" data-rosto="${k}"><span class="e">${k === 'homem' ? '🧔' : '👩'}</span>${r[1]}</div>`).join('')}</div>
    ${V.rosto && V.corpo !== 'codigo' ? `<div class="tt">Cor da pele</div><div>${PELES.map(c => `<span class="pele${V.pele === c ? ' sel' : ''}" data-pele="${c}" style="background:${c}"></span>`).join('')}</div>` : ''}
    <div class="tt">Máscara</div><div class="gr"><div class="op${!V.mascara ? ' sel' : ''}" data-masc=""><span class="e">🚫</span>Nenhuma</div>${Object.entries(J.MASCARAS).map(([k, m]) => `<div class="op${V.mascara === k ? ' sel' : ''}" data-masc="${k}"><span class="e">${MASC_IC[k] || '🎭'}</span>${m[1]}</div>`).join('')}</div>
    <button class="ok" id="cOk">${primeira ? 'COMEÇAR A CAÇADA' : 'SALVAR'}</button></div>
    <div class="gir"><button id="gEsq">⟲</button><button id="gDir">⟳</button></div>`;
    $('cNomeIn').addEventListener('input', e => { V.nome = e.target.value; });
    el.querySelectorAll('[data-corpo]').forEach(b => b.addEventListener('click', async () => { V.corpo = b.dataset.corpo; desenha(); aplica(); await J.trocaCorpo(V.corpo); }));
    el.querySelectorAll('[data-rosto]').forEach(b => b.addEventListener('click', () => { V.rosto = b.dataset.rosto; if (V.rosto && !V.pele) V.pele = PELES[1]; aplica(); desenha(); }));
    el.querySelectorAll('[data-cab]').forEach(b => b.addEventListener('click', () => { V.cabelo = b.dataset.cab; aplica(); desenha(); }));
    el.querySelectorAll('[data-cabc]').forEach(b => b.addEventListener('click', () => { V.cabC = b.dataset.cabc; aplica(); desenha(); }));
    el.querySelectorAll('[data-roupa]').forEach(b => b.addEventListener('click', () => { V.roupa = b.dataset.roupa; aplica(); desenha(); }));
    el.querySelectorAll('[data-pele]').forEach(b => b.addEventListener('click', () => { V.pele = b.dataset.pele; aplica(); desenha(); }));
    el.querySelectorAll('[data-masc]').forEach(b => b.addEventListener('click', () => { V.mascara = b.dataset.masc; aplica(); desenha(); }));
    $('gEsq').addEventListener('click', () => { J.jog.ry += 0.6; }); $('gDir').addEventListener('click', () => { J.jog.ry -= 0.6; });
    $('cOk').addEventListener('click', fecha); }
  function aplica() { Object.assign(S.visual, { corpo: V.corpo, rosto: V.rosto, pele: V.pele, mascara: V.mascara, cabelo: V.cabelo, cabC: V.cabC, roupa: V.roupa }); J.salva(); J.recores(); J.vesteAcessorios(); }
  function abre(p) { primeira = !!p; V = Object.assign({ nome: S.nome === 'Caçador' ? '' : S.nome }, S.visual); fixo = J.jog.g.position.clone(); window.__criando = true; document.body.classList.add('criando'); el.style.display = 'block'; desenha(); }
  function fecha() { const n = (V.nome || '').trim(); S.nome = n || 'Caçador'; aplica(); S.criado = true; J.salva(); window.__criando = false; document.body.classList.remove('criando'); el.style.display = 'none';
    if (primeira) J.sistema(`Bem-vindo, <b>${S.nome}</b>! Fale com o <b>Instrutor Rafael</b> pra começar suas missões.`, false, '[ SISTEMA ]'); }
  (function trava() { requestAnimationFrame(trava); if (window.__criando && fixo) { J.jog.g.position.copy(fixo); } })();
  if (!S.criado) setTimeout(() => abre(true), 700);
  window.__criar = { abre };
})();
