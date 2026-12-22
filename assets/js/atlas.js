(() => {
  'use strict';

  const entries = [...document.querySelectorAll('.index details')];
  if (!entries.length) return;

  const plot = document.querySelector('.plot');
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const tilt = -14 * Math.PI / 180;
  let longitude = Math.PI / 3;

  // Distribute the nodes across equal-height bands on the unit sphere.
  const nodes = entries.map((entry, index) => {
    const y = (2 * index + 1) / entries.length - 1;
    const radius = Math.sqrt(1 - y * y);
    const button = document.createElement('button');
    const summary = entry.querySelector('summary');
    button.type = 'button';
    button.className = 'node';
    button.textContent = index + 1;
    button.title = `${index + 1}. ${summary.querySelector('strong').textContent}`;
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-controls', entry.id);
    function sync() {
      button.classList.toggle('active', entry.open);
      button.setAttribute('aria-expanded', String(entry.open));
    }
    button.addEventListener('click', () => {
      entry.open = true;
      summary.focus();
    });
    entry.addEventListener('toggle', sync);
    sync();
    plot.append(button);
    return { button, y, radius, angle: index * goldenAngle };
  });

  function project() {
    for (const { button, y, radius, angle } of nodes) {
      const x = radius * Math.cos(angle + longitude);
      const z = radius * Math.sin(angle + longitude);
      // Orthographic projection, tilted to match the chart's graticule.
      button.style.left = `${50 + 43 * (x * Math.cos(tilt) - y * Math.sin(tilt))}%`;
      button.style.top = `${50 + 43 * (x * Math.sin(tilt) + y * Math.cos(tilt))}%`;
      button.style.zIndex = Math.round(100 * (1 + z));
      button.classList.toggle('front', z >= 0);
    }
  }

  for (const [id, direction] of [['west', -1], ['east', 1]]) {
    document.getElementById(id).addEventListener('click', () => {
      longitude += direction * Math.PI / 8;
      project();
    });
  }
  project();
  document.querySelector('.atlas').classList.add('enhanced');
  document.querySelector('.chart').hidden = false;
})();
