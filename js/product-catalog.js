/* ═══════════════════════════════════════════════════════════
   TRU SKOOL MALL — Product Catalog System
   REAL DATA + REAL IMAGES from live brand websites (March 2026)
   
   Image sources:
   - Concrete Rose: concrete-rose.world/images/
   - BiJaDi: bijadi.net/ (root-level images)
   - Faithfully Faded: official store photography (December 2026)
   - H.O.E.: official store photography (December 2026)
   - Wanderlust: authored collection cards linking to verified official collection pages
   - Cafe Sativa: MiniMAX mockups (virtual venue, no product imagery)
   - Verse Alkemist: versealkemist.net Shopify CDN
   ═══════════════════════════════════════════════════════════ */

const ProductCatalog = {

  stores: {

    // Concrete Rose: current store photography and verified product destinations.
    "concrete-rose": {
  "name": "Concrete Rose™",
  "tagline": "Where Luxury Meets Strength.",
  "url": "https://www.concrete-rose.world/#shop",
  "showroom": "concrete-rose-showroom.html",
  "color": "#b98577",
  "products": [
    {
      "id": "cr-0",
      "name": "Concrete Rose Dress",
      "availability": "pre-order",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/cr-0.jpg",
      "url": "https://www.concrete-rose.world/product/concrete-rose-dress",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": true
    },
    {
      "id": "cr-1",
      "name": "Varsity Jacket",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/cr-1.jpg",
      "url": "https://www.concrete-rose.world/product/varsity-jacket",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    },
    {
      "id": "cr-2",
      "name": "Varsity Jacket & Skirt Set",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/cr-2.jpg",
      "url": "https://www.concrete-rose.world/product/varsity-jacket-skirt-set",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    },
    {
      "id": "cr-3",
      "name": "Varsity Complete Look",
      "availability": "pre-order",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/cr-3.jpg",
      "url": "https://www.concrete-rose.world/product/varsity-complete-look",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    }
  ]
},

    // ═══════════════════════════════════════════════════
    // BiJaDi — bijadi.net
    // REAL IMAGES from live site
    // ═══════════════════════════════════════════════════
    "bijadi": {
  "name": "BiJaDi",
  "tagline": "Beyond Enough.",
  "color": "#d4c0a8",
  "url": "https://www.bijadi.net/shop.html",
  "showroom": "bijadi-showroom.html",
  "products": [
    {
      "id": "bj-0",
      "name": "B.E. Hoodie",
      "availability": "pre-order",
      "price": null,
      "category": "B.E. Collection",
      "img": "assets/showrooms/bj-0.jpg",
      "url": "https://www.bijadi.net/shop.html?product=be-hoodie",
      "desc": "See the official store for current sizes, colors, availability, pricing, and dispatch timing.",
      "featured": true
    },
    {
      "id": "bj-1",
      "name": "B.E. Jogger",
      "availability": "pre-order",
      "price": null,
      "category": "B.E. Collection",
      "img": "assets/showrooms/bj-1.jpg",
      "url": "https://www.bijadi.net/shop.html?product=be-jogger",
      "desc": "See the official store for current sizes, colors, availability, pricing, and dispatch timing.",
      "featured": false
    },
    {
      "id": "bj-2",
      "name": "B.E. Essential Tee",
      "availability": "pre-order",
      "price": null,
      "category": "B.E. Collection",
      "img": "assets/showrooms/bj-2.jpg",
      "url": "https://www.bijadi.net/shop.html?product=be-tee",
      "desc": "See the official store for current sizes, colors, availability, pricing, and dispatch timing.",
      "featured": false
    },
    {
      "id": "bj-3",
      "name": "Little B.E. Collection",
      "availability": "pre-order",
      "price": null,
      "category": "B.E. Collection",
      "img": "assets/showrooms/bj-3.jpg",
      "url": "https://www.bijadi.net/shop.html?collection=little-be",
      "desc": "See the official store for current sizes, colors, availability, pricing, and dispatch timing.",
      "featured": false
    }
  ]
},

    // Official store photography verified 2026-12-05; purchase data stays in the store.
    "faithfully-faded": {
  "name": "Faithfully Faded®",
  "tagline": "Just be Blunt.",
  "color": "#FFADED",
  "url": "https://www.faithfully-faded.com/#shop",
  "showroom": "faithfully-faded-showroom.html",
  "products": [
    {
      "id": "ff-0",
      "name": "Hooded Baseball Jersey Dress",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/ff-0.jpg",
      "url": "https://www.faithfully-faded.com/shop/hooded-baseball-jersey-dress",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": true
    },
    {
      "id": "ff-1",
      "name": "Signature Crop Hoodie",
      "availability": "pre-order",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/ff-1.jpg",
      "url": "https://www.faithfully-faded.com/shop/signature-crop-hoodie",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    },
    {
      "id": "ff-2",
      "name": "Butterfly Varsity Tee",
      "availability": "pre-order",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/ff-2.jpg",
      "url": "https://www.faithfully-faded.com/shop/butterfly-varsity-tee",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    },
    {
      "id": "ff-3",
      "name": "FF Butterfly Dad Cap",
      "availability": "pre-order",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/ff-3.jpg",
      "url": "https://www.faithfully-faded.com/shop/ff-dad-cap",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    }
  ]
},

    "hoe": {
  "name": "H.O.E.™",
  "tagline": "Happiness Over Everything. Peace on Purpose.",
  "color": "#ce622f",
  "url": "https://www.hoeonline.us/shop",
  "showroom": "hoe-showroom.html",
  "products": [
    {
      "id": "hoe-0",
      "name": "H.O.E. Premium Unisex T-Shirt / Burnt Orange",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/hoe-0.jpg",
      "url": "https://www.hoeonline.us/product/hoe-tee-owned?color=Burnt%20Orange",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": true
    },
    {
      "id": "hoe-1",
      "name": "H.O.E. Premium Unisex Hoodie / Black",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/hoe-1.jpg",
      "url": "https://www.hoeonline.us/product/hoe-hoodie-owned?color=Black",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    },
    {
      "id": "hoe-2",
      "name": "H.O.E. Premium Unisex T-Shirt / Burgundy/Maroon",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/hoe-2.jpg",
      "url": "https://www.hoeonline.us/product/hoe-tee-owned?color=Burgundy%2FMaroon",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    },
    {
      "id": "hoe-3",
      "name": "H.O.E. Premium Unisex Hoodie / Burgundy/Maroon",
      "price": null,
      "category": "Collection",
      "img": "assets/showrooms/hoe-3.jpg",
      "url": "https://www.hoeonline.us/product/hoe-hoodie-owned?color=Burgundy%2FMaroon",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    }
  ]
},

    // ═══════════════════════════════════════════════════
    // WANDERLUST — wanderlustfashionstore.com
    // "Roam Free. Stay Rooted."
    // REAL PRODUCTS from live collection pages (32 total across 4 collections)
    // ═══════════════════════════════════════════════════
    "wanderlust": {
  "name": "Wanderlust",
  "tagline": "Roam Free. Stay Rooted.",
  "color": "#d4a574",
  "url": "https://wanderlustfashionstore.com/collections",
  "showroom": "wanderlust-showroom.html",
  "products": [
    {
      "id": "wl-capsule-0",
      "name": "The Layover Hooded Dress",
      "availability": "pre-order",
      "price": null,
      "category": "Dresses",
      "img": "assets/showrooms/wl-capsule-0.jpg",
      "url": "https://wanderlustfashionstore.com/shop/layover-hooded-dress",
      "desc": "A relaxed hooded knit dress with a flowing asymmetric hem. Proposed travel details include concealed zip pockets, ribbed cuffs and a neatly finished hem. Matching logo travel pouch included. Design preview; final pricing and dispatch timing to be confirmed.",
      "featured": true
    },
    {
      "id": "wl-capsule-1",
      "name": "The Layover Set",
      "availability": "pre-order",
      "price": null,
      "category": "Sets",
      "img": "assets/showrooms/wl-capsule-1.jpg",
      "url": "https://wanderlustfashionstore.com/shop/layover-set",
      "desc": "A coordinated ribbed zip-front top and wide-leg drawstring trousers, designed for comfortable travel and easy outfit changes. Matching logo travel pouch included. Design preview; final pricing and dispatch timing to be confirmed.",
      "featured": true
    },
    {
      "id": "wl-capsule-2",
      "name": "Santorini Drift Dress",
      "availability": "pre-order",
      "price": null,
      "category": "Dresses",
      "img": "assets/showrooms/wl-capsule-2.jpg",
      "url": "https://wanderlustfashionstore.com/shop/santorini-drift-dress",
      "desc": "A flowing halter maxi dress with an open back and front slit, inspired by relaxed resort days and evenings. Matching logo travel pouch included. Design preview; final pricing and dispatch timing to be confirmed.",
      "featured": true
    },
    {
      "id": "wl-capsule-3",
      "name": "Midnight in Tenerife Dress",
      "availability": "pre-order",
      "price": null,
      "category": "Dresses",
      "img": "assets/showrooms/wl-capsule-3.jpg",
      "url": "https://wanderlustfashionstore.com/shop/midnight-in-tenerife-dress",
      "desc": "A black strappy maxi dress with a gathered front, cutout detail and leg slit for evenings at your destination. Matching logo travel pouch included. Design preview; final pricing and dispatch timing to be confirmed.",
      "featured": true
    },
    {
      "id": "wl-0",
      "name": "Airport Chic",
      "availability": "pre-order",
      "price": null,
      "category": "Collections",
      "img": "assets/showrooms/wl-0.svg",
      "url": "https://wanderlustfashionstore.com/collections/airport-chic",
      "desc": "Explore this collection in the official store.",
      "featured": false
    },
    {
      "id": "wl-1",
      "name": "Resort Ready",
      "availability": "pre-order",
      "price": null,
      "category": "Collections",
      "img": "assets/showrooms/wl-1.svg",
      "url": "https://wanderlustfashionstore.com/collections/resort-ready",
      "desc": "Explore this collection in the official store.",
      "featured": false
    },
    {
      "id": "wl-2",
      "name": "City Explorer",
      "availability": "pre-order",
      "price": null,
      "category": "Collections",
      "img": "assets/showrooms/wl-2.svg",
      "url": "https://wanderlustfashionstore.com/collections/city-explorer",
      "desc": "Explore this collection in the official store.",
      "featured": false
    },
    {
      "id": "wl-3",
      "name": "Night & Day",
      "availability": "pre-order",
      "price": null,
      "category": "Collections",
      "img": "assets/showrooms/wl-3.svg",
      "url": "https://wanderlustfashionstore.com/collections/night-and-day",
      "desc": "Explore this collection in the official store.",
      "featured": false
    }
  ]
},

    // ═══════════════════════════════════════════════════
    // CAFE SATIVA — cafe-sativa.com
    // "Sip. Smoke. Vibe." — VIRTUAL LOUNGE VENUE
    // NOT a coffee shop. Six spaces + membership tiers.
    // Physical Tenerife venue 2026.
    // ═══════════════════════════════════════════════════
    'cafe-sativa': {
      name: 'Cafe Sativa',
      tagline: 'Sip. Smoke. Vibe.',
      url: 'https://www.cafe-sativa.com',
      color: '#c09060',
      products: [
        { id: 'cs-001', name: 'VIP Membership', price: 24.99, category: 'Membership', img: 'assets/products/cs-candle.jpg', desc: 'Monthly VIP. All live events, exclusive VIP-only experiences, priority guest Q&A, 20% merch discount, priority seating when Tenerife opens 2026. 2.1K+ community members.', featured: true },
        { id: 'cs-002', name: 'Regular Membership', price: 9.99, category: 'Membership', img: 'assets/products/cs-tray.jpg', desc: 'Monthly access to all live events on The Stage, buy/sell in The Gallery art marketplace, event recordings library, and member badge with perks.' },
        { id: 'cs-003', name: 'The Stage — Live Events', price: 0, category: 'The Stage', img: 'assets/products/cs-tee.jpg', desc: '"At The Table" interview series + live music performances. Next: Chef Maria Santos cooking demo. Ahnika Merlot live set Fridays. Free with membership.' },
        { id: 'cs-004', name: 'The Kitchen — Cooking Class', price: 25, category: 'The Kitchen', img: 'assets/products/cs-tray.jpg', desc: 'Live cooking classes with international chefs. Next: Nordic-Spanish Fusion, Mon 7PM EST. Recipes, techniques, and community. 47 events hosted to date.' },
        { id: 'cs-005', name: 'The Gallery — Art Marketplace', price: 0, category: 'The Gallery', img: 'assets/products/cs-candle.jpg', desc: 'Art exhibitions, buy/sell original work, artist spotlights. Current exhibition: "Digital Dreams" — 23 pieces available. 156 artworks sold.' },
        { id: 'cs-006', name: 'The Cigar Lounge', price: 0, category: 'Cigar Lounge', img: 'assets/products/cs-tee.jpg', desc: 'Tastings, ratings, ASMR sessions, expert recommendations. This week: Cuban vs. Dominican Showdown. Cigar & Whiskey Pairing Experience Tuesdays.' },
        { id: 'cs-007', name: 'The Bar — Cocktails', price: 0, category: 'The Bar', img: 'assets/products/cs-tray.jpg', desc: 'Signature cocktails, mixology classes, spirit education. Cocktail of the Week: Canary Island Old Fashioned. Part of the virtual lounge experience.' },
      ]
    },

    // ═══════════════════════════════════════════════════
    // THE VERSE ALKEMIST — versealkemist.net (Shopify)
    // REAL IMAGES from Shopify CDN
    // ═══════════════════════════════════════════════════
    "verse-alkemist": {
  "name": "THE Verse Alkemist™",
  "tagline": "Alchemy in every verse.",
  "url": "https://www.versealkemist.net/shop",
  "color": "#c9a84c",
  "products": [
    {
      "id": "va-current-0",
      "name": "The Verse Alkemist™ Unisex Softstyle T-Shirt",
      "price": null,
      "category": "Merch",
      "url": "https://www.versealkemist.net/product/the-verse-alkemist-unisex-softstyle-t-shirt",
      "img": "assets/showrooms/tva-0.jpg",
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": true
    },
    {
      "id": "va-current-1",
      "name": "Country Drip / City Flex Letterman Jacket",
      "price": null,
      "category": "Merch",
      "url": "https://www.versealkemist.net/product/country-drip-city-flex-letterman-jacket",
      "img": null,
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    },
    {
      "id": "va-current-2",
      "name": "Country Drip / City Flex Snapback Trucker Cap",
      "price": null,
      "category": "Merch",
      "url": "https://www.versealkemist.net/product/country-drip-city-flex-snapback-trucker-cap",
      "img": null,
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    },
    {
      "id": "va-current-3",
      "name": "Country Drip, City Flex Women's Varsity Jacket",
      "price": null,
      "category": "Merch",
      "url": "https://www.versealkemist.net/product/country-drip-city-flex-women-s-varsity-jacket",
      "img": null,
      "desc": "See the official store for current sizes, colors, availability, and pricing.",
      "featured": false
    }
  ]
}

  },

  _panelOpen: false,
  _activeStore: null,
  _activeProduct: null,

  init() {
    this.createPanelDOM();
    this.createProductDisplays();
    console.log('[Catalog] Initialized — real images from CR, BiJaDi, H.O.E., TVA live sites');
  },

  createPanelDOM() {
    var panel = document.createElement('div');
    panel.id = 'product-panel';
    panel.className = 'hidden';
    panel.innerHTML =
      '<div class="pp-backdrop" onclick="ProductCatalog.closePanel()"></div>' +
      '<div class="pp-card">' +
        '<button class="pp-close" onclick="ProductCatalog.closePanel()">&times;</button>' +
        '<div class="pp-store-header">' +
          '<span id="pp-store-name"></span>' +
          '<span id="pp-store-tag"></span>' +
        '</div>' +
        '<div id="pp-product-grid"></div>' +
        '<div id="pp-product-detail" class="hidden">' +
          '<button class="pp-back" onclick="ProductCatalog.showGrid()">&larr; Back to products</button>' +
          '<div class="pp-detail-content">' +
            '<div class="pp-detail-visual" id="pp-detail-visual"></div>' +
            '<div class="pp-detail-info">' +
              '<h3 id="pp-detail-name"></h3>' +
              '<span id="pp-detail-cat" class="pp-cat-badge"></span>' +
              '<p id="pp-detail-desc"></p>' +
              '<div class="pp-detail-price" id="pp-detail-price"></div>' +
              '<a id="pp-detail-link" class="pp-shop-btn" target="_blank" rel="noopener">Shop Now &rarr;</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<a id="pp-store-link" class="pp-visit-store" target="_blank" rel="noopener">Visit Full Store &rarr;</a>' +
      '</div>';
    document.body.appendChild(panel);
  },

  createProductDisplays() {
    var scene = document.querySelector('a-scene');
    if (!scene) return;

    var storePositions = {
      'concrete-rose':    { base: [-10, 0, -8],  facing: 'right', offset: [1, 0, 0] },
      'bijadi':           { base: [10, 0, -8],   facing: 'left',  offset: [-1, 0, 0] },
      'faithfully-faded': { base: [-10, 0, -22], facing: 'right', offset: [1, 0, 0] },
      'hoe':              { base: [10, 0, -22],  facing: 'left',  offset: [-1, 0, 0] },
      'wanderlust':       { base: [-10, 0, -38], facing: 'right', offset: [1, 0, 0] },
      'cafe-sativa':      { base: [14, 0, -18],  facing: 'right', offset: [0, 0, -2], y: 2.1 },
      'verse-alkemist':   { base: [0, 0, -58],   facing: 'front', offset: [0, 0, 2] },
    };

    var self = this;

    Object.keys(storePositions).forEach(function(storeId) {
      var config = storePositions[storeId];
      var store = self.stores[storeId];
      if (!store || store.showroom) return;

      var featured = store.products.find(function(p) { return p.featured; }) || store.products[0];
      if (!featured) return;

      var sign = document.createElement('a-entity');
      var sx = config.base[0] + config.offset[0] * 3;
      // Default height 3.5m suits the primitive-shell stores. The new
      // CS wing has a 2.8m ceiling, so CS overrides to 2.1m to sit just
      // below the door lintel — outside the Foyer, visible from the
      // main corridor as a "this is the entrance" marker.
      var sy = (typeof config.y === 'number') ? config.y : 3.5;
      var sz = config.base[2] + config.offset[2];

      sign.setAttribute('position', sx + ' ' + sy + ' ' + sz);
      sign.setAttribute('class', 'clickable');
      sign.setAttribute('data-store-id', storeId);

      var rotY = config.facing === 'right' ? 90 : config.facing === 'left' ? -90 : 0;

      var imageHtml = '';
      if (featured.img) {
        imageHtml = '<a-plane width="1.8" height="1.2" position="0 -0.3 0.02" rotation="0 ' + rotY + ' 0" ' +
          'material="src: url(' + featured.img + '); transparent: true; opacity: 0.9; side: double" ' +
          'class="clickable"></a-plane>';
      }

      var priceText = featured.availability === 'pre-order' ? 'PRE-ORDER' : featured.price == null ? 'VIEW IN STORE' : (featured.price > 0 ? '$' + featured.price : 'FREE');

      sign.innerHTML =
        '<a-plane width="2.5" height="2" rotation="0 ' + rotY + ' 0" ' +
          'material="color: ' + store.color + '; opacity: 0.12; transparent: true; side: double"></a-plane>' +
        imageHtml +
        '<a-text value="TAP TO BROWSE" position="0 0.7 0" rotation="0 ' + rotY + ' 0" ' +
          'align="center" color="' + store.color + '" width="2.5" opacity="0.8"></a-text>' +
        '<a-text value="' + featured.name + '" position="0 -0.7 0" rotation="0 ' + rotY + ' 0" ' +
          'align="center" color="#fff" width="2"></a-text>' +
        '<a-text value="' + priceText + '" position="0 -0.95 0" rotation="0 ' + rotY + ' 0" ' +
          'align="center" color="' + store.color + '" width="2.5" font="mozillavr"></a-text>';

      scene.appendChild(sign);
      sign.addEventListener('click', function() { self.openStore(storeId); });
    });
  },

  openStore(storeId) {
    var store = this.stores[storeId];
    if (!store) return;
    if (store.showroom) { window.location.assign(store.showroom); return; }
    this._activeStore = storeId;
    this._panelOpen = true;
    var panel = document.getElementById('product-panel');
    panel.classList.remove('hidden');
    document.getElementById('pp-store-name').textContent = store.name;
    document.getElementById('pp-store-name').style.color = store.color;
    document.getElementById('pp-store-tag').textContent = store.tagline;
    document.getElementById('pp-store-link').href = store.url;
    document.getElementById('pp-store-link').style.borderColor = store.color;
    document.getElementById('pp-store-link').style.color = store.color;
    this.showGrid();
    if (typeof addChatMessage === 'function') {
      var guide = (window.MallState && window.MallState.currentGuide) || 'laviche';
      addChatMessage(guide, 'Browsing ' + store.name + ' \u2014 ' + store.tagline);
    }
  },

  showGrid() {
    var store = this.stores[this._activeStore];
    if (!store) return;
    var self = this;
    document.getElementById('pp-product-detail').classList.add('hidden');
    var grid = document.getElementById('pp-product-grid');
    grid.classList.remove('hidden');

    grid.innerHTML = store.products.map(function(p) {
      var visualContent;
      if (p.img) {
        visualContent = '<img src="' + p.img + '" alt="' + p.name + '" class="pp-item-img" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
          '<div class="pp-item-icon-fallback" style="display:none">' + self.getCategoryIcon(p.category) + '</div>';
      } else {
        visualContent = '<div class="pp-item-icon">' + self.getCategoryIcon(p.category) + '</div>';
      }
      var priceLabel = p.availability === 'pre-order' ? 'Pre-order' : p.price > 0 ? '$' + p.price : (p.price === 0 ? 'FREE' : '');

      return '<div class="pp-grid-item" onclick="ProductCatalog.showProduct(\'' + p.id + '\')" style="--accent: ' + store.color + '">' +
        '<div class="pp-item-visual" style="background: linear-gradient(135deg, ' + store.color + '22, ' + store.color + '08);">' +
          visualContent +
        '</div>' +
        '<div class="pp-item-info">' +
          '<span class="pp-item-name">' + p.name + '</span>' +
          '<span class="pp-item-price">' + priceLabel + '</span>' +
        '</div>' +
        (p.featured ? '<span class="pp-featured-badge">FEATURED</span>' : '') +
      '</div>';
    }).join('');
  },

  showProduct(productId) {
    var store = this.stores[this._activeStore];
    if (!store) return;
    var product = store.products.find(function(p) { return p.id === productId; });
    if (!product) return;
    this._activeProduct = productId;
    document.getElementById('pp-product-grid').classList.add('hidden');
    var detail = document.getElementById('pp-product-detail');
    detail.classList.remove('hidden');
    document.getElementById('pp-detail-name').textContent = product.name;
    document.getElementById('pp-detail-name').style.color = store.color;
    document.getElementById('pp-detail-cat').textContent = product.category;
    document.getElementById('pp-detail-cat').style.background = store.color + '22';
    document.getElementById('pp-detail-cat').style.color = store.color;
    document.getElementById('pp-detail-desc').textContent = product.desc;
    var priceLabel = product.availability === 'pre-order' ? 'Pre-order' : product.price > 0 ? '$' + product.price : (product.price === 0 ? 'FREE' : '');
    document.getElementById('pp-detail-price').textContent = priceLabel;
    document.getElementById('pp-detail-price').style.color = store.color;
    var link = document.getElementById('pp-detail-link');
    link.href = product.url || store.url;
    link.textContent = product.availability === 'pre-order' ? 'View pre-order in store →' : 'Shop Now →';
    link.style.background = store.color;
    var visual = document.getElementById('pp-detail-visual');
    if (product.img) {
      visual.innerHTML = '<img src="' + product.img + '" alt="' + product.name + '" class="pp-detail-img" ' +
        'onerror="this.style.display=\'none\'">';
      visual.style.background = 'linear-gradient(135deg, ' + store.color + '10, ' + store.color + '05)';
    } else {
      visual.style.background = 'linear-gradient(135deg, ' + store.color + '15, ' + store.color + '05)';
      visual.innerHTML = '<div style="font-size:48px;opacity:0.4">' + this.getCategoryIcon(product.category) + '</div>';
    }
  },

  closePanel() {
    this._panelOpen = false;
    document.getElementById('product-panel').classList.add('hidden');
  },

  getCategoryIcon(category) {
    var icons = {
      'Corset Dresses': '\uD83D\uDC57', 'Outerwear': '\uD83E\uDDE5', 'Varsity Edit': '\uD83C\uDFC6',
      'Romantic Lace': '\uD83C\uDF39', 'Accessories': '\uD83D\uDC8D',
      'B.E. Collection': '\u2728', 'Little B.E.': '\uD83D\uDC76',
      'Signature': '\uD83C\uDFF7', 'Streetwear': '\uD83D\uDC55', 'Essentials': '\uD83D\uDC5A',
      'Limited Edition': '\u2B50',
      'Hoodies': '\uD83E\uDDE5', 'Shorts': '\uD83E\uDE73', 'Jerseys': '\uD83C\uDFC0',
      'Tees': '\uD83D\uDC55', 'Swim': '\uD83D\uDC59', 'Women': '\uD83D\uDC57',
      'Airport Chic': '\u2708', 'Resort Ready': '\uD83C\uDF34', 'City Explorer': '\uD83C\uDFDB',
      'Night & Day': '\u2728',
      'Membership': '\u2B50', 'Events': '\uD83C\uDFAD', 'Experiences': '\uD83C\uDFA8',
      'The Stage': '\uD83C\uDFAD', 'The Kitchen': '\uD83D\uDC68\u200D\uD83C\uDF73', 'The Gallery': '\uD83C\uDFA8',
      'Cigar Lounge': '\uD83D\uDCA8', 'The Bar': '\uD83C\uDF78',
      'Merch': '\uD83C\uDFF7', 'Collections': '\uD83D\uDCE6', 'Music': '\uD83C\uDFB5',
    };
    return icons[category] || '\uD83C\uDFF7';
  },
};

document.addEventListener('DOMContentLoaded', function() {
  var scene = document.querySelector('a-scene');
  if (scene) {
    if (scene.hasLoaded) ProductCatalog.init();
    else scene.addEventListener('loaded', function() { ProductCatalog.init(); });
  }
});

window.ProductCatalog = ProductCatalog;
