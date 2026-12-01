# The Engineering Frontier

Ashton Kessler’s mechanical engineering portfolio. The site builds from the files already in this repository.

## Preview

With Node.js 24, run `npm ci --ignore-scripts` and then `node scripts/build.mjs`, then serve `_site/` with a static HTTP server. The Models page provides original CAD downloads and in-browser previews for supported STEP, 3MF, STL, and OBJ meshes. The Papers page link to this repository’s source files.

## Deploy

In GitHub, select **Settings → Pages → Build and deployment → GitHub Actions**. The workflow in `.github/workflows/pages.yml` builds and deploys on pushes to `main`. It can also run manually from the Actions tab.

For local builds that include repository links, set `PORTFOLIO_REPOSITORY=StBonifacethetruth/StBonifacethetruth.github.io`.

Add CAD under `Model/`. Additional top-level project folders automatically receive their own page.

Add the homepage gallery images to `Pictures for Website/`. The build includes JPEG, PNG, WebP, AVIF, and GIF files, including nested folders. Use descriptive filenames for the gallery captions.
