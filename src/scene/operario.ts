// @ts-nocheck
// Operador com EPI: MESMO modelo do Laguna Twin (app/index.html, doc 94), trazido para o simulador em 07/12/2026 a
// pedido do Gilney, com as feições refeitas (olhos, nariz e boca). O código abaixo é o do twin; aqui só mudam o
// espaço de cor das texturas, a pose sentada (operarioSenta) e a junção de malhas (operarioCompacta).
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const OPK = {};
const T_ROSTO_F = () => OPK.rostoF;
const mnS = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function opLoft(S, N = 22) {   // S: [y, rx, rz, cz = 0] em y crescente. θ = 0 é a frente (+z); u = 0,5 na frente, emenda nas costas
  const R = S.length, pos = [], uv = [], idx = [], y0 = S[0][0], y1 = S[R - 1][0];
  S.forEach(([y, rx, rz, cz = 0]) => { for (let j = 0; j <= N; j++) { const t = -Math.PI + 2 * Math.PI * j / N; pos.push(rx * Math.sin(t), y, cz + rz * Math.cos(t)); uv.push(j / N, (y - y0) / (y1 - y0)); } });
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const cb = pos.length / 3; pos.push(0, y0, S[0][3] || 0); uv.push(.5, 0); const ct = cb + 1; pos.push(0, y1, S[R - 1][3] || 0); uv.push(.5, 1);
  for (let j = 0; j < N; j++) { idx.push(cb, j + 1, j); const a = (R - 1) * (N + 1) + j; idx.push(ct, a, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < R; i++) { const a = i * (N + 1), b = a + N, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }   // sem vinco na emenda
  return g;
}
function opKit() {   // geometrias, texturas e materiais: montados uma vez e usados pelos três operadores
  if (OPK.ok) return OPK; let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const tex = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const VM = "#b3231c", pano = (g, w, h, cor = VM) => { g.fillStyle = cor; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 28; i++) { g.fillStyle = rnd() < .55 ? "rgba(0,0,0,.07)" : "rgba(255,170,150,.06)"; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 4); }
    for (let i = 0; i < 14; i++) { const x = rnd() * w; const gr = g.createLinearGradient(x - 9, 0, x + 9, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(.5, "rgba(60,0,0,.10)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - 9, 0, 18, h); } };   // dobras do tecido
  const sujo = (g, x, y, r, a = .35) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(28,20,16," + a + ")"); gr.addColorStop(1, "rgba(28,20,16,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const cost = (g, x0, y0, x1, y1) => { g.save(); g.strokeStyle = "rgba(255,196,178,.6)"; g.lineWidth = 1; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore(); };
  const ret = (g, x, y, w, h, cor, borda) => { g.fillStyle = cor; g.fillRect(x, y, w, h); if (borda) { g.strokeStyle = borda; g.lineWidth = 1.5; g.strokeRect(x + .5, y + .5, w - 1, h - 1); } };
  const refl = (g, x, y, w, h) => { ret(g, x, y, w, h, "#e6eaec"); g.fillStyle = "rgba(110,120,128,.45)"; if (w > h) { g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); } else { g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h); }
    for (let i = 0; i < w * h / 60; i++) { g.fillStyle = "rgba(150,158,164,.25)"; g.fillRect(x + rnd() * w, y + rnd() * h, 2, 1); } };
  const bolso = (g, x, y, w, h) => { ret(g, x, y, w, h, "rgba(90,8,6,.30)"); g.strokeStyle = "rgba(70,5,4,.8)"; g.lineWidth = 1.5; g.strokeRect(x, y, w, h); cost(g, x + 3, y + h - 3, x + w - 3, y + h - 3); cost(g, x + 3, y + 3, x + 3, y + h - 3); cost(g, x + w - 3, y + 3, x + w - 3, y + h - 3);
    ret(g, x - 2, y - 2, w + 4, h * .3, "#a81f19", "rgba(70,5,4,.8)"); cost(g, x, y + h * .3 - 5, x + w, y + h * .3 - 5); g.fillStyle = "#3b0c0a"; g.beginPath(); g.arc(x + w / 2, y + h * .3 - 9, 2.4, 0, 7); g.fill(); };
  // tronco: 1024 × 512; frente em x = 512, costas na emenda; altura relativa ao quadril de −0,06 a 0,57 m
  const Y = h => (0.57 - h) / 0.63 * 512, T = {};
  T.tronco = tex(1024, 512, (g, w, h) => { pano(g, w, h);
    ret(g, 0, Y(.10), w, Y(.075) - Y(.10), "rgba(70,5,4,.45)"); cost(g, 0, Y(.10) + 2, w, Y(.10) + 2); cost(g, 0, Y(.075) - 2, w, Y(.075) - 2);                  // cós com elástico
    ret(g, 504, Y(.50), 16, Y(-.03) - Y(.50), "#a01d17"); g.fillStyle = "#2a2a2c"; g.fillRect(510, Y(.50), 4, Y(.0) - Y(.50)); cost(g, 505, Y(.50), 505, Y(-.03)); cost(g, 519, Y(.50), 519, Y(-.03));   // carcela e zíper
    [-1, 1].forEach(s => { const cx = 512 + s * 92; bolso(g, cx - 46, Y(.385), 92, Y(.27) - Y(.385));                                                           // bolsos do peito
      refl(g, cx + s * 22 - 17, Y(.512), 34, Y(.41) - Y(.512)); ret(g, (s < 0 ? 96 : 894), Y(.512), 34, Y(.33) - Y(.512), "#1d1f21");                              // alças: refletivas na frente, pretas nas costas
      bolso(g, (s < 0 ? 70 : 860), Y(.03), 94, 70); });                                                                                                           // bolsos de trás
    ret(g, 512 - 138, Y(.425), 92, 22, "#f1f3f4", "#9aa0a5"); g.fillStyle = "#1c1e20"; g.font = "700 12px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("LAGUNA STAR", 512 - 92, Y(.425) + 12);   // crachá
    ret(g, 512 + 74, Y(.44), 36, 36, "#f1f3f4", "#9aa0a5"); g.fillStyle = "#1c1e20"; g.font = "700 11px Arial"; g.fillText("NS-44", 512 + 92, Y(.44) + 19);                               // etiqueta no peito
    g.strokeStyle = "#e0822a"; g.lineWidth = 2.5; [0, 1024].forEach(x => g.strokeRect(x - 34, Y(.46), 68, Y(.40) - Y(.46)));                                      // etiqueta das costas
    [[430, 330, 60, .4], [600, 300, 50, .35], [520, 420, 70, .3], [380, 250, 40, .3], [650, 200, 34, .3], [120, 300, 60, .25], [900, 380, 50, .25], [470, 180, 30, .25]].forEach(a => sujo(g, ...a)); });
  T.pano = tex(256, 256, (g, w, h) => { pano(g, w, h); sujo(g, 90, 120, 50, .22); sujo(g, 190, 60, 36, .18); });
  T.coxa = tex(256, 256, (g, w, h) => { pano(g, w, h); ret(g, 70, 222, 116, 34, "#3a3b3c"); cost(g, 70, 224, 186, 224); sujo(g, 128, 120, 60, .3); sujo(g, 60, 190, 40, .25); });   // começo da joelheira, na frente
  T.canela = tex(256, 256, (g, w, h) => { pano(g, w, h); ret(g, 68, 0, 120, 118, "#3a3b3c", "#232425"); for (let i = 0; i < 500; i++) { g.fillStyle = rnd() < .5 ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.05)"; g.fillRect(68 + rnd() * 120, rnd() * 118, 2, 2); }
    cost(g, 72, 114, 184, 114); refl(g, 0, 160, w, 30); sujo(g, 128, 60, 44, .4); sujo(g, 150, 225, 46, .35); sujo(g, 40, 240, 40, .3); });                       // joelheira e faixa refletiva
  T.antebr = tex(256, 128, (g, w, h) => { pano(g, w, h); refl(g, 0, 22, w, 30); sujo(g, 128, 90, 40, .25); });
  T.luva = tex(128, 128, (g, w, h) => { g.fillStyle = "#30312e"; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = ["rgba(0,0,0,.22)", "rgba(95,86,70,.14)", "rgba(20,18,14,.25)"][i % 3]; const r = 1 + rnd() * 4; g.fillRect(rnd() * w, rnd() * h, r, r); } });
  // rosto: 1024 × 512 (desenhado em coordenadas de 512 × 256); frente em x = 256; altura de −0,115 (queixo) a 0,128 m em relação ao centro da cabeça.
  // Feições refeitas em 07/12/2026 (pedido do Gilney): olhos amendoados com pálpebra, íris e cílios; nariz com dorso, asas e narinas; boca com arco do cupido e lábio inferior.
  const fazRosto = fem => tex(1024, 512, (g, w, h) => { const CAB = fem ? "#2a1a12" : "#3a2c24"; g.scale(2, 2); w = 512; h = 256; const YF = y => (0.128 - y) / 0.243 * 256, PELE = "#c98f6c"; g.fillStyle = PELE; g.fillRect(0, 0, w, h); g.lineCap = "round"; g.lineJoin = "round";
    const lg = g.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, "rgba(255,220,190,.10)"); lg.addColorStop(.6, "rgba(0,0,0,0)"); lg.addColorStop(1, "rgba(90,45,30,.22)"); g.fillStyle = lg; g.fillRect(0, 0, w, h);
    const mancha = (x, y, rx, ry, cor) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, cor); gr.addColorStop(1, cor.replace(/[\d.]+\)$/, "0)")); g.fillStyle = gr; g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore(); };
    [-1, 1].forEach(s => { mancha(256 + s * 52, YF(-.02), 30, 22, "rgba(205,120,100,.14)"); mancha(256 + s * 70, YF(.0), 34, 60, "rgba(90,50,35,.20)"); });   // maçãs do rosto e sombra lateral
    [[0, 118], [394, 118]].forEach(([x, l]) => { const hb = fem ? h : YF(-.035); g.fillStyle = CAB; g.fillRect(x, 0, l, hb); for (let i = 0; i < (fem ? 620 : 260); i++) { g.fillStyle = fem ? "rgba(90,58,38,.35)" : "rgba(20,14,10,.5)"; g.fillRect(x + rnd() * l, rnd() * hb, 1, fem ? 9 : 3); } });   // cabelo curto atrás das orelhas
    g.fillStyle = CAB; g.fillRect(0, 0, w, YF(.095)); if (fem) [-1, 1].forEach(s => { g.beginPath(); g.moveTo(256 + s * 138, YF(.095)); g.quadraticCurveTo(256 + s * 96, YF(.075), 256 + s * 92, YF(-.03)); g.lineTo(256 + s * 138, YF(-.03)); g.closePath(); g.fill(); });   // cabelo: na mulher desce pelas têmporas
    if (!fem) for (let i = 0; i < 2600; i++) { const x = 130 + rnd() * 252, y = YF(-.02) + rnd() * (h - YF(-.02)), dx = Math.abs(x - 256), boca = y < YF(-.074) && dx < 28 && y > YF(-.036); if (y < YF(-.045) && dx < 52 && !boca) continue; g.fillStyle = "rgba(52,36,28," + (.22 + rnd() * .26) + ")"; g.fillRect(x, y, 1.1, 1.4); }   // barba por fazer
    [-1, 1].forEach(s => { const ex = 256 + s * 31, ey = YF(.012), ci = ex - s * 10.5, ce = ex + s * 11;                 // canto interno (junto ao nariz) e externo
      g.save(); g.translate(ex, ey); g.scale(1.32, 1.32); g.translate(-ex, -ey);                                          // olhos 30 % maiores
      mancha(ex, ey - 2, 17, 10, "rgba(80,45,32,.38)");                                                                  // sombra da órbita
      const olho = () => { g.beginPath(); g.moveTo(ci, ey + 1.2); g.quadraticCurveTo(ex - s * 2, ey - 6.6, ce, ey - .6); g.quadraticCurveTo(ex + s * 1, ey + 5.2, ci, ey + 1.2); g.closePath(); };
      g.save(); olho(); g.fillStyle = "#efe9e1"; g.fill(); g.clip();
      mancha(ci, ey + 1, 5, 4, "rgba(190,120,110,.55)"); const sg = g.createLinearGradient(0, ey - 6, 0, ey + 1); sg.addColorStop(0, "rgba(60,40,35,.55)"); sg.addColorStop(1, "rgba(60,40,35,0)"); g.fillStyle = sg; g.fillRect(ex - 14, ey - 7, 28, 8);   // sombra da pálpebra na esclera
      const ir = g.createRadialGradient(ex, ey - .4, .6, ex, ey - .4, 4.3); ir.addColorStop(0, "#7a4a22"); ir.addColorStop(.7, "#553116"); ir.addColorStop(1, "#22130a"); g.fillStyle = ir; g.beginPath(); g.arc(ex, ey - .4, 4.3, 0, 7); g.fill();
      g.fillStyle = "#0b0b0c"; g.beginPath(); g.arc(ex, ey - .4, 1.9, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(ex - 1.5, ey - 1.9, .95, 0, 7); g.fill(); g.restore();
      g.strokeStyle = "#1e1410"; g.lineWidth = fem ? 2.9 : 1.9; g.beginPath(); g.moveTo(ci, ey + 1.2); g.quadraticCurveTo(ex - s * 2, ey - 6.6, ce, ey - .6); g.stroke();                       // linha dos cílios de cima
      g.lineWidth = 1.1; g.beginPath(); g.moveTo(ce, ey - .6); g.lineTo(ce + s * 2.2, ey - 1.8); g.stroke();
      g.strokeStyle = "rgba(70,40,30,.55)"; g.lineWidth = .9; g.beginPath(); g.moveTo(ce, ey - .6); g.quadraticCurveTo(ex + s * 1, ey + 5.2, ci, ey + 1.2); g.stroke();              // pálpebra de baixo
      g.strokeStyle = "rgba(75,42,30,.6)"; g.lineWidth = 1.1; g.beginPath(); g.moveTo(ci + s * 1, ey - 3.2); g.quadraticCurveTo(ex - s * 1, ey - 10.2, ce + s * 1, ey - 3.6); g.stroke();   // dobra da pálpebra
      g.restore();
      const by = YF(.043); g.fillStyle = "#2c1f18"; g.beginPath(); g.moveTo(ex - s * 14, by + 3.2); g.quadraticCurveTo(ex - s * 3, by - (fem ? 5.4 : 4.2), ex + s * 15, by - .6); g.quadraticCurveTo(ex - s * 2, by + (fem ? -2.4 : .2), ex - s * 13, by + (fem ? 4.6 : 6)); g.closePath(); g.fill();   // sobrancelha afilada
      if (!fem) for (let i = 0; i < 46; i++) { const t = rnd(), x = ex - s * 14 + s * 28 * t, y = by + 3.4 - 5.4 * Math.sin(t * 2.2) + rnd() * 2.4; g.strokeStyle = "rgba(18,12,9,.55)"; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 2.6, y - 1.8); g.stroke(); }
      mancha(256 + s * 7, YF(-.008), 3.5, 11, "rgba(80,45,32,.13)");                                                       // sombra leve ao lado do dorso do nariz
      g.strokeStyle = "rgba(105,60,44,.55)"; g.lineWidth = 1; g.beginPath(); g.moveTo(256 + s * 7.2, YF(-.0362)); g.quadraticCurveTo(256 + s * 12.6, YF(-.0362), 256 + s * 11.6, YF(-.0275)); g.quadraticCurveTo(256 + s * 10.8, YF(-.022), 256 + s * 8.6, YF(-.0205)); g.stroke();   // contorno da asa do nariz
      g.fillStyle = "rgba(40,18,12,.85)"; g.beginPath(); g.ellipse(256 + s * 4.6, YF(-.0335), 2.6, 1.4, s * .3, 0, 7); g.fill(); });                                      // narinas
    mancha(256, YF(-.006), 2.6, 11, "rgba(255,230,205,.22)");                                                              // luz no dorso do nariz
    mancha(256, YF(-.0375), 8, 3, "rgba(70,38,28,.30)");                                                                   // sombra sob o nariz
    g.strokeStyle = "rgba(105,60,44,.45)"; g.lineWidth = 1; g.beginPath(); g.moveTo(256 - 2.2, YF(-.0362)); g.quadraticCurveTo(256, YF(-.0385), 256 + 2.2, YF(-.0362)); g.stroke();   // base da ponta, entre as narinas
    g.strokeStyle = "rgba(95,55,40,.2)"; g.lineWidth = 1; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(256 + s * 2.4, YF(-.040)); g.lineTo(256 + s * 3, YF(-.047)); g.stroke(); });   // filtro
    { const my = YF(-.053), L = 256 - 20, R = 256 + 20; g.save(); g.translate(256, my); g.scale(1.08, 1.2); g.translate(-256, -my);   // boca
      g.fillStyle = (fem ? "#a8483f" : "#96584a"); g.beginPath(); g.moveTo(L, my); g.quadraticCurveTo(256 - 11, my - 5.2, 256 - 3.5, my - 4.6); g.quadraticCurveTo(256, my - 2.9, 256 + 3.5, my - 4.6); g.quadraticCurveTo(256 + 11, my - 5.2, R, my); g.quadraticCurveTo(256, my + 1.7, L, my); g.closePath(); g.fill();   // lábio de cima, com arco do cupido
      g.fillStyle = (fem ? "#c25b50" : "#b06e5c"); g.beginPath(); g.moveTo(L + 1.5, my + .3); g.quadraticCurveTo(256, my + 1.9, R - 1.5, my + .3); g.quadraticCurveTo(256 + 10, my + 8.6, 256, my + 8.6); g.quadraticCurveTo(256 - 10, my + 8.6, L + 1.5, my + .3); g.closePath(); g.fill();   // lábio de baixo, mais cheio
      mancha(256, my + 4.4, 8, 2.4, "rgba(255,210,195,.38)");                                                              // brilho do lábio de baixo
      g.strokeStyle = "#4a2219"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L - 1, my + .3); g.quadraticCurveTo(256 - 9, my + 1.1, 256, my + .4); g.quadraticCurveTo(256 + 9, my + 1.1, R + 1, my + .3); g.stroke();   // linha entre os lábios
      [-1, 1].forEach(s => mancha(256 + s * 21.5, my + .6, 3.4, 3, "rgba(60,30,22,.5)"));                                   // cantos
      mancha(256, my + 12.5, 13, 3.6, "rgba(70,38,28,.36)"); g.restore(); }                                                             // sombra sob o lábio
    g.strokeStyle = "rgba(90,50,35,.26)"; g.lineWidth = 1; [0, 5].forEach(d => { g.beginPath(); g.moveTo(232, YF(.074) + d); g.quadraticCurveTo(256, YF(.074) + d - 1.5, 280, YF(.074) + d); g.stroke(); });   // rugas da testa
    if (!fem) { sujo(g, 262, YF(.06), 10, .14); } });
  T.rosto = fazRosto(false); T.rostoF = fazRosto(true);
  const ML = (map, extra) => new THREE.MeshLambertMaterial(Object.assign({map}, extra || {})), MC = c => new THREE.MeshLambertMaterial({color: c}), MP = (c, s) => new THREE.MeshPhongMaterial({color: c, shininess: s, specular: 0x666666});
  OPK.m = {tronco: ML(T.tronco), pano: ML(T.pano), pano2: ML(T.pano, {side: THREE.DoubleSide}), coxa: ML(T.coxa), canela: ML(T.canela), antebr: ML(T.antebr), luva: ML(T.luva), rosto: ML(T.rosto), pele: MC(0xc98f6c), nariz: MC(0xc38a67), cabelo: MC(0x2a1a12), elast: MC(0xb5201a), bota: MP(0x232323, 25), sola: MC(0x0e0e0e),
    cap: Object.assign(MP(0xf4f5f6, 90), {side: THREE.DoubleSide}), concha: MP(0x9ea3a7, 70), preto: MC(0x151515), verm: MC(0xb5201a), fio: MC(0x2a2c2e), bolso: MC(0x9a1c16)};
  const sph = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
  OPK.g = {
    tronco: opLoft([[-.05, .15, .108], [0, .184, .126], [.08, .162, .118], [.18, .166, .122, .006], [.30, .182, .128, .01], [.42, .192, .126, .006], [.50, .186, .112], [.545, .128, .09], [.57, .068, .064]], 28),
    coxa: opLoft([[-.44, .074, .078], [-.30, .083, .088], [-.12, .093, .1], [0, .088, .098], [.05, .058, .07]]),
    canela: opLoft([[-.42, .074, .08, .006], [-.36, .071, .076, .003], [-.2, .068, .073, -.006], [-.06, .072, .076], [0, .076, .08, .004], [.03, .07, .074]]),
    braco: opLoft([[-.3, .049, .051], [-.16, .055, .058], [-.04, .062, .064], [.03, .048, .05]], 16),
    antebr: opLoft([[-.25, .04, .042], [-.13, .047, .05], [-.02, .051, .053], [.02, .045, .047]], 16),
    cano: opLoft([[-.272, .043, .04], [-.25, .046, .048], [-.2, .05, .052], [-.12, .057, .059], [-.105, .06, .062], [-.1, .05, .052]], 16),
    cabeca: opLoft([[-.115, .034, .04, .022], [-.094, .06, .074, .014], [-.062, .072, .088, .009], [-.02, .078, .095, .004], [.022, .08, .098], [.052, .08, .098], [.086, .074, .092], [.114, .052, .066], [.128, .02, .026]], 28),
    pescoco: new THREE.CylinderGeometry(.05, .056, .1, 16),
    gola: new THREE.CylinderGeometry(.072, .1, .065, 20, 1, true, .42, Math.PI * 2 - .84),
    capacete: new THREE.LatheGeometry([[.001, .158], [.045, .153], [.08, .137], [.103, .11], [.114, .08], [.118, .05], [.134, .042], [.136, .036], [.116, .04]].map(p => new THREE.Vector2(p[0], p[1])), 36),
    pala: new THREE.CylinderGeometry(.092, .092, .007, 28, 1, false, -Math.PI / 2, Math.PI),
    nerv: [new THREE.TorusGeometry(.117, .007, 6, 28, Math.PI), new THREE.TorusGeometry(.109, .006, 6, 28, Math.PI)],
    concha: sph(.05, 18, 12), almof: new THREE.TorusGeometry(.036, .015, 8, 20), friso: new THREE.TorusGeometry(.046, .0035, 6, 24), fio: new THREE.CylinderGeometry(.0035, .0035, .075, 6), garra: new THREE.BoxGeometry(.016, .04, .034), pino: new THREE.CylinderGeometry(.009, .009, .01, 10),
    nariz: sph(.016), narizL: opLoft([[-.033, .0085, .004, -.004], [-.0285, .013, .0105, -.001], [-.0215, .0125, .0148, .001], [-.011, .0092, .0105, 0], [.0, .0075, .0068, -.001], [.011, .0062, .003, -.003]], 14), orelha: sph(.022, 10, 8), ombro: sph(.06), palma: sph(.045), f1: new THREE.CapsuleGeometry(.0105, .028, 3, 8), f2: new THREE.CapsuleGeometry(.0095, .022, 3, 8),
    sola: opLoft([[-.08, .05, .138, .044], [-.062, .055, .146, .044], [-.052, .053, .142, .044]], 20), bico: sph(.05), cano_b: opLoft([[-.06, .05, .062, -.004], [.0, .047, .056], [.05, .045, .052]], 14),
    bolsoL: new THREE.BoxGeometry(.03, .15, .13), abaL: new THREE.BoxGeometry(.036, .045, .136)};
  OPK.rostoF = T.rostoF; OPK.ok = true; return OPK;
}
/* Variante feminina (pedido do Gilney, 07/12/2026): mesma roupa e EPI; ombros mais estreitos, cintura marcada, busto, quadril mais largo,
   braços e pernas mais finos, 7 % mais baixa, cabelo comprido preso em rabo de cavalo, rosto sem barba, sobrancelhas finas, cílios e lábios marcados. */
function opKitF() {
  const K = opKit(); if (K.f) return K.f; const e = (S, k) => S.map(([y, rx, rz, cz = 0]) => [y, rx * k, rz * k, cz]);
  const g = Object.assign({}, K.g, {
    tronco: opLoft([[-.05, .156, .112], [0, .192, .13], [.07, .174, .12], [.17, .136, .1, .004], [.25, .146, .106, .012], [.32, .16, .122, .028], [.385, .164, .124, .028], [.44, .166, .108, .01], [.50, .162, .1], [.545, .112, .082], [.57, .06, .058]], 28),
    coxa: opLoft([[-.44, .064, .068], [-.30, .076, .081], [-.12, .095, .099], [0, .093, .1], [.05, .06, .07]]),
    canela: opLoft([[-.42, .064, .068, .006], [-.36, .06, .064, .003], [-.24, .063, .071, -.01], [-.08, .062, .066], [0, .066, .07, .004], [.03, .06, .064]]),
    braco: opLoft(e([[-.3, .049, .051], [-.16, .055, .058], [-.04, .062, .064], [.03, .048, .05]], .84), 16),
    antebr: opLoft(e([[-.25, .04, .042], [-.13, .047, .05], [-.02, .051, .053], [.02, .045, .047]], .86), 16),
    cano: opLoft(e([[-.272, .043, .04], [-.25, .046, .048], [-.2, .05, .052], [-.12, .057, .059], [-.105, .06, .062], [-.1, .05, .052]], .88), 16),
    ombro: new THREE.SphereGeometry(.051, 16, 12),
    rabo: opLoft([[-.3, .008, .008, -.012], [-.24, .024, .02, -.006], [-.14, .032, .027], [-.04, .03, .028], [0, .022, .022]], 12)});
  return K.f = {g, m: Object.assign({}, K.m, {rosto: new THREE.MeshLambertMaterial({map: T_ROSTO_F()})})};
}
export function operarioMonta(o, fem = false) {
  const ud = {}, pick = [];
  const K = fem ? opKitF() : opKit(), G = K.g, M = K.m, XO = fem ? .166 : .188, J = o.userData.J = {amp: 0, fase: 0, perna: [], braco: [], dedos: []};
  const grp = (pai, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); return g; };
  const m = (geo, mat, pai, x = 0, y = 0, z = 0, pk = false) => { const k = new THREE.Mesh(geo, mat); k.position.set(x, y, z); k.userData = ud; pai.add(k); if (pk) pick.push(k); return k; };
  [-1, 1].forEach(sx => {                                                             // pernas: quadril → joelho → tornozelo
    const quad = grp(o, sx * .088, .9, 0), joel = grp(quad, 0, -.42, 0), torn = grp(joel, 0, -.40, 0);
    m(G.coxa, M.coxa, quad, 0, 0, 0, true); m(G.bolsoL, M.bolso, quad, sx * .082, -.2, 0); m(G.abaL, M.verm, quad, sx * .083, -.135, 0);
    m(G.canela, M.canela, joel, 0, 0, 0, true);
    m(G.cano_b, M.bota, torn); m(G.sola, M.sola, torn); const b = m(G.bico, M.bota, torn, 0, -.036, .075); b.scale.set(1.06, .78, 1.75); const c = m(G.bico, M.bota, torn, 0, -.03, -.03); c.scale.set(1, .85, 1.2);
    J.perna.push({quad, joel, torn}); });
  const P = J.P = grp(o, 0, .9, 0);                                                    // tronco, braços e cabeça (inclinam juntos)
  m(G.tronco, M.tronco, P, 0, 0, 0, true); m(G.pescoco, M.pele, P, 0, .59, .004); m(G.gola, M.pano2, P, 0, .555, 0);
  [-1, 1].forEach(sx => { const l = m(new THREE.BoxGeometry(.06, .012, .075), M.verm, P, sx * .05, .545, .09); l.rotation.set(.55, sx * -.5, sx * .25); });   // lapelas da gola
  const H = J.H = grp(P, 0, .705, .006);                                               // cabeça
  m(G.cabeca, M.rosto, H, 0, 0, 0, true);
  if (fem) { o.scale.setScalar(.93); const rb = m(G.rabo, M.cabelo, H, 0, -.03, -.092); rb.rotation.x = .2; m(new THREE.TorusGeometry(.024, .008, 6, 14), M.elast, H, 0, -.034, -.094).rotation.x = Math.PI / 2 + .2; }   // rabo de cavalo, com elástico
  m(G.narizL, M.nariz, H, 0, 0, .0835);                                               // nariz: uma superfície só, do dorso (entre os olhos) à ponta, afinando para cima (ajuste de 07/12/2026)
  [-1, 1].forEach(sx => m(G.nariz, M.nariz, H, sx * .0118, -.0265, .0868).scale.set(.42, .36, .52));   // asas
  [-1, 1].forEach(sx => m(G.orelha, M.pele, H, sx * .08, 0, -.006).scale.set(.45, 1, .7));
  const cq = grp(H, 0, .024, -.004); cq.scale.set(1, 1, 1.12);                         // capacete
  m(G.capacete, M.cap, cq); const pl = m(G.pala, M.cap, cq, 0, .037, .085); pl.scale.set(1.25, 1, .62); pl.rotation.x = .1;
  const n0 = m(G.nerv[0], M.cap, cq, 0, .045, 0); n0.rotation.y = Math.PI / 2; n0.scale.y = .97;
  [-1, 1].forEach(sx => { const n = m(G.nerv[1], M.cap, cq, sx * .042, .045, 0); n.rotation.y = Math.PI / 2; n.scale.y = .97; });
  [-1, 1].forEach(sx => {                                                             // abafadores de ouvido presos ao capacete
    m(G.concha, M.concha, H, sx * .112, -.012, -.004).scale.set(.48, 1.18, .98); const a = m(G.almof, M.preto, H, sx * .09, -.012, -.004); a.rotation.y = Math.PI / 2; a.scale.set(1, 1.18, 1);
    const fr = m(G.friso, M.verm, H, sx * .098, -.012, -.004); fr.rotation.y = Math.PI / 2; fr.scale.set(1, 1.18, 1);
    m(G.pino, M.fio, H, sx * .137, -.012, -.004).rotation.z = Math.PI / 2; m(G.garra, M.fio, H, sx * .124, .08, -.004);
    [-.014, .014].forEach(dz => { const f = m(G.fio, M.fio, H, sx * .131, .04, -.004 + dz); f.rotation.z = sx * .12; }); });
  J.braco = [-1, 1].map(sx => {                                                        // braços: ombro → cotovelo → mão com dedos
    const omb = grp(P, sx * XO, .468, 0), cot = grp(omb, 0, -.29, 0), mao = grp(cot, 0, -.265, 0);
    m(G.ombro, M.pano, omb); m(G.braco, M.pano, omb, 0, 0, 0, true); m(G.antebr, M.antebr, cot); m(G.cano, M.luva, cot);
    m(G.palma, M.luva, mao, 0, -.045, .004).scale.set(.5, 1.15, .95);
    const ded = [-.03, -.01, .01, .03].map((dz, i) => { const a = grp(mao, 0, -.088 - (i === 0 ? .004 : 0), dz + .004), b = grp(a, 0, -.046, 0); m(G.f1, M.luva, a, 0, -.022, 0); m(G.f2, M.luva, b, 0, -.019, 0); return [a, b]; });
    const pg = grp(mao, sx * -.012, -.03, .042); pg.rotation.x = .9; m(G.f1, M.luva, pg, 0, -.022, 0).scale.set(1.2, 1, 1.2); m(G.f2, M.luva, grp(pg, 0, -.044, 0), 0, -.018, 0).scale.set(1.15, 1, 1.15);   // polegar
    return {sx, omb, cot, mao, ded}; });
  o.userData.bracos = J.braco.map(b => b.omb); operarioPose(o, 0);
}
const OPV = new THREE.Vector3();
export function operarioPose(o, w = 0, alca = null) {   // w: 0 = em pé, andando ou parado; 1 = pegando a alça da cunha. alca: grupo da alça deste operador (as mãos vão até ela)
  const J = o.userData.J; if (!J) return; const ag = performance.now(), dt = Math.min(.1, (ag - (J.t || ag)) / 1000); J.t = ag;
  const p = o.position, vx = p.x - (J.px === undefined ? p.x : J.px), vz = p.z - (J.pz === undefined ? p.z : J.pz), d = Math.hypot(vx, vz); J.px = p.x; J.pz = p.z;
  const vel = d / Math.max(dt, .004), anda = dt > 0 && vel > .12 && d < .8; J.amp += ((anda ? 1 : 0) - J.amp) * Math.min(1, dt * 9); if (anda) J.fase += d * 4.3; else J.fase += (Math.round(J.fase / Math.PI) * Math.PI - J.fase) * Math.min(1, dt * 8);   // passo de ~0,73 m
  let yaw = o.rotation.y; if (anda && w < .8) yaw = Math.atan2(vx, vz);                 // andando, olha para onde vai; parado ou na cunha, olha para a cunha
  if (J.yaw === undefined) J.yaw = yaw; J.yaw += Math.atan2(Math.sin(yaw - J.yaw), Math.cos(yaw - J.yaw)) * Math.min(1, dt * 9 + (dt ? 0 : 1)); o.rotation.y = J.yaw;
  let nd = .35; if (alca) { alca.getWorldPosition(OPV); nd = Math.max(0, Math.min(1, (o.position.y + 1.08 - OPV.y) / .46)); }   /* quanto precisa agachar e inclinar: 1 com a alça baixa (cunha na mesa), 0 com a cunha erguida */
  const s = Math.sin(J.fase) * J.amp, c = Math.cos(J.fase) * J.amp, a = w * (.1 + .5 * nd), dy = .82 * (1 - Math.cos(a)) + Math.abs(c) * .012;
  J.P.position.y = .9 - dy; J.P.rotation.x = w * (.08 + .45 * nd) + .04 * J.amp; J.P.rotation.y = -s * .1; J.H.rotation.x = -.1 * w; J.H.rotation.y = s * .08;
  J.perna.forEach((L, i) => { const sg = i ? 1 : -1, h = -a - sg * s * .36, k = 2 * a + Math.max(0, sg * c) * .6 + J.amp * .08; L.quad.position.y = .9 - dy; L.quad.rotation.x = h; L.joel.rotation.x = k; L.torn.rotation.x = -(h + k) * (1 - .35 * J.amp); });
  J.braco.forEach((B, i) => { const sg = i ? 1 : -1; B.omb.rotation.set(-J.P.rotation.x - .35 * w + sg * s * .4 * (1 - w), 0, B.sx * (.1 - .1 * w)); B.cot.rotation.x = -.14 - .5 * w - J.amp * .22 * (1 - w);
    const cv = .28 + .95 * w; B.ded.forEach(([f1, f2]) => { f1.rotation.z = -B.sx * cv; f2.rotation.z = -B.sx * cv * .9; }); });
  if (alca && w > .45) {   /* as duas mãos na alça (doc 109): ombro e cotovelo calculados para a palma chegar à barra de pega, uma mão de cada lado do centro */
    const kI = mnS((w - .45) / .55), L1 = .29, L2 = .325; alca.updateWorldMatrix(true, false); o.updateMatrixWorld(true);
    const T = [-.1, .1].map(dx => J.P.worldToLocal(alca.localToWorld(new THREE.Vector3(dx, 0, 0)))).sort((p, q) => p.x - q.x);
    J.braco.forEach((B, i) => { const d = T[B.sx < 0 ? 0 : 1].clone().sub(B.omb.position), dist = Math.max(.15, Math.min(L1 + L2 - .004, d.length())), phi = Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2))));
      const e0 = new THREE.Vector3(0, -L1 - L2 * Math.cos(phi), L2 * Math.sin(phi)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(e0, d.normalize());
      B.omb.quaternion.slerp(q, kI); B.cot.rotation.x += (-phi - B.cot.rotation.x) * kI; }); }
}

/** Pose sentada (baleeira): origem no assento, olhando para +z; mãos apoiadas nas coxas. */
export function operarioSenta(o) {
  const J = o.userData.J, hy = .1;
  J.P.position.y = hy; J.P.rotation.set(-.04, 0, 0); J.H.rotation.set(.04, 0, 0);
  J.perna.forEach(L => { L.quad.position.y = hy; L.quad.rotation.x = -1.52; L.joel.rotation.x = 1.5; L.torn.rotation.x = .02; });
  J.braco.forEach(B => { B.omb.rotation.set(-.32, 0, B.sx * .06); B.cot.rotation.x = -1.02; B.ded.forEach(([f1, f2]) => { f1.rotation.z = -B.sx * .5; f2.rotation.z = -B.sx * .45; }); });
}
/** Junta por material as malhas de um grupo (em coordenadas do próprio grupo). Devolve [geometria, material][]. */
export function operarioJunta(raiz) {
  raiz.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(raiz.matrixWorld).invert(), por = new Map();
  raiz.traverse(k => { if (!k.isMesh) return; const g = k.geometry.clone().toNonIndexed(); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, k.matrixWorld));
    Object.keys(g.attributes).forEach(a => { if (!["position", "normal", "uv"].includes(a)) g.deleteAttribute(a); }); (por.get(k.material) || por.set(k.material, []).get(k.material)).push(g); });
  return [...por].map(([mat, gs]) => [mergeGeometries(gs), mat]);
}
/** Para os que só andam: funde as partes rígidas (cabeça com capacete, botas e mãos) para desenhar menos malhas. */
export function operarioCompacta(o) {
  const J = o.userData.J, funde = grp => { const pares = operarioJunta(grp); [...grp.children].forEach(c => grp.remove(c)); pares.forEach(([g, m]) => grp.add(new THREE.Mesh(g, m))); };
  funde(J.H); J.perna.forEach(L => funde(L.torn)); J.braco.forEach(B => funde(B.mao));
}
