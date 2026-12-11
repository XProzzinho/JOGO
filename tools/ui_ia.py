# Gera as peças da interface com IA (FLUX.1-schnell no Hugging Face), no estilo da arte de referência.
import os, sys, json, time, urllib.request
TOKEN = os.environ['HF_TOKEN']; OUT = 'cidade/ui_ia'; os.makedirs(OUT, exist_ok=True)
URL = 'https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell'
ESTILO = ('dark fantasy mobile game UI asset, Solo Leveling style, ornate dark steel and polished silver metal, glowing cyan blue edge light, '
          'subtle purple magic glow, highly detailed, crisp, centered, isolated on pure black background, no text, no letters, no words')
PECAS = {
 'painel':  (1024, 1024, 'empty rectangular UI window frame, ornate silver filigree corners with small blue crystal gems, thin glowing blue border lines, empty dark navy interior'),
 'faixa':   (1536, 384,  'wide horizontal notification banner frame, sharp blue crystal spikes on both ends, dark steel capsule in the middle, empty center, glowing blue top and bottom edges'),
 'cartao':  (1024, 256,  'horizontal rectangular list item card, dark blue steel plate, thin glowing blue bevel border, empty, flat front view'),
 'medir':   (1024, 320,  'elongated hexagonal game button, glowing blue and violet energy plate with white lightning crackling around the edges, empty center'),
 'fechar':  (1024, 320,  'elongated hexagonal game button, dark brushed steel plate with silver beveled border, empty center'),
 'tubo':    (512, 1536,  'vertical ornate sword shaped measuring gauge, silver metal frame around an empty dark glass tube, golden gem on top, blue gem at the bottom, small tick marks on both sides'),
 'tubo_cheio': (512, 1536, 'vertical ornate sword shaped measuring gauge, silver metal frame around a glass tube filled with glowing energy, cyan at the bottom, violet in the middle, golden at the top, white lightning inside'),
 'atacar':  (768, 768,   'circular skill button icon, two crossed glowing swords inside a glowing violet and blue magic ring'),
 'sombra':  (768, 768,   'circular skill button icon, horned shadow demon silhouette with blue flames inside a glowing blue ring'),
 'portal':  (768, 768,   'circular button icon, glowing stone gate portal arch with swirling blue energy inside a glowing violet ring'),
 'dash':    (768, 768,   'circular skill button icon, fast blue wind speed lines and afterimage inside a glowing blue ring'),
 'erguer':  (768, 768,   'circular skill button icon, purple shadow soldier rising from the ground with violet smoke inside a glowing purple ring'),
 'corte':   (768, 768,   'circular skill button icon, crescent blue sword slash wave inside a glowing blue ring'),
 'emblema': (512, 512,   'empty circular badge emblem, metallic silver ring with eight compass spikes, glowing blue inner ring, empty dark center'),
}
from huggingface_hub import InferenceClient
MODELOS = [('black-forest-labs/FLUX.1-schnell', 'auto'), ('black-forest-labs/FLUX.1-dev', 'auto'), ('stabilityai/stable-diffusion-xl-base-1.0', 'auto')]
so = sys.argv[1:] or list(PECAS)
for nome in so:
    w, h, desc = PECAS[nome]; feito = False
    for modelo, prov in MODELOS:
        if feito: break
        try:
            cli = InferenceClient(provider=prov, api_key=TOKEN, timeout=120)
            img = cli.text_to_image(desc + ', ' + ESTILO, model=modelo, width=w, height=h, num_inference_steps=4 if 'schnell' in modelo else 28, seed=7)
            img.save(f'{OUT}/{nome}.png'); print('ok', nome, modelo, img.size, flush=True); feito = True
        except Exception as e: print('erro', nome, modelo, str(e)[:300], flush=True)
