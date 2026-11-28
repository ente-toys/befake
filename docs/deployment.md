# Cloudflare Pages

BeFake exports static files to `out/`. The app runs in the browser; it needs no
Worker, server adapter, bindings, or application secrets.

## Create the Pages project

In Cloudflare, open Workers & Pages → Create application → Pages → Import an
existing Git repository. Connect `ente-toys/befake` with these settings:

| Setting | Value |
| --- | --- |
| Project name | `befake` (or `befake-pages` if unavailable) |
| Production branch | `main` |
| Framework preset | Next.js (Static HTML Export) |
| Build command | `npm run build` |
| Build output directory | `out` |
| Root directory | Leave blank (repository root) |
| Build system | Version 3 |

Node.js is pinned to `24.22.1` in `.node-version`. Leave `NODE_VERSION` unset,
or set it to that same version if the dashboard requires an override. No other
environment variables are needed. Do not copy the old Gemini secret or configure
an OpenNext deploy command. Pages publishes `out/` after the build.

## Move the domain

1. Deploy and check the generated `*.pages.dev` address first: Home, Reels,
   Stories, Messages, sharing, posting, and refresh/reset behavior.
2. In the old BeFake Worker, enable Settings → Builds → Disable builds so it
   stops attempting deployments from the same repository.
3. When ready to switch, remove `befa.ke` from the old Worker's Domains / Domains
   & Routes section. Remove any old Worker route covering that hostname too.
4. In the new Pages project, open Custom domains → Set up a domain, enter
   `befa.ke`, and accept the DNS change Cloudflare proposes. Add any other
   hostname you currently serve, such as `www.befa.ke`, separately if needed.
5. Wait for the domain to become Active, then verify the app at `https://befa.ke`.
   Keep the old Worker until the new domain works; it can then be deleted along
   with its unused Gemini secret.

The old Worker's unavailable build token is not used by this Pages Git
deployment. Creating the Pages project and moving the domain are dashboard
changes; pushing the repository changes does not perform them.

References: [Next.js static exports on Pages](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/),
[build versions](https://developers.cloudflare.com/pages/configuration/build-image/),
[custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/).
