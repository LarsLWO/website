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
  let enabled = false;
  let pendingFrame = 0;

  function update() {
    pendingFrame = 0;
    if (!enabled || document.hidden) return;

    const viewportHeight = window.innerHeight;
    // Read all geometry before writing styles to avoid repeated layout work.
    const positions = Array.from(visible).map(function (frame) {
      const rect = frame.getBoundingClientRect();
      if (!rect.height || frame.closest('[hidden]')) return null;
      const range = parseFloat(getComputedStyle(frame).getPropertyValue('--parallax-range'));
      const progress = Math.max(-1, Math.min(1,
        (viewportHeight / 2 - rect.top - rect.height / 2) / ((viewportHeight + rect.height) / 2)
      ));
      return { frame: frame, offset: (progress * range).toFixed(2) + 'px' };
    });
    positions.forEach(function (position) {
      if (position) position.frame.style.setProperty('--parallax-offset', position.offset);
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
      frames.forEach(function (frame) {
        frame.classList.add('parallax-ready');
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
      cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pageshow', schedule);
      document.removeEventListener('visibilitychange', schedule);
      frames.forEach(function (frame) {
        frame.classList.remove('parallax-ready', 'parallax-visible');
        frame.style.removeProperty('--parallax-offset');
      });
    }
  }

  motion.addEventListener('change', configure);
  screen.addEventListener('change', configure);
  colors.addEventListener('change', configure);
  configure();
}());
