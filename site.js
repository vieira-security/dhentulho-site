// Pedidos: montam a mensagem e abrem o WhatsApp (nada é enviado ou guardado pelo site)
const ZAP = '551122412410';
const hoje = new Date();
const minimo = [hoje.getFullYear(), hoje.getMonth() + 1, hoje.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

document.querySelectorAll('form[data-pedido]').forEach((form) => {
  form.elements.quando.min = minimo;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (nome) => (form.elements[nome] ? form.elements[nome].value.trim() : '');
    const linhas = ['Olá! Quero pedir uma caçamba de 4 m³.'];
    if (v('nome')) linhas.push('Nome: ' + v('nome'));
    linhas.push('Local da obra: ' + v('bairro'));
    if (v('tipo')) linhas.push('Contratante: ' + v('tipo'));
    if (v('quando')) linhas.push('Para: ' + v('quando').split('-').reverse().join('/'));
    if (v('obs')) linhas.push('Material: ' + v('obs'));
    const url = 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(linhas.join('\n'));
    window.open(url, '_blank', 'noopener');
    const link = Object.assign(document.createElement('a'), { href: url, textContent: 'abra o pedido por aqui' });
    form.querySelector('.recado').replaceChildren('Se o WhatsApp não abriu, ', link, ' ou ligue para (11) 2241-2410.');
  });
});

// Menu mais baixo ao rolar
const rolar = () => document.documentElement.classList.toggle('rolou', scrollY > 24);
addEventListener('scroll', rolar, { passive: true });
rolar();

// A mão com o celular sobe ao rolar para baixo (e desce ao voltar)
const mao = document.querySelector('.mao');
if (mao && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const img = mao.firstElementChild;
  let y = 1, quadro = 0;
  const destino = () => {
    const topo = mao.getBoundingClientRect().top / innerHeight;
    return Math.min(1, Math.max(0, (topo - .35) / .6));
  };
  const passo = () => {
    const d = destino() - y;
    y = Math.abs(d) < .002 ? destino() : y + d * .12;
    img.style.transform = 'translateY(' + (y * 85).toFixed(2) + '%)';
    quadro = Math.abs(d) < .002 ? 0 : requestAnimationFrame(passo);
  };
  const pedir = () => { if (!quadro) quadro = requestAnimationFrame(passo); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  pedir();
}

// Carrossel sem fim: há cópias das fotos nas duas pontas; ao chegar numa cópia,
// a posição volta para a foto original, que está idêntica na tela.
// Passa sozinho até a pessoa assumir o controle.
document.querySelectorAll('.carrossel').forEach((caixa) => {
  const COPIAS = 3;
  const trilho = caixa.querySelector('.trilho');
  const originais = [...trilho.children];
  const n = originais.length;
  const copia = (f) => {
    const c = f.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.querySelector('a').tabIndex = -1;
    return c;
  };
  trilho.prepend(...originais.slice(-COPIAS).map(copia));
  trilho.append(...originais.slice(0, COPIAS).map(copia));
  const fotos = [...trilho.children];
  const pausa = caixa.querySelector('.pausa');
  const conta = caixa.querySelector('.conta');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let atual = COPIAS, quadro = 0, espera = 0, tocando = !calmo, visivel = false, parado = false;

  const marcar = (i) => {
    atual = i;
    const foto = (i - COPIAS + n) % n;
    fotos.forEach((f, k) => f.classList.toggle('ativa', (k - COPIAS + n) % n === foto));
    conta.textContent = (foto + 1) + ' de ' + n;
    caixa.style.setProperty('--meia', fotos[i].offsetWidth / 2 + 'px');
  };
  const alvo = (i) => fotos[i].offsetLeft + fotos[i].offsetWidth / 2 - trilho.clientWidth / 2;
  const soltar = () => { cancelAnimationFrame(quadro); quadro = 0; trilho.style.scrollSnapType = ''; };
  // Devolve quantas posições andou ao trocar a cópia pela original
  const voltar = () => {
    const d = atual < COPIAS ? n : atual >= COPIAS + n ? -n : 0;
    if (d) {
      trilho.style.scrollSnapType = 'none';
      trilho.scrollLeft += alvo(atual + d) - alvo(atual);
      atual += d;
      trilho.style.scrollSnapType = '';
    }
    return d;
  };
  const ir = (i) => {
    soltar();
    i += voltar();
    marcar(i);
    if (calmo) { trilho.scrollLeft = alvo(i); voltar(); return; }
    trilho.style.scrollSnapType = 'none';
    const de = trilho.scrollLeft, inicio = performance.now();
    const passo = (t) => {
      const p = Math.min(1, Math.max(0, (t - inicio) / 900));
      const suave = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
      trilho.scrollLeft = de + (alvo(i) - de) * suave;
      if (p < 1) quadro = requestAnimationFrame(passo); else { soltar(); voltar(); }
    };
    quadro = requestAnimationFrame(passo);
  };
  const tocar = (sim) => { tocando = sim; caixa.classList.toggle('parado', !sim); pausa.setAttribute('aria-label', sim ? 'Pausar' : 'Reproduzir'); };

  caixa.querySelectorAll('.seta').forEach((b) => b.addEventListener('click', () => { tocar(false); ir(atual + Number(b.dataset.passo)); }));
  pausa.addEventListener('click', () => {
    tocar(!tocando);
    if (tocando) { parado = false; ir(atual + 1); }
  });
  pausa.hidden = calmo;
  // Arrastar com o dedo ou rolar de lado
  trilho.addEventListener('touchstart', () => { tocar(false); soltar(); clearTimeout(espera); }, { passive: true });
  trilho.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { tocar(false); soltar(); } }, { passive: true });
  trilho.addEventListener('scroll', () => {
    if (quadro) return;
    const d = fotos.map((f, i) => Math.abs(alvo(i) - trilho.scrollLeft));
    const perto = d.indexOf(Math.min(...d));
    if (perto !== atual) marcar(perto);
    clearTimeout(espera);
    espera = setTimeout(() => { if (!quadro) voltar(); }, 180);
  }, { passive: true });
  // Clique em foto vizinha traz ela para o centro; na do centro, amplia
  fotos.forEach((f, i) => {
    f.addEventListener('click', (e) => {
      tocar(false);
      if (i !== atual && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); ir(i); }
    }, true);
    f.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && i !== atual) { tocar(false); ir(i); } });
  });
  caixa.addEventListener('mouseenter', () => { parado = true; });
  caixa.addEventListener('mouseleave', () => { parado = false; });
  addEventListener('resize', () => { soltar(); marcar(atual); trilho.scrollLeft = alvo(atual); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      if (visivel) trilho.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    }, { threshold: .3 }).observe(caixa);
  }
  setInterval(() => {
    if (tocando && visivel && !parado && !document.hidden && !document.querySelector('dialog[open]')) ir(atual + 1);
  }, 4000);
  caixa.querySelector('.controles').hidden = false;
  caixa.classList.add('pronto');
  marcar(COPIAS);
  trilho.scrollLeft = alvo(COPIAS);
});

// Fotos ampliadas
const janela = document.getElementById('ampliada');
document.querySelectorAll('.foto').forEach((a) => a.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const img = janela.querySelector('img');
  img.src = a.href;
  img.alt = a.querySelector('img').alt;
  janela.showModal();
}));
janela.addEventListener('click', (e) => { if (e.target.tagName !== 'IMG') janela.close(); });

// Cada seção aparece uma única vez; o que já está na tela não é escondido
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const olho = new IntersectionObserver((itens) => itens.forEach((i) => {
    if (i.isIntersecting) { i.target.classList.add('visto'); olho.unobserve(i.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  document.documentElement.classList.add('anima');
  document.querySelectorAll('.surge').forEach((el) => olho.observe(el));
}
