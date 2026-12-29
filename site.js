// Pedido: monta a mensagem e abre o WhatsApp (nada é enviado ou guardado pelo site)
const ZAP = '551122412410';
const campo = (id) => document.getElementById(id).value.trim();
document.getElementById('form-pedido').addEventListener('submit', (e) => {
  e.preventDefault();
  const linhas = ['Olá! Quero pedir uma caçamba de 4 m³.', 'Nome: ' + campo('nome'), 'Local da obra: ' + campo('bairro'), 'Contratante: ' + campo('tipo')];
  if (campo('quando')) linhas.push('Para: ' + campo('quando').split('-').reverse().join('/'));
  if (campo('obs')) linhas.push('Material: ' + campo('obs'));
  const url = 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(linhas.join('\n'));
  window.open(url, '_blank', 'noopener');
  const recado = document.getElementById('recado');
  const link = Object.assign(document.createElement('a'), { href: url, textContent: 'abra o pedido por aqui' });
  recado.replaceChildren('Se o WhatsApp não abriu, ', link, ' ou ligue para (11) 2241-2410.');
});

// Como funciona: os cards entram em sequência; passar o mouse ou tocar repete a cena
const passos = document.querySelector('.passos');
if (window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  passos.classList.add('espera');
  const tocar = (li) => {
    if (li.getAnimations({ subtree: true }).some((a) => a.animationName && a.playState === 'running')) return;
    li.classList.remove('cena');
    void li.offsetWidth;
    li.classList.add('cena');
  };
  const vigia = new IntersectionObserver((vistos) => {
    vistos.filter((v) => v.isIntersecting).forEach(({ target }, i) => {
      vigia.unobserve(target);
      setTimeout(() => { target.classList.add('entrou', 'cena'); }, i * 450);
    });
  }, { threshold: 0.3 });
  passos.querySelectorAll('li').forEach((li) => {
    vigia.observe(li);
    li.addEventListener('pointerenter', () => { if (li.classList.contains('entrou')) tocar(li); });
  });
}
