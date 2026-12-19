# H.O.E. apparel production checkpoint

The satin concrete floor is in the showroom revision associated with the parent commit. The burnt-orange tee here is a draft and there is no showroom integration on this branch. The mesh uses separate front and back cotton panels with physical thickness, collar and hem binding. The chest artwork uses the official H.O.E. logo. Compare the silhouette, orange shade and proportional logo placement against the brand's product photo before using it with the mannequin.

To reproduce the three physical color references, download the official logo into this folder as `wordmark.webp` from https://mall.truskool.net/assets/showrooms/hoe-approved-logo.webp, run `python colors.py` (Pillow and NumPy), then `blender -b -P build-tee.py -- burnt-orange`. Use `burgundy` and `black` as the other variant arguments.

The black dad hat is also included as a draft with a six-panel crown, topstitching, curved bill and the official embroidered mark. After running the color script, reproduce it with `blender -b -P build-cap.py`. The three-quarter view is included for review.

Pending: full-size mannequin and fitting, rack apparel besides the tee, bay close-up and floor reflection validation. Review production camera views with normal controls at mobile and desktop widths before attaching these assets to showroom displays.

## Entrance and tee bay preview

The branch-only showroom includes a 1.80 m graphite mannequin in the burnt-orange tee and embroidered black dad hat, plus a rack with a three-dimensional version of each stocked tee color and wood-and-metal hangers. The mannequin uses neutral display trousers and shoes. It occupies the left of the entrance, outside the central path. The tee and cap retain separate product actions. The remaining garment categories require product-specific 3D meshes and further material and reflection work.

Rebuild the display with `blender -b -P build-mannequin.py` from this folder, keeping the draft cap and tee GLBs next to the script. See `mannequin-preview.jpg` for a standalone three-quarter rendering. The finished showroom milestone is pending and this staging branch is separate from public production.

## WorldGen fitting checkpoint

The branch combines the WorldGen architecture with the current mall build and its room release checks. In a local review session, serve the checkout on a development server that exposes this folder and open `/hoe-showroom.html?room=hoe-fit-review`. The Vercel build excludes `production/` from the public output. The ordinary showroom entry point does not request these draft assets.

The 1.80 m entrance mannequin now replaces the miniature in this fitting view. The cap and burnt-orange tee open separate product cards. The left rail uses three catalog colors with a full mesh and hanger for each. The review includes the modeled rail and cabinet, reduced shelf-light intensity, softer ceiling texture, and a satin floor finish driven by the existing indoor light probe. The mobile layout puts the category buttons under the navigation and frames the mannequin from the entry.

Before promotion, compare the tee, hat, and remaining apparel against product reference photos at normal and close viewing distances. Complete the product-specific hoodie, tank, and sweatpant meshes and verify their merchandising, fixture details, lighting, clear movement, and the full catalog on desktop and mobile. Keep the fitting assets out of the public build until they pass visual review.

### Fitting review results

Chromium renders at 390×820 and 1280×720 showed the mannequin, entrance, and tee bay. The 1.804 m mannequin meets the floor and blocks its own footprint. The center walk checks passed from the entrance to the rear. The tee, hat, and rack actions opened the corresponding product cards. All 39 catalog records match production byte for byte, including shopping destinations. The indoor probe reached the floor material and the release checks passed. The build excluded the draft GLBs.

The reference uses softer contrast and less saturated orange than the fitting renders. Fabric depth, leg and hand detail, and embroidered hat readability still need close-up work. Verify that long hems clear folded stock and use product-specific models for the unfinished bays. The floor reads mostly matte at the entrance even with the probe loaded. The desktop close-up passed at 1280 px after the 1440 px screenshot capture timed out in software rendering. The canonical public URL still serves the older showroom and its draft mannequin URL returned 404.

## Stocked premium hoodie fitting

The fitting view now models the black and burgundy premium pullover on the right-hand rail. It uses the silhouettes, kangaroo pocket, ribbing, drawcords, and chest artwork shown in the current product photos for `hoe-1` and `hoe-3`. Each color opens its existing catalog card. The replacement rail fits over the existing cabinet and leaves the center aisle clear.

To rebuild, crop `assets/showrooms/hoe-approved-logo.webp` to its alpha bounds and save it as `hoodie-mark.png` in the intended output folder. Run `blender -b -P production/hoe/build-hoodie.py -- /path/to/output`. Copy the resulting GLB into this production folder for local fitting. The burgundy uses the same mesh with separate fleece, rib, seam, and cord colors.

The production showroom still serves the reviewed WorldGen room. The fitting branch uses the latest public catalog and room release checks. Its draft paths are excluded from the public build. The hoodie still needs low-detail geometry for mobile release and closer cloth and color comparison against the photos. Tank tops and sweatpants still need their own modeled displays.

## Tank and fleece jogger fitting

The right-hand cabinet now carries the two stocked premium hoodies alongside the black tank and the black fleece sweatpants. The tank uses the catalog scoop neckline and broad chest print. The joggers have tapered legs, cuffs, an elastic waistband, waist drawcords, and a thigh print projected onto the modeled fabric. The hanger clips let the joggers hang above the existing cabinet without reducing the aisle. Each position retains its catalog product link.

To reproduce the fitting, prepare the same cropped `hoodie-mark.png` as for the hoodie, then run `blender -b -P production/hoe/build-tank-and-joggers.py -- /path/to/output`. Copy the resulting GLB into this folder. The preview loads both garment packs before replacing the prior right-hand display. The static release excludes this folder.

The 390 px and 1280 px browser checks opened all four right-hand product cards and counted 39 catalog entries. The lowest garment clears the cabinet by about 11 cm. The center path checks passed. The reference still calls for a final lighting and concrete reflection pass, finer cloth and fixture detail, and verification of the complete production room at both sizes.

## Concrete and lighting fitting

The fitting view now projects soft reflections from the modeled track heads onto the concrete according to the viewer's angle. A single small ceiling texture supplies the highlights without a second render of the room. The concrete retains the honed grain and scored joints. The rack lights aim lower and use less intensity, leaving more separation between the plaster and the apparel.

Keep this finish behind the fitting route until it can be assessed with the completed apparel and entrance presentation. Inspect the visible light pools while approaching the racks and from the entrance, check that the concrete grain remains visible, and compare the result against the boutique reference at desktop and phone sizes.

## Entrance color and fixture contact

The burnt-orange jersey on the full-size entrance mannequin and the tee rail is calibrated against the stocked tee photograph. The adjustment affects the orange fabric while preserving the white artwork. The floor material now shades the concrete beside the cabinet bases and the rear bench. It adds the mannequin's footprint after the mannequin loads. The track-light reflections remain visible from the aisle.

The fitting still needs a final visual comparison of the full room against the boutique reference before promotion. In particular, check the mannequin pose and fabric close-up, the finish and proportion of the display cases, and floor and rack lighting from several waypoints.

## Merchandising fixture fitting

The right apparel bay now has a burnt-umber backing, recessed steel seams, and an oiled oak shelf with folded jersey stock. The new pieces use the cabinet and gallery wall as their anchors. The rail sits slightly closer to the cabinet front so the garments clear the backing. The center aisle retains its full walkable width. The phone entrance view tilts down slightly to show more of the storefront and less of the ceiling above it.

Review the new bay with the four existing product selections and confirm that the jogger cuff hangs above the counter. The shelf stacks are drawn as instances of the existing folded jersey geometry. The draft fixture and garments are confined to the fitting view.
