// lê o GLB do Hunyuan, simplifica a malha (mantém UV e textura) e grava um GLB leve com normais
import fs from 'fs';
import { MeshoptSimplifier } from 'meshoptimizer/meshopt_simplifier.module.js'; // npm install meshoptimizer@0.21
const [entra, sai, alvo] = [process.argv[2], process.argv[3], +process.argv[4] || 9000];
const d = fs.readFileSync(entra); const jl = d.readUInt32LE(12); const j = JSON.parse(d.slice(20, 20 + jl).toString());
const binOff = 20 + jl + 8, bin = d.slice(binOff);
const acc = i => { const a = j.accessors[i], bv = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type]; const off = (bv.byteOffset || 0) + (a.byteOffset || 0);
  const T = a.componentType === 5126 ? Float32Array : a.componentType === 5125 ? Uint32Array : Uint16Array; const buf = bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + a.count * n * T.BYTES_PER_ELEMENT); return new T(buf); };
const pr = j.meshes[0].primitives[0]; const pos = acc(pr.attributes.POSITION), uv = acc(pr.attributes.TEXCOORD_0); let idx = acc(pr.indices); idx = Uint32Array.from(idx);
await MeshoptSimplifier.ready;
const [novo, erro] = MeshoptSimplifier.simplify(idx, pos, 3, alvo * 3, 0.02, ['LockBorder']);
console.log('triângulos', idx.length / 3, '->', novo.length / 3, 'erro', erro.toFixed(4));
// compacta os vértices usados
const mapa = new Int32Array(pos.length / 3).fill(-1); const P = [], U = []; const I = new Uint32Array(novo.length);
for (let k = 0; k < novo.length; k++) { const v = novo[k]; if (mapa[v] < 0) { mapa[v] = P.length / 3; P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); U.push(uv[v * 2], uv[v * 2 + 1]); } I[k] = mapa[v]; }
// normais suaves
const N = new Float32Array(P.length);
for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [I[k], I[k + 1], I[k + 2]]; const ax = P[b * 3] - P[a * 3], ay = P[b * 3 + 1] - P[a * 3 + 1], az = P[b * 3 + 2] - P[a * 3 + 2], bx = P[c * 3] - P[a * 3], by = P[c * 3 + 1] - P[a * 3 + 1], bz = P[c * 3 + 2] - P[a * 3 + 2];
  const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; for (const v of [a, b, c]) { N[v * 3] += nx; N[v * 3 + 1] += ny; N[v * 3 + 2] += nz; } }
for (let v = 0; v < N.length; v += 3) { const l = Math.hypot(N[v], N[v + 1], N[v + 2]) || 1; N[v] /= l; N[v + 1] /= l; N[v + 2] /= l; }
// imagem original
const im = j.images[0]; let png; if (im.bufferView !== undefined) { const bv = j.bufferViews[im.bufferView]; png = bin.slice(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength); } else png = Buffer.from(im.uri.split(',')[1], 'base64');
const mime = im.mimeType || (im.uri || '').slice(5, (im.uri || '').indexOf(';')) || 'image/png';
const tex = process.argv[5] ? fs.readFileSync(process.argv[5]) : png; const texMime = process.argv[5] ? 'image/jpeg' : mime;
const partes = [Buffer.from(new Float32Array(P).buffer), Buffer.from(N.buffer), Buffer.from(new Float32Array(U).buffer), Buffer.from(I.buffer), tex];
const pad = b => Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]); const pads = partes.map(pad); let o = 0; const bvs = pads.map((b, k) => { const r = { buffer: 0, byteOffset: o, byteLength: partes[k].length }; o += b.length; return r; });
let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let v = 0; v < P.length; v += 3) for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], P[v + c]); mx[c] = Math.max(mx[c], P[v + c]); }
const nv = P.length / 3; const G = { asset: { version: '2.0', generator: 'jogo-simplifica' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'monstro' }],
  meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, indices: 3, material: 0 }] }],
  materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 0.8 } }], textures: [{ source: 0, sampler: 0 }], samplers: [{ magFilter: 9729, minFilter: 9987 }], images: [{ bufferView: 4, mimeType: texMime }],
  accessors: [{ bufferView: 0, componentType: 5126, count: nv, type: 'VEC3', min: mn, max: mx }, { bufferView: 1, componentType: 5126, count: nv, type: 'VEC3' }, { bufferView: 2, componentType: 5126, count: nv, type: 'VEC2' }, { bufferView: 3, componentType: 5125, count: I.length, type: 'SCALAR' }],
  bufferViews: bvs, buffers: [{ byteLength: o }] };
let js = Buffer.from(JSON.stringify(G)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 0x20)]); const bb = Buffer.concat(pads);
const h = Buffer.alloc(12); h.writeUInt32LE(0x46546C67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(12 + 8 + js.length + 8 + bb.length, 8);
const c1 = Buffer.alloc(8); c1.writeUInt32LE(js.length, 0); c1.writeUInt32LE(0x4E4F534A, 4); const c2 = Buffer.alloc(8); c2.writeUInt32LE(bb.length, 0); c2.writeUInt32LE(0x004E4942, 4);
fs.writeFileSync(sai, Buffer.concat([h, c1, js, c2, bb])); console.log('salvo', sai, (fs.statSync(sai).size / 1024).toFixed(0), 'KB', 'vértices', nv, 'textura', texMime, tex.length);
