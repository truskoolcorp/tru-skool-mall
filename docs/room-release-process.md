# Mall room releases

The public domain is assigned to the Vercel production deployment of the mall project. The observed production deployments were built from GitHub `main`. Separate branches can be reviewed using their Vercel preview URLs. A newer preview does not update the public domain.

For a room release, integrate only its reviewed changes and required assets into current `main`. Verify movement, key interactions and the normal arrival view on both desktop and mobile before promotion. After the deployment is ready, check the public URL and confirm that the expected build came from the merged commit. Do not promote a stale preview as a substitute for integrating the room.

Vercel runs `node scripts/check-room-release.cjs` as its build command. It rejects a checkout that drops the agreed production fireplace components, aligned screens, or protected Wanderlust fixtures. Run the same command locally to check a candidate and add matching checks when promoting new room features. Use `node scripts/check-room-release.cjs --live` after deployment to check the public HTML and code. These checks cover known regressions in the deployment inputs. Screenshot and interaction review still cover geometry, lighting, gameplay and catalog accuracy.

The H.O.E. integration remains under review on `hoe-showroom-integration-review`. Its unapproved visuals and apparel are outside the production checks until the production milestone ships.
