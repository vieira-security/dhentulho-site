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
