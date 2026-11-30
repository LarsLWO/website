(function () {
  'use strict';

  const hero = document.querySelector('.home-hero, .stories-hero, .about-hero');
  const header = document.querySelector('.site-header-band');
  if (!hero || !header) return;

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

  function updateHeaderHeight() {
    hero.style.setProperty('--site-header-height', header.getBoundingClientRect().height + 'px');
  }

  updateHeaderHeight();
  if ('ResizeObserver' in window) {
    new ResizeObserver(updateHeaderHeight).observe(header);
  } else {
    window.addEventListener('resize', updateHeaderHeight);
  }
}());
