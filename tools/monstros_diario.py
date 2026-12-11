# Todo dia o GitHub roda isto: pega os desenhos dos monstros que ainda não viraram 3D, manda pro Hunyuan3D (grátis no Hugging Face,
# a cota dá ~1-2 por dia), deixa o modelo leve pro celular e salva em modelos/monstros/<nome>.glb (o jogo carrega sozinho).
import os, sys, io, json, base64, struct, shutil, subprocess
from gradio_client import Client, handle_file
from PIL import Image
MONSTROS = [  # (desenho, arquivo no jogo)
    ('modelos/hunyuan/arte_1.webp', 'predador'), ('modelos/hunyuan/arte_2.webp', 'alien'), ('modelos/hunyuan/arte_3.webp', 'esqueleto'),
    ('modelos/hunyuan/arte_4.webp', 'rocha'), ('modelos/hunyuan/arte_5.webp', 'ciclope'), ('modelos/hunyuan/arte_6.webp', 'espirito'), ('modelos/hunyuan/arte_7.webp', 'mimico')]
MAX = int(os.environ.get('MAX', '2'))
token = os.environ.get('HF_TOKEN') or None
os.makedirs('modelos/monstros', exist_ok=True); os.makedirs('/tmp/hy', exist_ok=True)
falta = [(a, n) for a, n in MONSTROS if os.path.exists(a) and not os.path.exists(f'modelos/monstros/{n}.glb')]
print('faltam:', [n for _, n in falta])
if not falta: sys.exit(0)
hy = Client(os.environ.get('ESPACO_3D') or 'tencent/Hunyuan3D-2.1', token=token, verbose=False)
feitos = 0
for arte, nome in falta[:MAX]:
    try:
        r = hy.predict(image=handle_file(arte), steps=30, guidance_scale=5.0, seed=1234, octree_resolution=256, check_box_rembg=True, num_chunks=8000, randomize_seed=False, api_name='/generation_all')
        f = r[1]; f = f.get('path') if isinstance(f, dict) else f
        bruto = f'/tmp/hy/{nome}.glb'; shutil.copy(f, bruto)
        d = open(bruto, 'rb').read(); L = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + L]); im = j['images'][0]
        if 'uri' in im: b = base64.b64decode(im['uri'].split(',')[1])
        else: bv = j['bufferViews'][im['bufferView']]; o = 20 + L + 8 + bv.get('byteOffset', 0); b = d[o:o + bv['byteLength']]
        Image.open(io.BytesIO(b)).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(f'/tmp/hy/{nome}.jpg', quality=85)
        subprocess.run(['node', 'tools/simplifica.mjs', bruto, f'modelos/monstros/{nome}.glb', '9000', f'/tmp/hy/{nome}.jpg'], check=True)
        print('pronto:', nome); feitos += 1
    except Exception as e:
        print('ERRO', nome, e); break
print('feitos hoje:', feitos)
