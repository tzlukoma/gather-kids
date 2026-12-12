# Storybook hosting

Storybook always runs on synthetic MSW responses. It has no application credentials,
Supabase connection, or real family records. The generated worker is served only by
Storybook from `.storybook/public`, never the application public directory.

## Isolated Vercel project

Use the existing `tzlukomas-projects` team and a separate `gather-kids-storybook`
project. Keep the app project unchanged. Set framework **Other**, root directory
repository root, install command `npm ci`, build command `npm run build-storybook`,
and output directory `storybook-static`. Node is 22.x. Leave application environment
variables and integrations empty; do not copy the app project's settings or secrets.

The CLI configuration is `.storybook/vercel.json`. It is selected explicitly with
`--local-config`; it is not a repository-root configuration. Git integration uses
the matching project settings above. Preserve Vercel Authentication for previews.
X-Robots-Tag `noindex, nofollow` discourages indexing; it does not control access.

## Build and publish

From a clean checkout on the intended commit:

```bash
npm ci
npm run build-storybook
npx playwright install chromium
npm run test-storybook
```

After explicit Storybook deployment authorization, use the separate project only:

```bash
vercel deploy --scope tzlukomas-projects --project gather-kids-storybook --local-config .storybook/vercel.json
```

This creates a preview deployment. Do not add `--prod`, publish from the app's
linked `.vercel` project, or pull app environment variables. For Git builds, connect
this repository to the separate project and retain the settings above. Non-main
branches receive preview URLs. A stable main URL/publication is a separate choice;
preview authorization does not promote application production or Storybook main.

## Verify and update

Confirm the deployment is READY and its Git SHA matches the reviewed source. Open
`/?path=/story/features-administration-dashboard--populated`; sign into Vercel if
prompted. Verify the `gathersystem_admin` flag toggle in Controls and in Storybook's top
toolbar, both versions (Legacy off, GatherSystem on), all four states (`Populated`, `Loading`,
`Empty`, `Error`), and local acknowledgement/reset. All `/__storybook__/` responses must come
from the service worker. A missing/unhandled mock must fail instead of reaching an API.

The Error scenario preserves current app behavior: both dashboards log a warning and
show zero/empty fallback data. GatherSystem additionally provides local acknowledgement
and report shortcuts; Legacy has no acknowledgement button. These are real UI differences.

Publish later commits to this same isolated project for new preview URLs. Roll back by
using a previously verified Storybook deployment; do not change the application's
projects, domains, or release workflows. Source changes still follow the draft PR rule.
