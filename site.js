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

// Como funciona: esconde os cards até a vez deles (cenas.js faz a entrada)
if (window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelector('.passos').classList.add('espera');
