(() => {
  const catalog = window.ProductCatalog?.stores;
  const container = document.getElementById('stores');
  if (!catalog || !container) return;

  const departments = [
    ['cafe-sativa', '/cs-walkthrough.html', 'Enter Café Sativa in 3D'],
    ['concrete-rose'], ['bijadi'], ['faithfully-faded'], ['hoe'], ['wanderlust'],
    ['verse-alkemist', '/verse-record-store.html', 'Enter the record store'],
  ];

  const savedKey = 'tru-skool-saved-products-v1';
  const filter = document.getElementById('saved-products');
  const empty = document.getElementById('saved-empty');
  const search = document.getElementById('browse-search');
  const results = document.getElementById('browse-results');
  const rooms = [
    ['stage', 'The Stage', 'Live shows and replays', '/stage'],
    ['gallery', 'The Gallery', 'Exhibitions and available artwork', '/gallery'],
    ['show-kitchen', 'Show Kitchen', 'Recipes and Andromeda’s cookbook', '/kitchen'],
    ['main-lounge-bar', 'Horseshoe Bar', 'Mixology and menu previews', '/bar'],
    ['cold-stoned', 'Cold Stoned', 'Freya’s gelato menu preview', '/cold-stoned'],
    ['at-the-table', 'At the Table', 'Conversations and gatherings', '/at-the-table'],
    ['beach-courtyard', 'Beach Courtyard', 'Venue events and gatherings', '/events'],
    ['cigar-lounge', 'VIP Cigar Lounge', 'Lounge programming and membership', '/cigar-lounge'],
  ];
  let saved = new Set();
  const productCards = [];

  function readSaved() {
    try {
      const ids = JSON.parse(localStorage.getItem(savedKey) || '[]');
      if (Array.isArray(ids)) saved = new Set(ids.filter(id => typeof id === 'string'));
    } catch { /* The visitor can still save during this visit. */ }
  }

  function showSaved() {
    const filtered = filter.getAttribute('aria-pressed') === 'true';
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    let count = 0;
    let visible = 0;
    for (const { id, card, button, name, keywords } of productCards) {
      const isSaved = saved.has(id);
      card.hidden = (filtered && (!button || !isSaved)) || !terms.every(term => keywords.includes(term));
      if (!card.hidden) visible++;
      if (button) {
        button.textContent = isSaved ? 'Remove from saved' : 'Save';
        button.setAttribute('aria-label', button.textContent + ' ' + name);
        button.setAttribute('aria-pressed', String(isSaved));
        if (isSaved) count++;
      }
    }
    for (const section of container.querySelectorAll('.department')) {
      section.hidden = (filtered || terms.length > 0) && !section.querySelector('.card:not([hidden])');
    }
    empty.hidden = !filtered || count > 0;
    filter.textContent = 'Saved products' + (count ? ' (' + count + ')' : '');
    document.getElementById('departments').hidden = filtered || terms.length > 0;
    results.textContent = terms.length ? (visible ? visible + (visible === 1 ? ' result' : ' results') : 'No matches. Try a different search.') : '';
  }

  function normalize(value) {
    return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
      .replace(/[-‐‑–—]+/g, ' ');
  }
  search.addEventListener('input', showSaved);

  filter.addEventListener('click', () => {
    filter.setAttribute('aria-pressed', String(filter.getAttribute('aria-pressed') !== 'true'));
    showSaved();
  });
  window.addEventListener('pageshow', () => { readSaved(); if (!filter.hidden) showSaved(); });
  window.addEventListener('storage', event => {
    if (event.key === savedKey || event.key === null) {
      readSaved();
      if (!filter.hidden) showSaved();
    }
  });
  readSaved();

  function anchor(label, href, className) {
    const link = document.createElement('a');
    link.textContent = label;
    link.href = href;
    if (className) link.className = className;
    return link;
  }

  function storeDestination(href, content) {
    const link = new URL(href);
    for (const [key, value] of Object.entries({
      utm_source: 'tru_skool_mall', utm_medium: 'referral',
      utm_campaign: 'mall_directory', utm_content: content,
    })) {
      if (!link.searchParams.has(key)) link.searchParams.set(key, value);
    }
    return link.href;
  }

  for (const [id, room, roomLabel] of departments) {
    const store = catalog[id];
    if (!store) continue;
    const section = document.createElement('section');
    section.className = 'department';
    section.id = id;
    const heading = document.createElement('div');
    heading.className = 'department-heading';
    const title = document.createElement('h2');
    title.textContent = store.name;
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(anchor(roomLabel || 'Enter showroom', room || store.showroom, 'button'),
      anchor(id === 'cafe-sativa' ? 'Visit venue website' : 'View official store', storeDestination(store.url, id), 'button'));
    if (id === 'cafe-sativa') {
      actions.append(anchor('Event calendar', storeDestination('https://www.cafe-sativa.com/events', 'cafe-sativa-events'), 'button'));
    }
    if (id === 'verse-alkemist') actions.append(anchor('Explore music', 'https://www.versealkemist.net/music', 'button'));
    heading.append(title, actions);
    const cards = document.createElement('div');
    cards.className = 'cards';

    for (const product of store.products) {
      if (!product.url) continue;
      const card = document.createElement('article');
      card.className = 'card';
      card.id = product.id;
      if (product.img) {
        const image = document.createElement('img');
        image.src = product.img;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.addEventListener('error', () => image.remove(), { once: true });
        card.append(image);
      }
      card.append(anchor(product.name, storeDestination(product.url, product.id)));
      if (product.availability === 'pre-order' || product.availability === 'preview') {
        const status = document.createElement('small');
        status.textContent = product.availability === 'preview' ? 'Styling preview · Checkout unavailable' : 'Pre-order';
        card.append(status);
      }
      productCards.push({ id: product.id, name: product.name, card, showroom: store.showroom,
        keywords: normalize([store.name, id.replaceAll('-', ' '), product.name, product.category, product.desc, product.availability].filter(Boolean).join(' ')) });
      cards.append(card);
    }
    section.append(heading);
    if (id === 'cafe-sativa') {
      const roomCards = document.createElement('div');
      roomCards.className = 'cards room-cards';
      for (const [slug, name, detail, path] of rooms) {
        const card = document.createElement('article');
        card.className = 'card room-card';
        const title = document.createElement('h3');
        title.textContent = name;
        const description = document.createElement('p');
        description.textContent = detail;
        const links = document.createElement('div');
        links.className = 'card-actions';
        const enter = anchor('Enter room in 3D', '/cs-walkthrough.html?room=' + slug);
        enter.setAttribute('aria-label', 'Enter ' + name + ' in 3D');
        const details = anchor('View details', storeDestination(new URL(path, store.url), slug));
        details.setAttribute('aria-label', 'View details for ' + name);
        links.append(enter, details);
        card.append(title, description, links);
        roomCards.append(card);
        productCards.push({ card, keywords: normalize('Café Sativa ' + name + ' ' + detail) });
      }
      section.append(roomCards);
    }
    section.append(cards);
    container.append(section);
  }

  document.getElementById('browse-tools').hidden = false;
  showSaved();

  fetch('/assets/showrooms/products.json?v=wanderlust-catalog')
    .then(response => {
      if (!response.ok) throw new Error('Showroom catalog unavailable');
      return response.json();
    })
    .then(({ products }) => {
      const showroomIds = new Set(products.map(product => product.id));
      for (const item of productCards) {
        if (!item.showroom || !showroomIds.has(item.id)) continue;
        const actions = document.createElement('div');
        actions.className = 'card-actions';
        const destination = new URL(item.showroom, location.href);
        destination.searchParams.set('product', item.id);
        const showroomLink = anchor('Open showroom product card', destination);
        showroomLink.setAttribute('aria-label', 'Open showroom product card for ' + item.name);
        const save = document.createElement('button');
        save.type = 'button';
        save.addEventListener('click', () => {
          readSaved();
          if (saved.has(item.id)) saved.delete(item.id);
          else saved.add(item.id);
          try { localStorage.setItem(savedKey, JSON.stringify([...saved])); } catch {}
          showSaved();
          if (item.card.hidden) filter.focus();
        });
        item.button = save;
        actions.append(showroomLink, save);
        item.card.append(actions);
      }
      filter.hidden = false;
      showSaved();
    })
    .catch(() => { /* Official store and showroom links remain available. */ });

  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
