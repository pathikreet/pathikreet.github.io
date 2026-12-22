(() => {
  'use strict';
  const cards = [...document.querySelectorAll('.deck .card')];
  if (!cards.length) return;
  const plot = document.querySelector('.plot');
  const position = document.querySelector('#position');
  let current = 0;

  const nodes = Array.from(plot.querySelectorAll('.node'));
  if (nodes.length !== cards.length) return;
  const radios = nodes.map(node => node.querySelector('input'));
  radios.forEach((radio, index) => radio.addEventListener('change', () => select(index)));

  function select(index) {
    current = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      const depth = (i - current + cards.length) % cards.length;
      card.style.setProperty('--depth', Math.min(depth, 3));
      card.style.zIndex = cards.length - depth;
      card.classList.toggle('buried', depth > 2);
      card.setAttribute('aria-hidden', String(depth !== 0));
      nodes[i].classList.toggle('active', !depth);
      radios[i].checked = !depth;
    });
    position.textContent = `${current + 1} / ${cards.length}`;
    position.setAttribute('aria-label', `Field note ${nodes[current].title}`);
    // Keep focus on the initiating control; changing cards must not scroll the page.
  }

  select(Math.max(0, radios.findIndex(radio => radio.checked)));
  document.querySelector('#previous').addEventListener('click', () => select(current - 1));
  document.querySelector('#next').addEventListener('click', () => select(current + 1));
  document.querySelector('.atlas').classList.add('enhanced');
  document.querySelector('.deck-nav').hidden = false;
  if (window.initAtlasOrbit) {
    window.initAtlasOrbit(plot, nodes);
    document.querySelector('.orbit-controls').hidden = false;
    document.querySelector('.orbit-hint').hidden = false;
  }
})();

// Only the same-origin résumé embed has a frame to fit. Observe the body,
// not the viewport, so shrinking the content can shrink the frame too.
if (document.body.classList.contains('compact') && window.frameElement && window.ResizeObserver) {
  const fit = () => { window.frameElement.style.height = `${Math.ceil(document.body.getBoundingClientRect().height)}px`; };
  new ResizeObserver(fit).observe(document.body);
  fit();
}
