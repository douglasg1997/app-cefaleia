// Nervos que o Z-Anatomy não traz. Desenhados pelo projeto como TRAJETO APROXIMADO,
// a partir de descrições anatômicas gerais. Precisam de revisão por um profissional de saúde.
// Cada ponto é [x, y, z] em metros, lado esquerdo (o direito é espelhado). z é a altura; y positivo é atrás.
const TRAJETOS = {
  "Greater occipital nerve": [
    [[.014,.085,1.575],[.017,.095,1.590],[.024,.096,1.610],[.031,.095,1.630],[.034,.088,1.650],[.031,.075,1.675],[.025,.055,1.695]],
    [[.031,.095,1.630],[.019,.095,1.648],[.014,.085,1.672],[.012,.068,1.692]],
    [[.034,.088,1.650],[.045,.074,1.660],[.051,.054,1.675]]
  ],
  "Lesser occipital nerve": [
    [[.044,.035,1.540],[.050,.043,1.562],[.054,.048,1.585],[.056,.050,1.605],[.055,.052,1.630],[.049,.052,1.655]]
  ],
  "Third occipital nerve": [
    [[.008,.070,1.540],[.009,.080,1.560],[.008,.090,1.578],[.010,.096,1.595],[.012,.098,1.610]]
  ],
  "Supraorbital nerve": [
    [[.024,-.084,1.622],[.025,-.088,1.640],[.028,-.085,1.660],[.030,-.072,1.682],[.032,-.050,1.700]],
    [[.028,-.085,1.660],[.040,-.070,1.678],[.046,-.050,1.690]]
  ],
  "Auriculotemporal nerve": [
    [[.050,-.004,1.562],[.060,-.010,1.578],[.066,-.010,1.600],[.068,-.010,1.622],[.067,-.012,1.645],[.062,-.014,1.668],[.052,-.015,1.688]],
    [[.067,-.012,1.645],[.066,.004,1.660],[.060,.016,1.676]]
  ]
};

const sub = (a, b) => a.map((v, i) => v - b[i]), soma = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const unit = a => { const t = Math.hypot(...a) || 1; return a.map(v => v / t); };
const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vetorial = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function suavizar(p) {
  const r = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      r.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
  }
  r.push(p[p.length - 1]); return r;
}

// Encosta o ponto logo por fora dos músculos e ossos, para o nervo não sumir dentro do modelo.
// Traça um raio do centro da cabeça e usa o triângulo mais externo que ele atravessa.
function encostar(p, perto) {
  const centro = [0, .015, Math.min(p[2], 1.6)], dir = unit(sub(p, centro));
  let fora = -1;
  for (const [a, e1, e2] of perto) {
    const h = vetorial(dir, e2), det = escalar(e1, h);
    if (Math.abs(det) < 1e-12) continue;
    const s = sub(centro, a), u = escalar(s, h) / det;
    if (u < 0 || u > 1) continue;
    const q = vetorial(s, e1), v = escalar(dir, q) / det;
    if (v < 0 || u + v > 1) continue;
    const t = escalar(e2, q) / det;
    // ignora superfícies muito distantes do ponto indicado (orelha, lado oposto)
    if (t > fora && Math.abs(t - Math.hypot(...sub(p, centro))) < .02) fora = t;
  }
  return fora > 0 ? soma(centro, dir, fora + .0013) : p;
}

function tubo(linha, raio, pos, nor, idx) {
  const lados = 6, base = pos.length / 3;
  linha.forEach((p, i) => {
    const eixo = unit(sub(linha[Math.min(linha.length - 1, i + 1)], linha[Math.max(0, i - 1)]));
    const u = unit(vetorial(eixo, Math.abs(eixo[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), w = vetorial(eixo, u);
    for (let k = 0; k < lados; k++) {
      const a = k / lados * Math.PI * 2, n = soma(u.map(v => v * Math.cos(a)), w, Math.sin(a));
      pos.push(...soma(p, n, raio)); nor.push(...n);
    }
    if (i) for (let k = 0; k < lados; k++) {
      const a = base + (i - 1) * lados + k, b = base + (i - 1) * lados + (k + 1) % lados;
      idx.push(a, b, a + lados, b, b + lados, a + lados);
    }
  });
}

// Acrescenta os nervos aos dados do modelo e devolve as novas peças.
export function nervosEsquema(pos, nor, idx, pecas) {
  const triangulos = [], ponto = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  for (const p of pecas) if ((p.camada === "musculos" || p.camada === "ossos") && !/tooth|canine|molar|incisor/i.test(p.n))
    for (let i = p.i0; i < p.i0 + p.ni; i += 3) {
      const a = ponto(idx[i]), b = ponto(idx[i + 1]), c = ponto(idx[i + 2]);
      triangulos.push([a, sub(b, a), sub(c, a)]);
    }
  const P = [], N = [], I = [], novas = [], v0 = pos.length / 3;
  for (const [nome, ramos] of Object.entries(TRAJETOS)) for (const [lado, s] of [["l", 1], ["r", -1]]) {
    const ini = P.length / 3, i0 = I.length;
    for (const ramo of ramos) {
      const guia = suavizar(ramo.map(([x, y, z]) => [x * s, y, z]));
      // só os triângulos próximos do ramo, para ser rápido no celular
      const perto = triangulos.filter(([a]) => guia.some((g, i) => !(i % 4) && Math.hypot(...sub(a, g)) < .035));
      const linha = guia.map(p => encostar(p, perto));
      // média com os vizinhos para tirar os degraus do relevo
      const lisa = linha.map((p, i) => i && i < linha.length - 1 ? p.map((v, j) => (linha[i - 1][j] + 2 * v + linha[i + 1][j]) / 4) : p);
      tubo(lisa, .0009, P, N, I);
    }
    novas.push({ n: `${nome}.${lado}`, camada: "nervos", esquema: true, v0: v0 + ini, nv: P.length / 3 - ini, i0: idx.length + i0, ni: I.length - i0 });
  }
  const juntar = (Tipo, a, b) => { const r = new Tipo(a.length + b.length); r.set(a); r.set(b, a.length); return r; };
  return { pos: juntar(Float32Array, pos, P), nor: juntar(Float32Array, nor, N), idx: juntar(Uint32Array, idx, I.map(i => i + v0)), pecas: pecas.concat(novas) };
}
