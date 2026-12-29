// Cenas de "Como funciona", desenhadas em canvas. Cada cena é uma função do tempo t (0 a 1);
// em t = 1 ela mostra o quadro final, usado também para quem desativa animações.
const L = 480, A = 300, CHAO = 252;
const COR = { traco: '#25262c', ceu: '#dfebf0', longe: '#c5d8e0', perto: '#aac4cf', rua: '#8d9aa1', calcada: '#cfd6d9', bege: '#e6cb86', begeEsc: '#c9aa62', verm: '#e3191b', tijolo: '#c67a58', tijoloEsc: '#a95f41', concreto: '#d9dcdc', madeira: '#d8a869', branco: '#fff', petroleo: '#24495a' };
const lim = (v) => Math.min(1, Math.max(0, v));
const parte = (t, a, b) => lim((t - a) / (b - a));
const sai = (x) => 1 - (1 - x) ** 3;
const move = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const mola = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2);
const acaso = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

function forma(c, pts, cor, esp = 3) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  if (cor) { c.fillStyle = cor; c.fill(); }
  if (esp) { c.lineWidth = esp; c.strokeStyle = COR.traco; c.lineJoin = 'round'; c.stroke(); }
}
function caixa(c, x, y, w, h, r, cor, esp = 3) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (cor) { c.fillStyle = cor; c.fill(); }
  if (esp) { c.lineWidth = esp; c.strokeStyle = COR.traco; c.stroke(); }
}
function linha(c, x1, y1, x2, y2, cor, esp) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = cor; c.lineWidth = esp; c.lineCap = 'round'; c.stroke();
}

function cenario(c, desl = 0) {
  c.fillStyle = COR.ceu; c.fillRect(0, 0, L, A);
  c.fillStyle = '#f3f8fa';
  for (const [x, y, s] of [[70, 48, 1], [330, 34, 1.25], [590, 56, 0.9]]) {
    const cx = ((x - desl * 0.08 + 700) % 700) - 60;
    c.beginPath(); c.arc(cx, y, 13 * s, 0, 7); c.arc(cx + 17 * s, y - 7 * s, 17 * s, 0, 7); c.arc(cx + 37 * s, y, 13 * s, 0, 7); c.rect(cx, y, 37 * s, 13 * s); c.fill();
  }
  // serra ao fundo
  c.fillStyle = COR.longe; c.beginPath(); c.moveTo(0, CHAO);
  for (let x = 0; x <= L; x += 8) { const p = x + desl * 0.15; c.lineTo(x, 158 - 20 * Math.sin(p / 74) - 11 * Math.sin(p / 31 + 1)); }
  c.lineTo(L, CHAO); c.fill();
  // prédios
  const passo = 62, ini = Math.floor((desl * 0.4) / passo) - 1;
  for (let i = ini; i < ini + 11; i++) {
    const h = 52 + acaso(i) * 58, x = i * passo - desl * 0.4, w = 50;
    c.fillStyle = COR.perto; c.fillRect(x, CHAO - 14 - h, w, h);
    c.fillStyle = '#c9dce3';
    for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 19); b++) c.fillRect(x + 7 + a * 14, CHAO - 5 - h + b * 19, 8, 10);
  }
  c.fillStyle = COR.calcada; c.fillRect(0, CHAO - 16, L, 18);
  c.fillStyle = COR.rua; c.fillRect(0, CHAO, L, A - CHAO);
  c.fillStyle = '#737f86'; c.fillRect(0, CHAO, L, 3);
  c.fillStyle = '#e8edef';
  for (let x = -((desl % 80) + 80) % 80 - 80; x < L + 80; x += 80) c.fillRect(x, CHAO + 27, 42, 4);
}

// casa em obra: pilares de concreto, tijolo aparente e ferragem
function obra(c, x, base, w = 168) {
  const a = 72, laje = 11;
  for (let n = 0; n < 2; n++) {
    const y = base - (n + 1) * (a + laje) + laje;
    c.fillStyle = COR.tijolo; c.fillRect(x, y, w, a);
    c.fillStyle = COR.tijoloEsc;
    for (let j = 0; j * 9 < a; j++) { c.fillRect(x, y + j * 9, w, 1.2); for (let i = 0; i * 21 < w; i++) c.fillRect(x + i * 21 + (j % 2) * 10, y + j * 9, 1.2, 9); }
    const vaos = n ? [[0.14, 14, 0.28, 36], [0.58, 14, 0.28, 36]] : [[0.13, 16, 0.3, 56], [0.58, 16, 0.28, 32]];
    for (const [vx, vy, vw, vh] of vaos) caixa(c, x + vx * w, y + vy, vw * w, vh, 0, '#41525b', 2.5);
    c.lineWidth = 3; c.strokeStyle = COR.traco; c.strokeRect(x, y, w, a);
    for (const p of [0, 0.485, 1]) caixa(c, x + p * w - 6, y, 12, a, 0, COR.concreto, 2.5);
    caixa(c, x - 11, y - laje, w + 22, laje, 1, COR.concreto, 3);
  }
  const topo = base - 2 * (a + laje);
  for (const p of [0, 0.485, 1]) for (const d of [-4, 4]) linha(c, x + p * w + d, topo, x + p * w + d, topo - 17, COR.traco, 2);
}

function pedaco(c, tipo, x, y, ang, s = 1) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  if (tipo === 0) { caixa(c, -13, -7, 26, 14, 1, COR.tijolo, 2.4); linha(c, -5, -2, -5, 2, COR.tijoloEsc, 2.4); linha(c, 5, -2, 5, 2, COR.tijoloEsc, 2.4); }
  else if (tipo === 1) forma(c, [[-13, -3], [-5, -11], [9, -9], [14, 2], [5, 10], [-9, 8]], COR.concreto, 2.4);
  else if (tipo === 2) { caixa(c, -27, -4, 54, 8, 1, COR.madeira, 2.4); linha(c, -17, 0, 6, 0, '#b98748', 1.4); }
  else forma(c, [[-10, -8], [10, -5], [6, 9], [-7, 7]], '#eef1f1', 2.4);
  c.restore();
}

function letreiro(c, txt, x, y, tam) {
  c.font = `700 ${tam}px Hanken, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = tam * 0.24; c.strokeStyle = COR.traco; c.strokeText(txt, x, y); c.fillStyle = COR.verm; c.fillText(txt, x, y);
}

// caminhão do logo; x é a borda esquerda, k a escala, giro o ângulo das rodas
function caminhao(c, img, x, k, giro, pulo = 0) {
  const oy = CHAO + 6 - 866 * k + pulo, X = (v) => x + (v - 20) * k, Y = (v) => oy + v * k;
  c.fillStyle = 'rgb(25 35 42 / .22)'; c.beginPath(); c.ellipse(x + 735 * k, CHAO + 8, 710 * k, 7, 0, 0, 7); c.fill();
  c.drawImage(img.caminhao, x, Y(140), 1470 * k, 740 * k);
  for (const [rx, ry] of [[466, 745], [986, 742], [1247, 742]]) {
    c.save(); c.translate(X(rx), Y(ry) - pulo); c.rotate(giro);
    c.fillStyle = '#d6d8da'; c.beginPath(); c.arc(0, 0, 71 * k, 0, 7); c.fill();
    c.fillStyle = COR.traco; c.beginPath(); c.arc(0, 0, 30 * k, 0, 7); c.fill();
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.cos(i * 1.2566) * 50 * k, Math.sin(i * 1.2566) * 50 * k, 9 * k, 0, 7); c.fill(); }
    c.restore();
  }
  return { X, Y };
}
// braço do poliguindaste: devolve a ponta, de onde saem as correntes
function braco(c, px, py, ang, comp) {
  const tx = px + Math.cos(ang) * comp, ty = py + Math.sin(ang) * comp;
  linha(c, px, py, tx, ty, COR.traco, 11); linha(c, px, py, tx, ty, '#4b5560', 5);
  for (const [x, y, r] of [[px, py, 8], [tx, ty, 6]]) { c.fillStyle = COR.traco; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#d6d8da'; c.beginPath(); c.arc(x, y, r * 0.4, 0, 7); c.fill(); }
  return [tx, ty];
}
function correntes(c, tx, ty, x1, x2, y) {
  c.setLineDash([5, 3.5]); for (const x of [x1, x2]) linha(c, tx, ty, x, y, COR.traco, 2.6); c.setLineDash([]);
}
function poeira(c, x, y, t, abre = 1) {
  if (t <= 0 || t >= 1) return;
  c.fillStyle = `rgb(255 255 255 / ${0.85 * (1 - t)})`;
  for (let i = 0; i < 6; i++) { const d = i < 3 ? -1 : 1, n = i % 3; c.beginPath(); c.arc(x + d * abre * (62 + n * 9 + sai(t) * (16 + n * 9)), y - n * 5 * sai(t), 4 + 8 * sai(t) - n, 0, 7); c.fill(); }
}

function cenaPedido(c, img, t) {
  cenario(c); obra(c, 26, CHAO - 6);
  [[1, 40, 246, 0.3], [0, 70, 248, 0.1], [2, 108, 250, -0.08], [0, 134, 247, 0.4], [1, 165, 246, 1.2], [0, 90, 238, -0.3], [3, 122, 237, 0.4]].forEach((p) => pedaco(c, ...p));
  const sobe = (1 - sai(parte(t, 0, 0.18))) * 300;
  c.save(); c.translate(0, sobe);
  caixa(c, 238, 22, 206, 330, 26, COR.traco, 0); caixa(c, 247, 31, 188, 320, 18, '#eef3f5', 0);
  c.save(); c.beginPath(); c.roundRect(247, 31, 188, 320, 18); c.clip();
  c.fillStyle = COR.petroleo; c.fillRect(247, 31, 188, 46);
  c.fillStyle = COR.bege; c.beginPath(); c.arc(271, 54, 14, 0, 7); c.fill();
  c.font = '700 12px Hanken, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = COR.verm; c.fillText('D.H.', 271, 55);
  c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '600 17px Hanken, sans-serif'; c.fillText('D.H. Entulho', 293, 54);
  c.restore();
  const balao = (ini, x, y, w, h, cor, canto, dentro) => {
    const s = mola(parte(t, ini, ini + 0.13)); if (s <= 0) return;
    c.save(); c.translate(canto ? x + w : x, y + h); c.scale(s, s); c.translate(canto ? -x - w : -x, -y - h);
    c.beginPath(); c.roundRect(x, y, w, h, canto ? [13, 13, 3, 13] : [13, 13, 13, 3]); c.fillStyle = cor; c.fill(); dentro(); c.restore();
  };
  const txt = (s, x, y) => { c.font = '500 16px Hanken, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = COR.traco; c.fillText(s, x, y); };
  balao(0.22, 280, 88, 146, 50, '#cfe6d6', true, () => { txt('Preciso de uma', 291, 104); txt('caçamba', 291, 123); });
  if (t > 0.4 && t < 0.58) balao(0.4, 256, 148, 58, 30, '#fff', false, () => { for (let i = 0; i < 3; i++) { c.fillStyle = '#8b9aa2'; c.beginPath(); c.arc(272 + i * 13, 163 - 3.5 * Math.max(0, Math.sin(t * 90 - i)), 4, 0, 7); c.fill(); } });
  balao(0.58, 256, 148, 138, 50, '#fff', false, () => { txt('Certo! Onde', 267, 164); txt('fica a obra?', 267, 183); });
  balao(0.8, 318, 208, 108, 62, '#cfe6d6', true, () => {
    c.save(); c.beginPath(); c.roundRect(324, 214, 96, 50, 8); c.clip(); c.fillStyle = '#e4ebe2'; c.fillRect(324, 214, 96, 50);
    linha(c, 320, 252, 424, 226, '#fff', 8); linha(c, 350, 210, 368, 270, '#fff', 6); c.restore();
    const q = (1 - sai(parte(t, 0.88, 0.97))) * -22;
    c.fillStyle = COR.verm; c.beginPath(); c.arc(385, 230 + q, 9, Math.PI * 0.85, Math.PI * 2.15); c.lineTo(385, 248 + q); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(385, 230 + q, 3.4, 0, 7); c.fill();
  });
  c.restore();
}

function cenaColoca(c, img, t) {
  cenario(c); obra(c, 300, CHAO - 6, 150);
  const k = 0.172, chega = sai(parte(t, 0, 0.32)), x = 6 - (1 - chega) * 330;
  const g = move(parte(t, 0.36, 0.84)), pousa = parte(t, 0.84, 1);
  const pulo = t < 0.32 ? Math.sin(t * 95) * 0.7 : 0;
  const px = x + 1395 * k, py = CHAO + 6 - 866 * k + 606 * k, comp = 128;
  const w = 830 * k, h = 364 * k;
  const a0 = -2.12, a1 = -0.735, ang = a0 + (a1 - a0) * g;
  const { Y } = caminhao(c, img, x, k, (1 - chega) * -9, pulo);
  const tx = px + Math.cos(ang) * comp, ty = py + Math.sin(ang) * comp;
  const topo0 = Y(554) - h, topo1 = CHAO + 7 - h, c0 = topo0 - (py + Math.sin(a0) * comp), c1 = topo1 - (py + Math.sin(a1) * comp);
  const sy = ty + c0 + (c1 - c0) * g ** 1.6, sx = tx + Math.sin(g * Math.PI) * -7 + (pousa ? 0 : Math.sin(g * 11) * 2.5 * (1 - g) * Math.min(1, g * 8));
  c.fillStyle = `rgb(25 35 42 / ${0.24 * parte(g, 0.55, 1)})`; c.beginPath(); c.ellipse(sx, CHAO + 8, w * 0.36, 5, 0, 0, 7); c.fill();
  braco(c, px, py, ang, comp);
  c.drawImage(img.cacamba, sx - w / 2, sy, w, h);
  correntes(c, tx, ty, sx - w * 0.36, sx + w * 0.36, sy + h * 0.24);
  poeira(c, sx, CHAO + 4, pousa);
}

const FUNDO = [[132, 142], [348, 142], [328, 112], [152, 112]];
const PILHA = Array.from({ length: 34 }, (_, i) => {
  const camada = Math.floor(i / 9), col = (i * 4) % 9;
  return { tipo: [0, 1, 0, 2, 3, 0, 1][i % 7], x: 166 + col * 18.5 + acaso(i) * 9, y: camada === 3 ? 133 - acaso(i + 50) * 8 : 178 - camada * 17, a: (acaso(i + 90) - 0.5) * 2.2, ini: 0.1 + (i / 34) * 0.66 };
});
function cenaEnche(c, img, t) {
  cenario(c, 90); obra(c, 8, CHAO - 6, 140);
  c.fillStyle = 'rgb(25 35 42 / .24)'; c.beginPath(); c.ellipse(240, 263, 108, 8, 0, 0, 7); c.fill();
  forma(c, FUNDO, '#8f7844', 4);
  c.save(); c.beginPath(); c.moveTo(0, -40); c.lineTo(L, -40); c.lineTo(L, 142); c.lineTo(348, 142); c.lineTo(132, 142); c.lineTo(0, 142); c.closePath(); c.clip();
  // a carga sobe junto com os pedaços e para na borda
  const n = parte(t, 0.12, 0.84); c.save(); c.beginPath(); FUNDO.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip();
  c.fillStyle = '#a98a6a'; c.fillRect(130, 146 - 24 * n, 220, 50); c.restore();
  for (const p of PILHA) {
    const q = parte(t, p.ini, p.ini + 0.15); if (q <= 0) continue;
    const de = 292 + acaso(p.x) * 12, qx = Math.min(1, q * 1.1);
    pedaco(c, p.tipo, de + (p.x - de) * qx, 34 + (p.y - 34) * q * q, p.a + (1 - q) * 5, 0.86);
  }
  c.restore();
  // tubo coletor da obra
  for (let i = 0; i < 4; i++) { const x = 330 - i * 9, y = -22 + i * 19; forma(c, [[x - 23, y], [x + 21, y + 7], [x + 10, y + 27], [x - 23, y + 21]], i % 2 ? '#e8863a' : '#f09a4e', 3); }
  // frente da caçamba
  const treme = t > 0.12 && t < 0.88 ? Math.sin(t * 160) * 0.6 : 0;
  c.save(); c.translate(0, treme);
  forma(c, [[134, 168], [346, 168], [304, 258], [176, 258]], COR.bege, 5);
  forma(c, [[176, 240], [304, 240], [296, 255], [184, 255]], COR.begeEsc, 0);
  caixa(c, 122, 141, 236, 28, 3, COR.bege, 5);
  c.font = '700 20px Hanken, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = COR.traco; c.fillText('Entulho', 240, 156);
  letreiro(c, 'D.H.', 240, 208, 46); c.restore();
}

function cenaRetira(c, img, t) {
  const v = 1 - (1 - t) ** 2.2, desl = v * 640; cenario(c, -desl + 2000);
  const k = 0.235, x = 76 + (1 - sai(parte(t, 0, 0.42))) * 430, pulo = Math.sin(t * 120) * 1.1 * (1 - t);
  const { X, Y } = caminhao(c, img, x, k, -v * 42, pulo), w = 830 * k, h = 364 * k;
  const px = X(1405), py = Y(606), tx = X(1063) + 6, ty = Y(554) - h - 40;
  const sy = Y(554) - h;
  braco(c, px, py, Math.atan2(ty - py, tx - px), Math.hypot(tx - px, ty - py));
  c.drawImage(img.cacamba, X(650), sy, w, h);
  correntes(c, tx, ty, X(650) + w * 0.14, X(650) + w * 0.86, sy + h * 0.24);
  for (let i = 0; i < 5; i++) { const f = (t * 9 + i / 5) % 1, o = 0.7 * (1 - f) * (1 - t); if (o > 0.02) { c.fillStyle = `rgb(255 255 255 / ${o})`; c.beginPath(); c.arc(X(1480) + f * 60, CHAO - 12 - f * 16, 4 + f * 9, 0, 7); c.fill(); } }
}

const CENAS = [[cenaPedido, 4200], [cenaColoca, 4200], [cenaEnche, 4400], [cenaRetira, 4000]];
const carrega = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });

(async () => {
  const telas = [...document.querySelectorAll('.passos canvas')];
  const [cam, cac] = await Promise.all([carrega('img/arte-caminhao.webp'), carrega('img/arte-cacamba.webp'), document.fonts.load('700 20px Hanken')]);
  const img = { caminhao: cam, cacamba: cac }, parado = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver;
  const atores = telas.map((tela, i) => {
    const c = tela.getContext('2d'), [cena, dur] = CENAS[i]; let t = parado ? 1 : 0, quadro = 0;
    const pinta = () => { const e = tela.width / L; c.setTransform(e, 0, 0, e, 0, 0); c.clearRect(0, 0, L, A); cena(c, img, t); tela.dataset.t = t.toFixed(3); };
    const mede = () => { const w = Math.round(tela.clientWidth * Math.min(devicePixelRatio || 1, 2.5)); if (w && w !== tela.width) { tela.width = w; tela.height = Math.round((w * A) / L); } pinta(); };
    const toca = () => { if (quadro) return; const ini = performance.now(); const anda = (agora) => { t = lim((agora - ini) / dur); pinta(); quadro = t < 1 ? requestAnimationFrame(anda) : 0; }; quadro = requestAnimationFrame(anda); };
    new ResizeObserver(mede).observe(tela); mede();
    return { li: tela.closest('li'), toca, em: (v) => { t = v; pinta(); } };
  });
  if (parado) return;
  const vigia = new IntersectionObserver((vistos) => vistos.filter((v) => v.isIntersecting).forEach(({ target }, n) => {
    vigia.unobserve(target); const ator = atores.find((a) => a.li === target);
    setTimeout(() => { target.classList.add('entrou'); ator.toca(); }, n * 500);
  }), { threshold: 0.3 });
  atores.forEach((a) => { vigia.observe(a.li); a.li.addEventListener('pointerenter', () => { if (a.li.classList.contains('entrou')) a.toca(); }); });
})();
