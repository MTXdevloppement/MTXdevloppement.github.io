/* MTX Studio — pages de texte (mentions légales, confidentialité, 404) : menu mobile seulement. */
(() => {
  'use strict';
  const burger = document.getElementById('burger');
  if (!burger) return;
  const close = () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); burger.setAttribute('aria-label', 'Ouvrir le menu'); };
  burger.addEventListener('click', () => {
    const o = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  document.querySelectorAll('.mmenu a').forEach(a => a.addEventListener('click', close));
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
