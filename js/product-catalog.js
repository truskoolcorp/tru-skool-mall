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
    "id": "cr-1",
    "name": "Varsity Jacket",
    "price": null,
    "category": "Outerwear",
    "img": "assets/showrooms/cr-1.jpg",
    "url": "https://www.concrete-rose.world/product/varsity-jacket",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-varsity-skirt",
    "name": "Varsity Skirt",
    "price": null,
    "category": "Outerwear",
    "img": "https://www.concrete-rose.world/images/CR_Skirt.png",
    "url": "https://www.concrete-rose.world/product/varsity-skirt",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-2",
    "name": "Varsity Jacket & Skirt Set",
    "price": null,
    "category": "Outerwear",
    "img": "assets/showrooms/cr-2.jpg",
    "url": "https://www.concrete-rose.world/product/varsity-jacket-skirt-set",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-0",
    "name": "Concrete Rose Dress",
    "availability": "pre-order",
    "price": null,
    "category": "Dresses",
    "img": "assets/showrooms/corset-cream-front-back.webp",
    "url": "https://www.concrete-rose.world/product/concrete-rose-dress",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-steel-bloom-corset-dress",
    "name": "Steel Bloom Corset Dress",
    "availability": "pre-order",
    "price": null,
    "category": "Dresses",
    "img": "assets/showrooms/corset-black-front-back.webp",
    "url": "https://www.concrete-rose.world/product/steel-bloom-corset-dress",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-two-tone-trench-coat",
    "name": "Two-Tone Trench Coat",
    "availability": "pre-order",
    "price": null,
    "category": "Outerwear",
    "img": "https://www.concrete-rose.world/images/two-tone-trench.png",
    "url": "https://www.concrete-rose.world/product/two-tone-trench-coat",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-garden-district-corset-dress",
    "name": "Garden District Corset Dress",
    "availability": "pre-order",
    "price": null,
    "category": "Dresses",
    "img": "assets/showrooms/corset-sage-front-back.webp",
    "url": "https://www.concrete-rose.world/product/garden-district-corset-dress",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-convertible-belt-clutch",
    "name": "Convertible Belt Clutch",
    "availability": "pre-order",
    "price": null,
    "category": "Accessories",
    "img": "https://www.concrete-rose.world/images/clutch.png",
    "url": "https://www.concrete-rose.world/product/convertible-belt-clutch",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-petal-lace-hoodie-dress",
    "name": "Petal Lace Hoodie Dress",
    "availability": "pre-order",
    "price": null,
    "category": "Dresses",
    "img": "https://www.concrete-rose.world/images/lace-hoodie-dress.png",
    "url": "https://www.concrete-rose.world/product/petal-lace-hoodie-dress",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-cloud-nine-loungewear-set",
    "name": "Cloud Nine Loungewear Set",
    "availability": "pre-order",
    "price": null,
    "category": "Loungewear",
    "img": "https://www.concrete-rose.world/images/loungewear-set.png",
    "url": "https://www.concrete-rose.world/product/cloud-nine-loungewear-set",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-rose-top-handle-bag",
    "name": "Rose Top-Handle Bag",
    "availability": "pre-order",
    "price": null,
    "category": "Accessories",
    "img": "https://www.concrete-rose.world/images/rose-top-handle-bag.png",
    "url": "https://www.concrete-rose.world/product/rose-top-handle-bag",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-rose-petal-mini-clutch",
    "name": "Rose Petal Mini Clutch",
    "availability": "pre-order",
    "price": null,
    "category": "Accessories",
    "img": "https://www.concrete-rose.world/images/rose-petal-clutch.png",
    "url": "https://www.concrete-rose.world/product/rose-petal-mini-clutch",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
    "id": "cr-cream-wool-belted-coat",
    "name": "Cream Wool Belted Coat",
    "availability": "pre-order",
    "price": null,
    "category": "Outerwear",
    "img": "https://www.concrete-rose.world/images/cream-wool-coat.png",
    "url": "https://www.concrete-rose.world/product/cream-wool-belted-coat",
    "desc": "See the official store for current sizes, colors, availability, and pricing."
  },
  {
  "id": "cr-4-white-varsity",
  "name": "Varsity Jacket & Skirt Set — White",
  "availability": "pre-order",
  "price": null,
  "category": "Outerwear",
  "img": "assets/showrooms/varsity-white-preorder.webp",
  "url": "https://www.concrete-rose.world/product/varsity-jacket-skirt-set-white",
  "desc": "White Varsity jacket and matching burgundy skirt. Pre-order."
},
  {
    "id": "cr-3",
    "name": "Varsity Complete Look",
    "availability": "preview",
    "price": null,
    "category": "Outerwear",
    "img": "assets/showrooms/cr-3.jpg",
    "url": "https://www.concrete-rose.world/product/varsity-complete-look",
    "desc": "Styling preview. Checkout is unavailable."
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
    },
    {
      "id": "wl-cashmere-travel-wrap",
      "name": "Cashmere Travel Wrap",
      "category": "Airport Chic",
      "img": "https://wanderlustfashionstore.com/catalog/finished/wrap.webp",
      "url": "https://wanderlustfashionstore.com/shop/cashmere-travel-wrap",
      "availability": "preview"
    },
    {
      "id": "wl-convertible-travel-dress",
      "name": "Convertible Travel Dress",
      "category": "Airport Chic",
      "img": "https://wanderlustfashionstore.com/catalog/finished/travel-dress.webp",
      "url": "https://wanderlustfashionstore.com/shop/convertible-travel-dress",
      "availability": "preview"
    },
    {
      "id": "wl-elevated-lounge-set",
      "name": "Elevated Lounge Set",
      "category": "Airport Chic",
      "img": "https://wanderlustfashionstore.com/catalog/finished/hoodie.webp",
      "url": "https://wanderlustfashionstore.com/shop/elevated-lounge-set",
      "availability": "preview"
    },
    {
      "id": "wl-silk-button-down",
      "name": "Silk Button-Down",
      "category": "Airport Chic",
      "img": "https://wanderlustfashionstore.com/catalog/finished/shirt.webp",
      "url": "https://wanderlustfashionstore.com/shop/silk-button-down",
      "availability": "preview"
    },
    {
      "id": "wl-stretch-ponte-pants",
      "name": "Stretch Ponte Pants",
      "category": "Airport Chic",
      "img": "https://wanderlustfashionstore.com/catalog/finished/ponte.webp",
      "url": "https://wanderlustfashionstore.com/shop/stretch-ponte-pants",
      "availability": "preview"
    },
    {
      "id": "wl-structured-tote-bag",
      "name": "Structured Tote Bag",
      "category": "Airport Chic",
      "img": "https://wanderlustfashionstore.com/catalog/finished/tote.webp",
      "url": "https://wanderlustfashionstore.com/shop/structured-tote-bag",
      "availability": "preview"
    },
    {
      "id": "wl-breezy-wide-leg-pants",
      "name": "Breezy Wide-Leg Pants",
      "category": "Resort Ready",
      "img": "https://wanderlustfashionstore.com/catalog/resort-ready-2.jpg",
      "url": "https://wanderlustfashionstore.com/shop/breezy-wide-leg-pants",
      "availability": "preview"
    },
    {
      "id": "wl-crochet-cover-up",
      "name": "Crochet Cover-Up",
      "category": "Resort Ready",
      "img": "https://wanderlustfashionstore.com/catalog/resort-ready-3.jpg",
      "url": "https://wanderlustfashionstore.com/shop/crochet-cover-up",
      "availability": "preview"
    },
    {
      "id": "wl-linen-maxi-dress",
      "name": "Linen Maxi Dress",
      "category": "Resort Ready",
      "img": "https://wanderlustfashionstore.com/catalog/resort-ready-0.jpg",
      "url": "https://wanderlustfashionstore.com/shop/linen-maxi-dress",
      "availability": "preview"
    },
    {
      "id": "wl-raffia-beach-tote",
      "name": "Raffia Beach Tote",
      "category": "Resort Ready",
      "img": "https://wanderlustfashionstore.com/catalog/finished/raffia.webp",
      "url": "https://wanderlustfashionstore.com/shop/raffia-beach-tote",
      "availability": "preview"
    },
    {
      "id": "wl-sunset-wrap-dress",
      "name": "Sunset Wrap Dress",
      "category": "Resort Ready",
      "img": "https://wanderlustfashionstore.com/catalog/resort-ready-4.jpg",
      "url": "https://wanderlustfashionstore.com/shop/sunset-wrap-dress",
      "availability": "preview"
    },
    {
      "id": "wl-tropical-print-sarong",
      "name": "Tropical Print Sarong",
      "category": "Resort Ready",
      "img": "https://wanderlustfashionstore.com/catalog/resort-ready-1.jpg",
      "url": "https://wanderlustfashionstore.com/shop/tropical-print-sarong",
      "availability": "preview"
    },
    {
      "id": "wl-high-waist-trousers",
      "name": "High-Waist Trousers",
      "category": "City Explorer",
      "img": "https://wanderlustfashionstore.com/catalog/city-explorer-1.jpg",
      "url": "https://wanderlustfashionstore.com/shop/high-waist-trousers",
      "availability": "preview"
    },
    {
      "id": "wl-leather-crossbody",
      "name": "Leather Crossbody",
      "category": "City Explorer",
      "img": "https://wanderlustfashionstore.com/catalog/finished/crossbody.webp",
      "url": "https://wanderlustfashionstore.com/shop/leather-crossbody",
      "availability": "preview"
    },
    {
      "id": "wl-merino-turtleneck",
      "name": "Merino Turtleneck",
      "category": "City Explorer",
      "img": "https://wanderlustfashionstore.com/catalog/finished/merino.webp",
      "url": "https://wanderlustfashionstore.com/shop/merino-turtleneck",
      "availability": "preview"
    },
    {
      "id": "wl-structured-midi-dress",
      "name": "Structured Midi Dress",
      "category": "City Explorer",
      "img": "https://wanderlustfashionstore.com/catalog/finished/midi.webp",
      "url": "https://wanderlustfashionstore.com/shop/structured-midi-dress",
      "availability": "preview"
    },
    {
      "id": "wl-tailored-blazer",
      "name": "Tailored Blazer",
      "category": "City Explorer",
      "img": "https://wanderlustfashionstore.com/catalog/finished/blazer.webp",
      "url": "https://wanderlustfashionstore.com/shop/tailored-blazer",
      "availability": "preview"
    },
    {
      "id": "wl-wool-coat",
      "name": "Wool Coat",
      "category": "City Explorer",
      "img": "https://wanderlustfashionstore.com/catalog/finished/coat.webp",
      "url": "https://wanderlustfashionstore.com/shop/wool-coat",
      "availability": "preview"
    },
    {
      "id": "wl-convertible-cardigan",
      "name": "Convertible Cardigan",
      "category": "Night & Day",
      "img": "https://wanderlustfashionstore.com/catalog/night-and-day-2.jpg",
      "url": "https://wanderlustfashionstore.com/shop/convertible-cardigan",
      "availability": "preview"
    },
    {
      "id": "wl-day-to-night-jumpsuit",
      "name": "Day-to-Night Jumpsuit",
      "category": "Night & Day",
      "img": "https://wanderlustfashionstore.com/catalog/night-and-day-1.jpg",
      "url": "https://wanderlustfashionstore.com/shop/day-to-night-jumpsuit",
      "availability": "preview"
    },
    {
      "id": "wl-evening-clutch",
      "name": "Evening Clutch",
      "category": "Night & Day",
      "img": "https://wanderlustfashionstore.com/catalog/finished/clutch.webp",
      "url": "https://wanderlustfashionstore.com/shop/evening-clutch",
      "availability": "preview"
    },
    {
      "id": "wl-reversible-slip-dress",
      "name": "Reversible Slip Dress",
      "category": "Night & Day",
      "img": "https://wanderlustfashionstore.com/catalog/night-and-day-0.jpg",
      "url": "https://wanderlustfashionstore.com/shop/reversible-slip-dress",
      "availability": "preview"
    },
    {
      "id": "wl-statement-earrings",
      "name": "Statement Earrings",
      "category": "Night & Day",
      "img": "https://wanderlustfashionstore.com/catalog/night-and-day-4.jpg",
      "url": "https://wanderlustfashionstore.com/shop/statement-earrings",
      "availability": "preview"
    },
    {
      "id": "wl-versatile-palazzo-pants",
      "name": "Versatile Palazzo Pants",
      "category": "Night & Day",
      "img": "https://wanderlustfashionstore.com/catalog/night-and-day-3.jpg",
      "url": "https://wanderlustfashionstore.com/shop/versatile-palazzo-pants",
      "availability": "preview"
    }
  ]
},

    // ═══════════════════════════════════════════════════
    // CAFE SATIVA — cafe-sativa.com
    // "Sip. Smoke. Vibe." — VIRTUAL LOUNGE VENUE
    // Official venue pages own current prices, availability and event schedules.
    'cafe-sativa': {
      name: 'Café Sativa®',
      tagline: 'SIP | SMOKE | VIBE',
      url: 'https://www.cafe-sativa.com',
      color: '#c09060',
      products: [
        { id: 'cs-001', name: 'VIP Membership', category: 'Membership', url: 'https://www.cafe-sativa.com/membership', desc: 'See current VIP membership benefits and pricing.', featured: true },
        { id: 'cs-002', name: 'Regular Membership', category: 'Membership', url: 'https://www.cafe-sativa.com/membership', desc: 'Compare current Café Sativa membership options.' },
        { id: 'cs-003', name: 'The Stage', category: 'The Stage', url: 'https://www.cafe-sativa.com/stage', desc: 'See current programming and replays.' },
        { id: 'cs-004', name: 'Five Tables, One Kitchen', category: 'The Kitchen', url: 'https://www.cafe-sativa.com/kitchen/five-tables-one-kitchen?from=mall', desc: 'Preview Andromeda’s recipes and find the digital cookbook.' },
        { id: 'cs-005', name: 'The Gallery', category: 'The Gallery', url: 'https://www.cafe-sativa.com/gallery', desc: 'Browse the current exhibition and available artwork.' },
        { id: 'cs-006', name: 'VIP Cigar Lounge', category: 'Cigar Lounge', url: 'https://www.cafe-sativa.com/cigar-lounge', desc: 'Explore the lounge and its listening room.' },
        { id: 'cs-007', name: 'The Horseshoe Bar', category: 'The Bar', url: 'https://www.cafe-sativa.com/bar', desc: 'Explore the bar and its pairings.' },
        { id: 'cs-008', name: 'Cold Stoned', category: 'Gelato', url: 'https://www.cafe-sativa.com/cold-stoned', desc: 'See Freya’s gelato lineup.' },
        { id: 'cs-009', name: 'At the Table', category: 'Conversations', url: 'https://www.cafe-sativa.com/at-the-table', desc: 'Catch up on Café Sativa conversations.' },
        { id: 'cs-010', name: 'Events & courtyard programming', category: 'Events', url: 'https://www.cafe-sativa.com/events', desc: 'See the current event calendar.' },
      ],
    },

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
