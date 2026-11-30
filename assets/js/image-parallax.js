(function () {
  'use strict';

  if (!('IntersectionObserver' in window)) return;

  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const screen = window.matchMedia('screen');
  const colors = window.matchMedia('(forced-colors: active)');
  const frames = Array.from(document.querySelectorAll(
    '.page-hero, .image-band, .article-image'
  ));
  if (!frames.length) return;

  const visible = new Set();
  const origins = new Map();
  let enabled = false;
  let pendingFrame = 0;

  const images = new Map(frames.map(function (frame) {
    const image = frame.querySelector('img');
    if (image) image.addEventListener('load', schedule);
    return [frame, image];
  }));

  function progressFor(rect, viewportHeight) {
    return Math.max(-1, Math.min(1,
      (viewportHeight / 2 - rect.top - rect.height / 2) / ((viewportHeight + rect.height) / 2)
    ));
  }

  function update() {
    pendingFrame = 0;
    if (!enabled || document.hidden) return;

    const viewportHeight = window.innerHeight;
    // Read all geometry before writing styles to avoid repeated layout work.
    const positions = Array.from(visible).map(function (frame) {
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height || frame.closest('[hidden]')) return null;
      const image = images.get(frame);
      const width = image && (image.naturalWidth || Number(image.getAttribute('width')));
      const height = image && (image.naturalHeight || Number(image.getAttribute('height')));
      const style = getComputedStyle(frame);
      // Hero dimensions are known in CSS, so a cold image cache cannot change the range later.
      const ratio = image ? width / height : parseFloat(style.getPropertyValue('--hero-image-ratio'));
      const maximum = parseFloat(style.getPropertyValue('--parallax-max')) || 0;
      const natural = ratio > 0 ? Math.max(0, (rect.width / ratio - rect.height) / 2) : 0;
      const overscan = parseFloat(style.getPropertyValue('--hero-parallax-overscan')) || 0;
      const reserveLimit = parseFloat(style.getPropertyValue('--hero-parallax-reserve-max')) || 0;
      const reserve = ratio > 0 ? Math.min(rect.height * overscan / 100, reserveLimit) : 0;
      // Desktop heroes have a small CSS reserve when their natural crop cannot move.
      const available = Math.max(natural, reserve);
      const range = Math.floor(Math.min(maximum, available) * 100) / 100;
      const progress = Math.max(-1, Math.min(1,
        progressFor(rect, viewportHeight) - (origins.get(frame) || 0)
      ));
      return { frame: frame, range: range + 'px', offset: (progress * range).toFixed(2) + 'px' };
    });
    positions.forEach(function (position) {
      if (position) {
        position.frame.style.setProperty('--parallax-range', position.range);
        position.frame.style.setProperty('--parallax-offset', position.offset);
      }
    });
  }

  function schedule() {
    if (enabled && !pendingFrame && !document.hidden) pendingFrame = requestAnimationFrame(update);
  }

  const intersection = new IntersectionObserver(function (entries) {
    if (!enabled) return;
    entries.forEach(function (entry) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
      entry.target.classList.toggle('parallax-visible', entry.isIntersecting);
    });
    schedule();
  }, { rootMargin: '80px 0px' });

  const resize = 'ResizeObserver' in window ? new ResizeObserver(schedule) : null;

  function configure() {
    const shouldEnable = motion.matches && screen.matches && !colors.matches;
    if (enabled === shouldEnable) return;
    enabled = shouldEnable;

    if (enabled) {
      frames.forEach(function (frame) { frame.classList.add('parallax-ready'); });
      const viewportHeight = window.innerHeight;
      frames.forEach(function (frame) {
        const rect = frame.getBoundingClientRect();
        if (rect.top < viewportHeight && rect.top + rect.height > 0) {
          origins.set(frame, progressFor(rect, viewportHeight));
        }
        if (rect.top < viewportHeight + 80 && rect.top + rect.height > -80) visible.add(frame);
      });
      // Establish the original crop in this task, before any observer callback can paint it.
      update();
      frames.forEach(function (frame) {
        intersection.observe(frame);
        if (resize) resize.observe(frame);
      });
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      window.addEventListener('pageshow', schedule);
      document.addEventListener('visibilitychange', schedule);
      schedule();
    } else {
      intersection.disconnect();
      if (resize) resize.disconnect();
      visible.clear();
      origins.clear();
      cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pageshow', schedule);
      document.removeEventListener('visibilitychange', schedule);
      frames.forEach(function (frame) {
        frame.classList.remove('parallax-ready', 'parallax-visible');
        frame.style.removeProperty('--parallax-range');
        frame.style.removeProperty('--parallax-offset');
      });
    }
  }

  motion.addEventListener('change', configure);
  screen.addEventListener('change', configure);
  colors.addEventListener('change', configure);
  configure();
}());
