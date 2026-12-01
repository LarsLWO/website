(async () => {
  'use strict';

  const search = document.getElementById('search');
  const category = document.getElementById('category');
  const reset = document.getElementById('reset');
  const articles = [
    ...document.querySelectorAll('#stories article')
  ];
  const empty = document.getElementById('empty');

  const activeFilters = document.getElementById('active-filters');
  const activeTagButton = document.getElementById('active-tag');

  let activeTag = '';
  let indexPromise;
  let revision = 0;
  const grid = document.getElementById('stories');
  const searchStatus = document.getElementById('search-status');
  const normalize = value => value.normalize('NFC').toLocaleLowerCase('de');
  const decodeText = value => {
    const field = document.createElement('textarea');
    field.innerHTML = value;
    return field.value.replace(/\s+/g, ' ').trim();
  };

  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch(grid.dataset.searchIndex)
        .then(response => {
          if (!response.ok) throw new Error('Search index unavailable');
          return response.json();
        })
        .then(entries => {
          const index = new Map(entries.map(entry => [entry.url, decodeText(entry.content)]));
          if (articles.some(article => !index.has(article.dataset.url))) {
            throw new Error('Incomplete search index');
          }
          return index;
        })
        .catch(error => { indexPromise = null; throw error; });
    }
    return indexPromise;
  }

  function excerpt(text, terms) {
    const normalized = normalize(text);
    const matches = terms.map(term => ({ position: normalized.indexOf(term), length: term.length }))
      .filter(match => match.position >= 0);
    if (!matches.length) return '';
    const first = Math.min(...matches.map(match => match.position));
    const matchLength = Math.max(...matches.filter(match => match.position === first).map(match => match.length));
    let start = Math.max(0, first - 30);
    if (start) {
      const boundary = text.indexOf(' ', start);
      if (boundary >= 0 && boundary < first) start = boundary + 1;
    }
    const end = Math.min(text.length, start + Math.max(110, first - start + matchLength));
    return (start ? '… ' : '') + text.slice(start, end).trim() + (end < text.length ? ' …' : '');
  }

  function highlightExcerpt(preview, text, terms) {
    preview.replaceChildren();
    if (!text) return;
    const content = text.normalize('NFC');
    const escapedTerms = [...new Set(terms)]
      .sort((a, b) => b.length - a.length)
      .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const pattern = new RegExp(escapedTerms.join('|'), 'giu');
    const fragment = document.createDocumentFragment();
    let position = 0;
    for (const match of content.matchAll(pattern)) {
      fragment.appendChild(document.createTextNode(content.slice(position, match.index)));
      const highlight = document.createElement('mark');
      highlight.textContent = match[0];
      fragment.appendChild(highlight);
      position = match.index + match[0].length;
    }
    fragment.appendChild(document.createTextNode(content.slice(position)));
    preview.appendChild(fragment);
  }

  const filterKeys = ['q', 'category', 'tag'];
  const legacyFilterKeys = ['genre', 'form', 'music'];
  const knownTags = new Set(articles.flatMap(article => article.dataset.tags.split(',').filter(Boolean)));
  const tagAliases = new Map([
    ['Gesellschaftskritik', 'Gesellschaft'],
    ['Vergänglichkeit', 'Erinnerung']
  ]);

  function restoreFiltersFromUrl() {
    const params = new URLSearchParams(window.location.hash.slice(1));
    search.value = params.get('q') || '';
    const previousGenre = params.get('genre') || '';
    if (category) category.value = params.get('category') || (previousGenre === 'Lyrik' ? 'lyrik' : '');
    // Keep previously shared genre/form links usable through the unified tags.
    const previousTag = ['Lyrik', 'ohne-genre'].includes(previousGenre) ? '' : previousGenre;
    const requestedTag = params.get('tag') || previousTag || params.get('form') || (params.get('music') === 'with' ? 'Mit Musik' : '');
    const currentTag = tagAliases.get(requestedTag) || requestedTag;
    activeTag = knownTags.has(currentTag) ? currentTag : '';
  }

  function syncFiltersToUrl(mode = 'push') {
    const url = new URL(window.location.href);
    const fragment = new URLSearchParams();
    const values = { q: search.value.trim(), category: category?.value || '', tag: activeTag };
    Object.entries(values).forEach(([key, value]) => {
      if (value) fragment.set(key, value);
    });
    const previousFragment = new URLSearchParams(url.hash.slice(1));
    if (fragment.size || [...filterKeys, ...legacyFilterKeys].some(key => previousFragment.has(key))) {
      url.hash = fragment.toString();
    }
    if (url.href !== window.location.href) {
      window.history[mode + 'State'](null, '', url.pathname + url.search + url.hash);
    }
    lastRestoredUrl = window.location.href;
  }

  async function filterStories() {
    const currentRevision = ++revision;
    const query = normalize(search.value).trim();
    const terms = query.split(/\s+/).filter(Boolean);
    let index = new Map();
    let failed = false;
    if (terms.length) {
      searchStatus.textContent = 'Texte werden durchsucht …';
      grid.setAttribute('aria-busy', 'true');
      try { index = await loadIndex(); }
      catch (error) { failed = true; }
    }
    if (currentRevision !== revision) return;
    grid.removeAttribute('aria-busy');
    let visible = 0;
    const availableCategories = new Set();
    const results = articles.map((article, order) => {
      const title = normalize(article.dataset.title);
      const tags = article.dataset.tags.split(',');
      const metadata = normalize([title, article.dataset.textType, article.dataset.description || '', ...tags].join(' '));
      const content = index.get(article.dataset.url) || '';
      const fullText = metadata + ' ' + normalize(content);
      const matchesSearch = terms.every(term => fullText.includes(term));
      const matchesCategory = !category?.value || article.dataset.category === category.value;
      const matchesTag = !activeTag || tags.includes(activeTag);
      const show = matchesSearch && matchesCategory && matchesTag;
      if (matchesSearch && matchesTag) availableCategories.add(article.dataset.category);
      if (!show) {
        article.querySelector('audio')?.pause();
        article.querySelector('.story-share')?.removeAttribute('open');
      }
      article.hidden = !show;
      const preview = article.querySelector('.search-excerpt');
      highlightExcerpt(preview, show && terms.length ? excerpt(content, terms) : '', terms);
      preview.hidden = !preview.textContent;
      if (show) visible++;
      const score = terms.reduce((sum, term) => sum + (title.includes(term) ? 10 : metadata.includes(term) ? 3 : 1), 0);
      return {article, order, score};
    });
    if (category) {
      for (const option of category.options) {
        option.disabled = !availableCategories.has(option.value) && option.value !== '' && option.value !== category.value;
      }
    }
    results.sort((a, b) => terms.length ? b.score - a.score || a.order - b.order : a.order - b.order);
    const focusedElement = document.activeElement;
    results.forEach(result => grid.appendChild(result.article));
    if (focusedElement && grid.contains(focusedElement)) focusedElement.focus();
    empty.hidden = visible > 0;
    searchStatus.textContent = failed
      ? 'Die Volltextsuche ist gerade nicht verfügbar. Es werden nur Titel, Beschreibungen und Schlagwörter durchsucht. Bitte erneut suchen.'
      : visible + (visible === 1 ? ' Text gefunden.' : ' Texte gefunden.');

    // Aktiven Tag anzeigen
    activeFilters.hidden = !activeTag;
    activeTagButton.textContent =
      activeTag ? `#${activeTag} ×` : '';
    activeTagButton.setAttribute('aria-label', activeTag ? `#${activeTag} entfernen` : 'Tag-Filter entfernen');

    // Gewählten Tag optisch hervorheben
    document.querySelectorAll('.tag').forEach(button => {
      const selected = button.dataset.filterTag === activeTag;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  // Suchfeld
  search.addEventListener('input', () => {
    syncFiltersToUrl('replace');
    filterStories();
  });

  // Text type filters the existing cards without navigating to another page.
  category?.addEventListener('change', () => {
    syncFiltersToUrl();
    filterStories();
  });

  // Tags anklicken
  document.querySelectorAll('.tag').forEach(button => {
    button.addEventListener('click', () => {
      const clickedTag = button.dataset.filterTag;

      activeTag = activeTag === clickedTag
        ? ''
        : clickedTag;

      syncFiltersToUrl();
      filterStories();
    });
  });

  // Einzelnen Tag-Filter entfernen
  activeTagButton.addEventListener('click', () => {
    activeTag = '';
    search.focus();
    syncFiltersToUrl();
    filterStories();
  });

  // Alle Filter zurücksetzen
  reset.addEventListener('click', () => {
    search.value = '';
    if (category) category.value = '';
    activeTag = '';
    syncFiltersToUrl();
    filterStories();
  });

  // Support browser history and pasted fragments.
  let lastRestoredUrl;
  function restoreAndFilter() {
    if (lastRestoredUrl === window.location.href) return;
    restoreFiltersFromUrl();
    syncFiltersToUrl('replace');
    lastRestoredUrl = window.location.href;
    return filterStories();
  }
  window.addEventListener('popstate', restoreAndFilter);
  window.addEventListener('hashchange', restoreAndFilter);

  // Move to page landmarks without replacing the fragment that stores filters.
  document.querySelectorAll('.skip[href="#inhalt"]')
    .forEach(link => {
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      link.addEventListener('click', event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        target.scrollIntoView();
      });
    });

  // Reveal interactive filters only after the initial results are ready.
  try {
    await restoreAndFilter();
    document.querySelector('.story-filters').hidden = false;
    document.querySelectorAll('#stories .story-tags').forEach(tags => { tags.hidden = false; });
    searchStatus.hidden = false;
  } catch (error) {
    // Keep the static overview usable if initialization fails partway through.
    articles.forEach(article => { article.hidden = false; });
    activeFilters.hidden = true;
    empty.hidden = true;
    grid.removeAttribute('aria-busy');
    console.error('Story filters could not be initialized.', error);
  }
})();
