(function () {
  'use strict';

  const header = document.querySelector('.site-header-band');
  if (!header) return;
  const root = document.documentElement;

  function setupScrollLinks() {
    const hero = document.querySelector('.home-hero, .stories-hero, .about-hero');
    if (!hero) return;
    hero.querySelectorAll('.hero-scroll').forEach(function (link) {
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      link.addEventListener('click', function (event) {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        // Keep search/filter fragments intact and move keyboard focus with the view.
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        target.scrollIntoView();
      });
    });
  }

  function updateHeaderHeight() {
    const height = header.getBoundingClientRect().height + 'px';
    if (root.style.getPropertyValue('--site-header-height') !== height) {
      root.style.setProperty('--site-header-height', height);
    }
  }

  // This script runs directly after the navigation, before the hero is parsed.
  updateHeaderHeight();
  if ('ResizeObserver' in window) {
    new ResizeObserver(updateHeaderHeight).observe(header);
  } else {
    window.addEventListener('resize', updateHeaderHeight);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupScrollLinks, { once: true });
  } else {
    setupScrollLinks();
  }
}());
