(() => {
  'use strict';
  const cards = [...document.querySelectorAll('.deck .card')];
  if (!cards.length || !window.initAtlasOrbit) return;
  const plot = document.querySelector('.plot');
  const position = document.querySelector('#position');
  let current = 0;

  const nodes = cards.map((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'node';
    button.textContent = index + 1;
    button.title = `${index + 1}. ${card.querySelector('h3').textContent}`;
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-controls', card.id);
    button.addEventListener('click', () => select(index));
    plot.append(button);
    return button;
  });

  function select(index) {
    current = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      const depth = (i - current + cards.length) % cards.length;
      card.style.setProperty('--depth', Math.min(depth, 3));
      card.style.zIndex = cards.length - depth;
      card.classList.toggle('buried', depth > 2);
      card.setAttribute('aria-hidden', String(depth !== 0));
      nodes[i].classList.toggle('active', !depth);
      nodes[i].setAttribute('aria-pressed', String(!depth));
    });
    position.textContent = `${current + 1} / ${cards.length}`;
    position.setAttribute('aria-label', `Field note ${nodes[current].title}`);
    // Keep focus on the initiating control; changing cards must not scroll the page.
  }

  window.initAtlasOrbit(plot, nodes);
  select(0);
  document.querySelector('#previous').addEventListener('click', () => select(current - 1));
  document.querySelector('#next').addEventListener('click', () => select(current + 1));
  document.querySelector('.atlas').classList.add('enhanced');
  document.querySelector('.chart').hidden = false;
  document.querySelector('.deck-nav').hidden = false;
})();
