(function () {
  'use strict';

  const hero = document.querySelector('.home-hero, .stories-hero, .about-hero');
  const header = document.querySelector('.site-header-band');
  if (!hero || !header) return;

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
