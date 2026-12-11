# Roda DENTRO do Kaggle (placa de vídeo grátis): desenho -> modelo 3D com textura (Hunyuan3D-2), um .glb por monstro.
import os, sys, subprocess, json, time, urllib.request, traceback
MONSTROS = json.loads('''__MONSTROS__''')
W = '/kaggle/working'
def sh(c):
    print('$', c, flush=True); r = subprocess.run(c, shell=True); print('-> código', r.returncode, flush=True); return r.returncode
t0 = time.time()
sh('nvidia-smi')
sh('cd /tmp && git clone --depth 1 https://github.com/Tencent/Hunyuan3D-2.git')
sh('cd /tmp/Hunyuan3D-2 && pip install -q -r requirements.txt && pip install -q -e .')
tex_ok = sh('cd /tmp/Hunyuan3D-2/hy3dgen/texgen/custom_rasterizer && pip install -q --no-build-isolation .') == 0
tex_ok = (sh('cd /tmp/Hunyuan3D-2/hy3dgen/texgen/differentiable_renderer && pip install -q --no-build-isolation .') == 0) and tex_ok
print('instalação pronta em', int(time.time() - t0), 's · textura:', tex_ok, flush=True)
sys.path.insert(0, '/tmp/Hunyuan3D-2')
import torch
from PIL import Image
from hy3dgen.rembg import BackgroundRemover
from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline, FaceReducer, FloaterRemover, DegenerateFaceRemover
rembg = BackgroundRemover()
forma = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained('tencent/Hunyuan3D-2mini', subfolder='hunyuan3d-dit-v2-mini', use_safetensors=True)
malhas = {}
for nome, url in MONSTROS:
    try:
        urllib.request.urlretrieve(url, f'/tmp/{nome}.webp'); img = Image.open(f'/tmp/{nome}.webp').convert('RGB'); img = rembg(img)
        img.save(f'{W}/{nome}_recorte.png')
        m = forma(image=img, num_inference_steps=30, octree_resolution=320, num_chunks=20000, generator=torch.manual_seed(1234), output_type='trimesh')[0]
        m = FloaterRemover()(m); m = DegenerateFaceRemover()(m); m = FaceReducer()(m, max_facenum=40000)
        m.export(f'{W}/{nome}_branco.glb'); malhas[nome] = (m, img); print('forma pronta:', nome, int(time.time() - t0), 's', flush=True)
    except Exception: traceback.print_exc()
del forma; torch.cuda.empty_cache()
if tex_ok and malhas:
    try:
        from hy3dgen.texgen import Hunyuan3DPaintPipeline
        pinta = Hunyuan3DPaintPipeline.from_pretrained('tencent/Hunyuan3D-2', subfolder='hunyuan3d-paint-v2-0-turbo')
        try: pinta.enable_model_cpu_offload()
        except Exception as e: print('sem offload:', e)
        for nome, (m, img) in malhas.items():
            try:
                mt = pinta(m, image=img); mt.export(f'{W}/{nome}.glb'); print('textura pronta:', nome, int(time.time() - t0), 's', flush=True); torch.cuda.empty_cache()
            except Exception: traceback.print_exc()
    except Exception: traceback.print_exc()
print('FIM', os.listdir(W), int(time.time() - t0), 's')
