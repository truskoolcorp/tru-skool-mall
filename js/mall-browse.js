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
    let count = 0;
    for (const { id, card, button, name } of productCards) {
      const isSaved = saved.has(id);
      card.hidden = filtered && (!button || !isSaved);
      if (button) {
        button.textContent = isSaved ? 'Remove from saved' : 'Save';
        button.setAttribute('aria-label', button.textContent + ' ' + name);
        button.setAttribute('aria-pressed', String(isSaved));
        if (isSaved) count++;
      }
    }
    for (const section of container.querySelectorAll('.department')) {
      section.hidden = filtered && !section.querySelector('.card:not([hidden])');
    }
    empty.hidden = !filtered || count > 0;
    filter.textContent = 'Saved products' + (count ? ' (' + count + ')' : '');
    document.getElementById('departments').hidden = filtered;
  }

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
      productCards.push({ id: product.id, name: product.name, card, showroom: store.showroom });
      cards.append(card);
    }
    section.append(heading, cards);
    container.append(section);
  }

  fetch('/assets/showrooms/products.json?v=concrete-rose-standard')
    .then(response => {
      if (!response.ok) throw new Error('Showroom catalog unavailable');
      return response.json();
    })
    .then(({ products }) => {
      const showroomIds = new Map(products.map(product => [product.id, product]));
      for (const item of productCards) {
        if (!item.showroom || !showroomIds.has(item.id)) continue;
        const actions = document.createElement('div');
        actions.className = 'card-actions';
        const destination = new URL(item.showroom, location.href);
        destination.searchParams.set('product', item.id);
        const showroomLink = anchor(showroomIds.get(item.id).catalogOnly ? 'View in showroom' : 'See in 3D', destination);
        showroomLink.setAttribute('aria-label', (showroomIds.get(item.id).catalogOnly ? 'View ' + item.name + ' in showroom' : 'See ' + item.name + ' in 3D'));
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
