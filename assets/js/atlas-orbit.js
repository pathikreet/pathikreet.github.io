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
    let zoom = 1;
    let gestureStart = null;
    const root = plot.getRootNode();
    function setZoom(value) {
      zoom = Math.max(.65, Math.min(1.75, value));
      plot.style.setProperty('--orbit-zoom', zoom);
      project();
    }
    root.getElementById('zoom-in').addEventListener('click', () => setZoom(zoom * 1.15));
    root.getElementById('zoom-out').addEventListener('click', () => setZoom(zoom / 1.15));
    plot.addEventListener('wheel', e => {
      e.preventDefault();
      if (gestureStart !== null) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? plot.clientHeight : 1;
      setZoom(zoom * Math.exp(-e.deltaY * unit * (e.ctrlKey ? .01 : .002)));
    }, { passive: false });
    // Safari's desktop trackpad uses gesture events rather than Ctrl+wheel.
    plot.addEventListener('gesturestart', e => { e.preventDefault(); gestureStart = zoom; });
    plot.addEventListener('gesturechange', e => {
      e.preventDefault();
      if (gestureStart !== null) setZoom(gestureStart * e.scale);
    });
    plot.addEventListener('gestureend', () => { gestureStart = null; });
    const distance = touches => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
    let pinch = null;
    plot.addEventListener('touchstart', e => {
      if (e.touches.length !== 2) return;
      e.preventDefault();
      drag = null;
      plot.classList.remove('orbit-dragging');
      pinch = { distance: Math.max(1, distance(e.touches)), zoom };
    }, { passive: false });
    plot.addEventListener('touchmove', e => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      if (gestureStart === null) setZoom(pinch.zoom * distance(e.touches) / pinch.distance);
    }, { passive: false });
    for (const type of ['touchend', 'touchcancel']) plot.addEventListener(type, () => { pinch = null; });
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
        button.style.left = `${50 + 43 * zoom * (x * Math.cos(tilt) - y * Math.sin(tilt))}%`;
        button.style.top = `${50 + 43 * zoom * (x * Math.sin(tilt) + y * Math.cos(tilt))}%`;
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
