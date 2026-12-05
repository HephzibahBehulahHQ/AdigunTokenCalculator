# Production deployment

The product's public domain is served by the Cloudflare Worker. `.github/workflows/cloudflare-production.yml` is its production publisher. The former Pages workflow was retired because its separately built bundle was being checked against the Cloudflare-served domain, producing missing-asset errors.

1. Merge a reviewed change after **Build and test** passes.
2. The successful main verification triggers **Publish verified TokenCalculator to Cloudflare**. Manual publication from main is also available.
3. The release guard selects the tested source revision, checks the repository and event, requires successful CI for that exact revision, and checks that main has not advanced. It repeats the revision check immediately before publication.
4. The publisher builds with the existing optional-account configuration, deploys the Worker and assets together, then verifies every published artifact byte and the actual calculator/localisation/browser workflows against the custom domain. The production account endpoint is checked separately.
5. The public-product notification workflow runs after successful Cloudflare publication. Instant catalogue dispatch needs HB_PUBLIC_CATALOG_TOKEN; scheduled catalogue discovery remains available.

The grey lockfile job belongs to an older maintenance branch and is intentionally skipped on main. The main verification job still runs the locked dependency installation, full test suite, build and artifact verifier.
