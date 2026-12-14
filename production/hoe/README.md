# H.O.E. apparel production checkpoint

The satin concrete floor is in the showroom revision associated with the parent commit. The burnt-orange tee here is a draft and there is no showroom integration on this branch. The mesh uses separate front and back cotton panels with physical thickness, collar and hem binding. The chest artwork uses the official H.O.E. logo. Compare the silhouette, orange shade and proportional logo placement against the brand's product photo before using it with the mannequin.

To reproduce the three physical color references, download the official logo into this folder as `wordmark.webp` from https://mall.truskool.net/assets/showrooms/hoe-approved-logo.webp, run `python colors.py` (Pillow and NumPy), then `blender -b -P build-tee.py -- burnt-orange`. Use `burgundy` and `black` as the other variant arguments.

The black dad hat is also included as a draft with a six-panel crown, topstitching, curved bill and the official embroidered mark. After running the color script, reproduce it with `blender -b -P build-cap.py`. The three-quarter view is included for review.

Pending: full-size mannequin and fitting, rack apparel besides the tee, bay close-up and floor reflection validation. Review production camera views with normal controls at mobile and desktop widths before attaching these assets to showroom displays.

## Entrance and tee bay preview

The branch-only showroom includes a 1.80 m graphite mannequin in the burnt-orange tee and embroidered black dad hat, plus a rack with a three-dimensional version of each stocked tee color and wood-and-metal hangers. The mannequin uses neutral display trousers and shoes. It occupies the left of the entrance, outside the central path. The tee and cap retain separate product actions. The remaining garment categories require product-specific 3D meshes and further material and reflection work.

Rebuild the display with `blender -b -P build-mannequin.py` from this folder, keeping the draft cap and tee GLBs next to the script. See `mannequin-preview.jpg` for a standalone three-quarter rendering. The finished showroom milestone is pending and this staging branch is separate from public production.
