# Roda no Kaggle (GPU): gera as peças da interface com SDXL
import subprocess, sys, json, os
subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'diffusers==0.31.0', 'transformers', 'accelerate', 'safetensors'], check=False)
import torch
from diffusers import StableDiffusionXLPipeline
PECAS = json.loads('''__PECAS__'''); ESTILO = '''__ESTILO__'''
NEG = 'text, letters, words, watermark, logo, signature, blurry, lowres, jpeg artifacts, photo, person, hands'
pipe = StableDiffusionXLPipeline.from_pretrained('stabilityai/stable-diffusion-xl-base-1.0', torch_dtype=torch.float16, variant='fp16', use_safetensors=True).to('cuda')
pipe.enable_vae_tiling()
for nome, (w, h, desc) in PECAS.items():
    w = int(w * 1.0) // 8 * 8; h = int(h * 1.0) // 8 * 8
    for seed in (7, 21, 42):
        try:
            img = pipe(prompt=desc + ', ' + ESTILO, negative_prompt=NEG, width=w, height=h, num_inference_steps=30, guidance_scale=7.0, generator=torch.Generator('cuda').manual_seed(seed)).images[0]
            img.save(f'/kaggle/working/{nome}_{seed}.png'); print('ok', nome, seed, flush=True)
        except Exception as e: print('erro', nome, seed, e, flush=True)
