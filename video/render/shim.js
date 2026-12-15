// Reloj virtual para grabar fotograma a fotograma.
// Se inyecta en la página del video y en TODOS sus iframes antes que cualquier otro script.
// El tiempo solo avanza cuando el grabador llama a window.__advance(ms): así cada animación
// (timers, requestAnimationFrame, CSS y Web Animations) sale fluida aunque grabar sea lento.
(() => {
  if (window.__advance) return;
  let now = 0, id = 1;
  const timers = new Map(), rafs = new Map(), T0 = Date.now();
  performance.now = () => now;
  Date.now = () => T0 + now;
  window.setTimeout = (f, ms = 0, ...a) => { const i = id++; timers.set(i, {t: now + Math.max(0, +ms || 0), f, a}); return i; };
  window.setInterval = (f, ms = 0, ...a) => { const r = Math.max(1, +ms || 0), i = id++; timers.set(i, {t: now + r, f, a, rep: r}); return i; };
  window.clearTimeout = window.clearInterval = i => timers.delete(i);
  window.requestAnimationFrame = f => { const i = id++; rafs.set(i, f); return i; };
  window.cancelAnimationFrame = i => rafs.delete(i);

  // Animaciones CSS / Web Animations: se pausan al verlas por primera vez y se mueven a mano.
  const syncAnimations = () => {
    for (const an of document.getAnimations()) {
      if (an.__v == null) { an.__v = now; try { an.pause(); } catch (e) {} }
      try { an.currentTime = now - an.__v; } catch (e) {}
    }
  };

  window.__advance = dt => {
    const target = now + dt;
    for (let guard = 0; guard < 20000; guard++) {          // timers en orden de vencimiento
      let best = null, bi = 0;
      for (const [i, x] of timers) if (x.t <= target && (!best || x.t < best.t)) { best = x; bi = i; }
      if (!best) break;
      now = best.t;
      if (best.rep) best.t += best.rep; else timers.delete(bi);
      try { if (typeof best.f === 'function') best.f(...best.a); } catch (e) { console.error(e); }
    }
    now = target;
    if (dt > 0) { const r = [...rafs.values()]; rafs.clear(); for (const f of r) try { f(now); } catch (e) { console.error(e); } }
    syncAnimations();
    for (const fr of document.querySelectorAll('iframe'))
      try { fr.contentWindow.__advance && fr.contentWindow.__advance(dt); } catch (e) {}
  };
})();
