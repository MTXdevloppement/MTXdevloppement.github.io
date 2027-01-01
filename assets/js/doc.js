/* MTX Développement — pages construites (texte, assistance, pages de service) : menu mobile, et sur les pages de service
   les mêmes apparitions au défilement que l'accueil (.fade, .step), coupées avec prefers-reduced-motion. */
(() => {
  'use strict';
  const burger = document.getElementById('burger');
  if (burger) {
    const close = () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); burger.setAttribute('aria-label', 'Ouvrir le menu'); };
    burger.addEventListener('click', () => {
      const o = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    document.querySelectorAll('.mmenu a').forEach(a => a.addEventListener('click', close));
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  const fades = [...document.querySelectorAll('.fade')], steps = [...document.querySelectorAll('.step')];
  if (!fades.length && !steps.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { steps.forEach(s => s.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('pre'); e.target.classList.add('in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  // Seuls les éléments sous la ligne de flottaison sont masqués : rien ne clignote au chargement.
  fades.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('pre'); io.observe(el); } });
  steps.forEach(s => io.observe(s));
})();
