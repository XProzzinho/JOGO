# Roda no GitHub Actions: manda a geração da interface pro Kaggle, espera e salva em cidade/ui_ia/
import os, sys, json, time, subprocess, glob, shutil, importlib.util
U = os.environ['KAGGLE_USERNAME'].strip(); SLUG = 'jogo-interface-ia'
spec = importlib.util.spec_from_file_location('ui', 'tools/ui_pecas.py'); ui = importlib.util.module_from_spec(spec); spec.loader.exec_module(ui)
so = [p for p in os.environ.get('PECAS', '').split() if p in ui.PECAS] or list(ui.PECAS)
def k(*a): r = subprocess.run(['kaggle', *a], capture_output=True, text=True); print('kaggle', ' '.join(a), '->', (r.stdout + r.stderr).strip()[-600:], flush=True); return r
os.makedirs('/tmp/k', exist_ok=True)
src = open('tools/kaggle_ui_kernel.py').read().replace('__PECAS__', json.dumps({n: ui.PECAS[n] for n in so})).replace('__ESTILO__', ui.ESTILO)
open('/tmp/k/script.py', 'w').write(src)
json.dump({'id': f'{U}/{SLUG}', 'title': SLUG, 'code_file': 'script.py', 'language': 'python', 'kernel_type': 'script', 'is_private': True, 'enable_gpu': True, 'enable_internet': True, 'dataset_sources': [], 'competition_sources': [], 'kernel_sources': []}, open('/tmp/k/kernel-metadata.json', 'w'))
if k('kernels', 'push', '-p', '/tmp/k').returncode: sys.exit('Kaggle recusou')
time.sleep(60); fim = time.time() + 100 * 60
while time.time() < fim:
    s = k('kernels', 'status', f'{U}/{SLUG}').stdout.lower()
    if 'complete' in s or 'error' in s or 'cancel' in s: break
    time.sleep(45)
os.makedirs('/tmp/kout', exist_ok=True); k('kernels', 'output', f'{U}/{SLUG}', '-p', '/tmp/kout')
for f in glob.glob('/tmp/kout/*.log'): print(open(f, errors='replace').read()[-3000:])
os.makedirs('cidade/ui_ia', exist_ok=True); n = 0
for f in glob.glob('/tmp/kout/*.png'): shutil.copy(f, 'cidade/ui_ia/'); n += 1
print('imagens:', n)
