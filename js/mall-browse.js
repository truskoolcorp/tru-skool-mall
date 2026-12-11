(() => {
  const catalog = window.ProductCatalog?.stores;
  const container = document.getElementById('stores');
  if (!catalog || !container) return;

  const departments = [
    ['cafe-sativa', '/cs-walkthrough.html', 'Enter Café Sativa in 3D'],
    ['concrete-rose'], ['bijadi'], ['faithfully-faded'], ['hoe'], ['wanderlust'],
    ['verse-alkemist', '/verse-record-store.html', 'Enter the record store'],
  ];

  function anchor(label, href, className) {
    const link = document.createElement('a');
    link.textContent = label;
    link.href = href;
    if (className) link.className = className;
    return link;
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
      anchor(id === 'cafe-sativa' ? 'Visit venue website' : 'View official store', store.url, 'button'));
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
      card.append(anchor(product.name, product.url));
      if (product.availability === 'pre-order') {
        const status = document.createElement('small');
        status.textContent = 'Pre-order';
        card.append(status);
      }
      cards.append(card);
    }
    section.append(heading, cards);
    container.append(section);
  }

  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
