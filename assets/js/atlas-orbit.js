(() => {
  'use strict';

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const clamp = value => Math.max(-1, Math.min(1, value));

  // Call once, after the parent has appended the node buttons to the plot.
  window.initAtlasOrbit = function (plot, buttons) {
    const nodes = Array.from(buttons, (button, index) => {
      const y = (2 * index + 1) / buttons.length - 1;
      return { button, y, radius: Math.sqrt(1 - y * y), angle: index * goldenAngle };
    });
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let longitude = Math.PI / 3;
    let aimX = 0;
    let aimY = 0;
    let drag = null;
    plot.classList.add('atlas-orbit');

    function project() {
      const roll = aimX * 2;
      const tilt = (roll - 14) * Math.PI / 180;
      plot.style.setProperty('--orbit-roll', `${roll}deg`);
      plot.style.setProperty('--orbit-light-x', `${35 + 22 * aimX}%`);
      plot.style.setProperty('--orbit-light-y', `${30 + 20 * aimY}%`);
      for (const { button, angle, radius, y } of nodes) {
        const x = radius * Math.cos(angle + longitude);
        const z = radius * Math.sin(angle + longitude);
        button.style.left = `${50 + 43 * (x * Math.cos(tilt) - y * Math.sin(tilt))}%`;
        button.style.top = `${50 + 43 * (x * Math.sin(tilt) + y * Math.cos(tilt))}%`;
        button.style.zIndex = Math.round(100 * (1 + z));
        button.classList.toggle('front', z >= 0);
      }
    }

    function resetAim() {
      aimX = aimY = 0;
      project();
    }

    for (const [id, direction] of [['west', 1], ['east', -1]]) {
      plot.getRootNode().getElementById(id)?.addEventListener('click', () => {
        longitude += direction * Math.PI / 8;
        project();
      });
    }

    plot.addEventListener('pointerdown', event => {
      // Only grab empty space: node taps, focus and selection remain native.
      if (!event.isPrimary || event.button !== 0 || event.target.closest('.node')) return;
      drag = { id: event.pointerId, x: event.clientX, start: longitude };
      plot.setPointerCapture(event.pointerId);
      plot.classList.add('orbit-dragging');
    });

    plot.addEventListener('pointermove', event => {
      if (!event.isPrimary) return;
      if (drag && drag.id === event.pointerId) {
        longitude = drag.start - (event.clientX - drag.x) * Math.PI / plot.clientWidth;
      } else {
        if (drag || motion.matches || event.pointerType === 'touch' || event.buttons ||
            event.target.closest('.node')) return;
        const box = plot.getBoundingClientRect();
        aimX = clamp(2 * (event.clientX - box.left) / box.width - 1);
        aimY = clamp(2 * (event.clientY - box.top) / box.height - 1);
      }
      project();
    });

    // Browsers release pointer capture after both pointerup and pointercancel.
    plot.addEventListener('lostpointercapture', event => {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      plot.classList.remove('orbit-dragging');
      resetAim();
    });
    plot.addEventListener('pointerleave', () => { if (!drag) resetAim(); });
    if (motion.addEventListener) motion.addEventListener('change', resetAim);
    project();
  };
})();
