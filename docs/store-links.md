# Mall store destinations

Verified December 5, 2026 using public HTTP requests and current storefront markup.

| Brand | Shopping or venue destination | Result |
| --- | --- | --- |
| Concrete Rose™ | https://www.concrete-rose.world/#shop | 200 |
| BiJaDi | https://www.bijadi.net/shop.html | 200 |
| Faithfully Faded® | https://www.faithfully-faded.com/#shop | 200 |
| H.O.E.™ | https://www.hoeonline.us/shop | 200 |
| Wanderlust | https://wanderlustfashionstore.com/collections | 200 |
| Café Sativa® | https://www.cafe-sativa.com | 200 |
| THE Verse Alkemist™ | https://www.versealkemist.net/shop | 200 |

Concrete Rose's `.co` domain returned 503 twice; `.world` is the custom domain on the active Vercel project and returns 200. This release uses `.world` for the showroom and its four verified product links.

The artist store's former `/cdn/shop/files/` image path returned 404. The Mall catalog now uses four product destinations from the current artist homepage, all verified 200. Only the T-shirt image downloaded successfully from the current store's image proxy; remaining artist products use the catalog's category fallback rather than broken legacy image URLs. No availability or historical price assertions were retained for those entries.

Product provenance for the five retail showrooms is in `assets/showrooms/products.json`. These are curated displays; authoritative pricing, stock, variants and checkout stay in each store.

## Validation

`node --test tests/brand-showroom.test.cjs` covers all three retail showrooms, their product destinations, doorway/collision/movement logic, existing entry/return routes, and canonical destinations for all seven stores. JavaScript syntax and whitespace checks pass.

The cloud browser has WebGL disabled. Product dialogs and images can be inspected there; full 3D rendering and visual movement verification require a WebGL-enabled browser. The room loading fallback keeps the official store links and product browser available.

## BiJaDi and Wanderlust rooms

BiJaDi uses official homepage imagery for B.E. Hoodie, B.E. Jogger, B.E. Essential Tee and the Little B.E. collection. Its current shop renders product cards dynamically with `data-slug` attributes but no product detail URLs or stable fragment anchors. Room cards therefore open the verified shop rather than inventing deep links. Current dispatch timing remains in the shop.

Wanderlust now uses the original October 31 collection mockups for Airport Chic, Resort Ready, City Explorer and Night & Day. Matching photographic viewports appear in the website catalog and 3D room. These remain draft design previews and collection portals; artwork pricing is excluded, and no stock claims are added. Source Drive files: 1dBu7aN6NmfB-selMDpm4xoVZ2SG-tSuK, 1DCfdGMjdgYnZmZRk3FdfpFECT_tEwmr4, 1i5NvLY2CFoXkUYuBrpWhXapluyk4iWa3, 1p0ZTqd3x12MLIgg10GaUFnlesbk156H7.

All five retail rooms reuse the measured room shell, collision boundaries, touch/keyboard controls and accessible collection dialog. BiJaDi uses pearl and charcoal materials; Wanderlust uses evergreen walls, brass accents and brown floors. Both have Mall directory links, entrance crossings and return spawns outside their thresholds. Eight automated tests pass after adding these rooms.
