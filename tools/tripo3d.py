#!/usr/bin/env python3
"""Gera modelos 3D no Tripo (texto -> modelo .glb) pelo GitHub Actions.

Precisa do secret TRIPO_API_KEY (chave do https://platform.tripo3d.ai, começa com tsk_).
Entrada (variáveis de ambiente):
  PROMPT     texto do modelo
  NOME       nome do arquivo (sem extensão)
  NEGATIVO   o que NÃO pode ter (opcional)
  ESTILO     opcional: lowpoly | detalhado | normal
Saída: saida/<NOME>.glb e saida/<NOME>.webp (prévia) — o workflow copia pra modelos/tripo/.
Tenta a API nova (v3) e, se não der, a antiga (v2).
"""
import json, os, sys, time, urllib.request, urllib.error

KEY = os.environ.get('TRIPO_API_KEY', '').strip()
PROMPT = os.environ.get('PROMPT', '').strip()
NOME = ''.join(c if c.isalnum() or c in '-_' else '_' for c in os.environ.get('NOME', 'modelo').strip()) or 'modelo'
NEG = os.environ.get('NEGATIVO', '').strip()
ESTILO = os.environ.get('ESTILO', 'normal').strip().lower()
os.makedirs('saida', exist_ok=True)

if not KEY:
    sys.exit('❌ Falta o secret TRIPO_API_KEY no repositório (Settings → Secrets and variables → Actions).')
if not PROMPT:
    sys.exit('❌ Falta o texto do modelo (prompt).')


def chama(metodo, url, corpo=None):
    dados = json.dumps(corpo).encode() if corpo is not None else None
    req = urllib.request.Request(url, data=dados, method=metodo, headers={'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        txt = e.read().decode(errors='replace')
        raise RuntimeError(f'HTTP {e.code} em {url}: {txt[:600]}')


def baixa(url, destino):
    req = urllib.request.Request(url, headers={'User-Agent': 'jogo-tripo'})
    with urllib.request.urlopen(req, timeout=180) as r, open(destino, 'wb') as f:
        f.write(r.read())
    print('⬇️  salvo', destino, os.path.getsize(destino), 'bytes')


def espera(url_tarefa):
    t0 = time.time()
    while time.time() - t0 < 20 * 60:
        d = chama('GET', url_tarefa).get('data', {})
        st = d.get('status')
        print(f"  ⏳ {st} {d.get('progress', 0)}%", flush=True)
        if st == 'success':
            return d
        if st in ('failed', 'cancelled', 'banned', 'expired', 'unknown'):
            raise RuntimeError('tarefa terminou com status ' + str(st) + ': ' + json.dumps(d)[:600])
        time.sleep(5)
    raise RuntimeError('demorou demais (20 min)')


def acha_urls(saida):
    """pega a url do modelo e da prévia, seja qual for o formato da resposta"""
    modelo = previa = None
    for k in ('model_url', 'pbr_model', 'pbr_model_url', 'model', 'base_model'):
        v = saida.get(k)
        if isinstance(v, dict):
            v = v.get('url')
        if v and not modelo:
            modelo = v
    for k in ('rendered_image_url', 'rendered_image', 'generated_image'):
        v = saida.get(k)
        if isinstance(v, dict):
            v = v.get('url')
        if v and not previa:
            previa = v
    return modelo, previa


def v3():
    base = 'https://openapi.tripo3d.ai/v3'
    corpo = {'prompt': PROMPT[:1024], 'model': 'v3.1-20260211', 'texture': True, 'pbr': True, 'texture_quality': 'detailed' if ESTILO == 'detalhado' else 'standard'}
    if NEG:
        corpo['negative_prompt'] = NEG[:255]
    if ESTILO == 'lowpoly':
        corpo['smart_low_poly'] = True
        corpo['face_limit'] = 8000
    r = chama('POST', base + '/generation/text-to-model', corpo)
    tid = r['data']['task_id']
    print('🧩 tarefa v3', tid)
    return espera(f'{base}/tasks/{tid}')


def v2():
    base = 'https://api.tripo3d.ai/v2/openapi'
    corpo = {'type': 'text_to_model', 'prompt': PROMPT[:1024], 'texture': True, 'pbr': True}
    if NEG:
        corpo['negative_prompt'] = NEG[:255]
    if ESTILO == 'lowpoly':
        corpo['face_limit'] = 8000
    r = chama('POST', base + '/task', corpo)
    tid = r['data']['task_id']
    print('🧩 tarefa v2', tid)
    return espera(f'{base}/task/{tid}')


print('🎨 Tripo:', PROMPT)
dados = None
for nome, fn in (('v3', v3), ('v2', v2)):
    try:
        dados = fn()
        break
    except Exception as e:
        print(f'⚠️  API {nome} não deu certo: {e}')
if not dados:
    sys.exit('❌ Não consegui gerar o modelo no Tripo (veja os avisos acima: chave errada ou sem créditos?).')

modelo, previa = acha_urls(dados.get('output', {}) or {})
if not modelo:
    sys.exit('❌ O Tripo terminou mas não mandou o link do modelo: ' + json.dumps(dados)[:800])
baixa(modelo, f'saida/{NOME}.glb')
if previa:
    try:
        baixa(previa, f'saida/{NOME}.webp')
    except Exception as e:
        print('⚠️  prévia não baixou:', e)
json.dump({'prompt': PROMPT, 'negativo': NEG, 'estilo': ESTILO, 'tarefa': dados.get('task_id'), 'creditos': dados.get('credits_consumed')}, open(f'saida/{NOME}.json', 'w'), ensure_ascii=False, indent=1)
print('✅ pronto:', NOME)
