# Roda no GitHub Actions: manda o trabalho pro Kaggle, espera, baixa os modelos, deixa leves e salva em modelos/monstros/
import os, sys, json, time, subprocess, shutil, glob, io, struct, base64
from PIL import Image
U = os.environ['KAGGLE_USERNAME'].strip(); SLUG = 'jogo-monstros-3d'
RAW = 'https://raw.githubusercontent.com/XProzzinho/JOGO/main/modelos/hunyuan/'
TODOS = {'predador': 1, 'alien': 2, 'esqueleto': 3, 'rocha': 4, 'ciclope': 5, 'espirito': 6, 'mimico': 7}
quais = [q.strip() for q in os.environ.get('QUAIS', '').split(',') if q.strip() in TODOS] or [n for n in TODOS if not os.path.exists(f'modelos/monstros/{n}.glb')]
print('vou gerar:', quais)
if not quais: sys.exit(0)
def k(*a): r = subprocess.run(['kaggle', *a], capture_output=True, text=True); print('kaggle', ' '.join(a), '->', (r.stdout + r.stderr).strip()[-800:], flush=True); return r
os.makedirs('/tmp/k', exist_ok=True)
src = open('tools/kaggle_hunyuan.py').read().replace('__MONSTROS__', json.dumps([[n, RAW + f'arte_{TODOS[n]}.webp'] for n in quais]))
open('/tmp/k/script.py', 'w').write(src)
json.dump({'id': f'{U}/{SLUG}', 'title': SLUG, 'code_file': 'script.py', 'language': 'python', 'kernel_type': 'script', 'is_private': True, 'enable_gpu': True, 'enable_internet': True, 'dataset_sources': [], 'competition_sources': [], 'kernel_sources': []}, open('/tmp/k/kernel-metadata.json', 'w'))
r = k('kernels', 'push', '-p', '/tmp/k')
if r.returncode: sys.exit('❌ O Kaggle recusou (confira KAGGLE_USERNAME/KAGGLE_KEY e se o telefone está verificado pra liberar GPU e internet).')
time.sleep(60); fim = time.time() + 170 * 60
while time.time() < fim:
    s = k('kernels', 'status', f'{U}/{SLUG}').stdout.lower()
    if 'complete' in s or 'error' in s or 'cancel' in s: break
    time.sleep(90)
os.makedirs('/tmp/kout', exist_ok=True); k('kernels', 'output', f'{U}/{SLUG}', '-p', '/tmp/kout')
for f in glob.glob('/tmp/kout/*.log') + glob.glob('/tmp/kout/*.txt'):
    print('=== LOG', f); print(open(f, errors='replace').read()[-6000:])
print('arquivos:', os.listdir('/tmp/kout'))
os.makedirs('modelos/monstros', exist_ok=True); os.makedirs('modelos/kaggle', exist_ok=True); feitos = 0
for n in quais:
    for f in glob.glob(f'/tmp/kout/{n}_recorte.png') + glob.glob(f'/tmp/kout/{n}_branco.glb'): shutil.copy(f, 'modelos/kaggle/')
    g = f'/tmp/kout/{n}.glb'
    if not os.path.exists(g): print('sem textura:', n); continue
    try:
        d = open(g, 'rb').read(); L = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + L]); im = j['images'][0]
        if 'uri' in im: b = base64.b64decode(im['uri'].split(',')[1])
        else: bv = j['bufferViews'][im['bufferView']]; o = 20 + L + 8 + bv.get('byteOffset', 0); b = d[o:o + bv['byteLength']]
        Image.open(io.BytesIO(b)).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(f'/tmp/{n}.jpg', quality=85)
        subprocess.run(['node', 'tools/simplifica.mjs', g, f'modelos/monstros/{n}.glb', '9000', f'/tmp/{n}.jpg'], check=True); feitos += 1; print('✅', n)
    except Exception as e: print('ERRO ao simplificar', n, e)
print('feitos:', feitos, 'de', len(quais))
