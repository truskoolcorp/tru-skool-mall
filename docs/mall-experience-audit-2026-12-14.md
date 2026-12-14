# Tru Skool Mall experience audit — 14 December 2026

## Live checks

The route sweep returned HTTP 200 for the mall, directory, installation page, five fashion showrooms, record store, Café Sativa walkthrough and seven standalone Café rooms. The public Café homepage, events, membership, Stage, Gallery, Kitchen, Bar and Cigar Lounge also returned HTTP 200. The standalone public-site `/courtyard` route returned 404. The room shortcut therefore links to the live event calendar for details and the existing 3D walkthrough for entry.

HTTP results confirm route availability. They do not establish camera behavior, media delivery, member entitlements or payment completion.

| Area | Finding | Improvement |
| --- | --- | --- |
| Mall entry and directory | Navigation required scanning a catalog organized by brand | Added product and room search alongside location shortcuts and saved products |
| Café Sativa | Eight rooms were already mapped in the walkthrough, but the quick directory omitted their direct jump links | Added direct room entry, venue details and calendar links. Removed idle collision work in the walkthrough |
| Wanderlust | Four fashion models represented a small share of the publicly listed collection | Added 24 verified design previews to the showroom catalog and directory. Kept the four featured 3D displays and existing pre-order links |
| Wanderlust interiors | Exit exposed the exterior background and wall decor did not cover the main gallery | Added the indoor concourse sightline, Tenerife window photograph, destination map, clock, keepsakes and three wall-aligned carpets |
| Concrete Rose, Faithfully Faded, BiJaDi and H.O.E. | All four production entries responded | Recheck actual product-and-variant mapping, entry composition, movement and lighting on desktop and mobile before promoting asset changes |
| THE Verse Alkemist | Production record-store route responded and the existing room-monitor unit suite passed | Verify current releases, media controls, listening-booth spacing and merchandising in the scene |
| Café room routes | Standalone bar, cigar, gelato, courtyard, culinary, main lounge and smoke lounge routes responded | Follow through each room's full interaction, including ticket and member-only paths with authorized test accounts |

## Production priorities

1. Measure load-to-walk and interaction latency on real mobile hardware. The Café walkthrough GLB is 23 MB and the Wanderlust scene GLB is 17 MB before transport. Profile meshes, textures, lights and interactive media before committing quality changes.
2. Build photo-grounded fixture and apparel approval views from the actual visitor camera. Verify product-specific variants, wall and floor contact, cloth drape and photographs under the final scene lighting.
3. Make verified live content and current products easier to reach. Use the existing event calendar, official checkout pages, product deep links and campaign tags. Measure room-to-offer clicks before assessing revenue impact. Future offers should use verified availability and terms.

## References

- [Matterport guided tours](https://support.matterport.com/s/article/Create-a-Guided-Tour?language=en_US)
- [Matterport retail tags and product links](https://go.matterport.com/smallbusiness)
- [Shopify interaction latency guidance](https://shopify.dev/docs/storefronts/themes/best-practices/performance/understanding-inp)
- [Wanderlust official collections](https://wanderlustfashionstore.com/collections)
