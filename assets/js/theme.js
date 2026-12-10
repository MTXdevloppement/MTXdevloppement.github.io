/* MTX Studio · v5.1 — thème clair ou sombre, sur toutes les pages. Aucune dépendance.
   Chargé de façon bloquante dans <head>, avant la feuille de style (la CSP interdit les scripts en ligne) : le thème
   est posé sur <html data-theme> avant le premier affichage, sans flash.
   Priorité : choix du visiteur (localStorage « mtx-theme »), sinon réglage du système (prefers-color-scheme), suivi
   en direct tant que le visiteur n'a rien choisi. Les boutons [data-theme-toggle] basculent sans recharger la page. */
(() => {
  'use strict';
  const KEY = 'mtx-theme', root = document.documentElement;
  const systeme = matchMedia('(prefers-color-scheme: light)');
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  const BARRE = { dark: '#000000', light: '#ffffff' };   // couleur de la barre du navigateur (meta theme-color)

  const choisi = () => { try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; } catch { return null; } };
  const voulu = () => choisi() || (systeme.matches ? 'light' : 'dark');
  const actuel = () => root.dataset.theme;

  function poser(t) {
    root.dataset.theme = t;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = BARRE[t];
    const action = t === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre';
    document.querySelectorAll('[data-theme-toggle]').forEach(b => { b.setAttribute('aria-label', action); b.title = action; });
  }

  // Passage animé : révélation circulaire depuis le bouton touché (View Transitions), fondu sinon.
  function changer(t, bouton) {
    if (t === actuel()) return;
    if (reduit.matches || document.visibilityState !== 'visible') { poser(t); return; }
    if (!document.startViewTransition) {
      root.classList.add('theme-fade'); poser(t);
      setTimeout(() => root.classList.remove('theme-fade'), 500);
      return;
    }
    if (bouton) root.classList.add('vt-reveal');
    const vt = document.startViewTransition(() => poser(t));
    if (bouton) vt.ready.then(() => {
      const r = bouton.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const rayon = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rayon}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.32,.72,0,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
    vt.finished.finally(() => root.classList.remove('vt-reveal'));
  }

  poser(voulu());

  document.addEventListener('DOMContentLoaded', () => {
    poser(actuel());   // libellés des boutons et meta theme-color, maintenant que la page est lue
    document.querySelectorAll('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => {
      const t = actuel() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, t); } catch {}
      changer(t, b);
    }));
  });
  // Le système change d'apparence (ex. passage automatique au soir) : suivi seulement sans choix du visiteur.
  systeme.addEventListener('change', () => { if (!choisi()) changer(voulu()); });
  // Choix fait dans un autre onglet, ou page restaurée depuis le cache de navigation.
  addEventListener('storage', e => { if (e.key === KEY || e.key === null) changer(voulu()); });
  addEventListener('pageshow', e => { if (e.persisted) poser(voulu()); });
})();
