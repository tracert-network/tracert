# tracert.site

The public face of [Tracert](../README.md) — human routes, an agent entry point, capability pages and machine exports, **all generated from the [registry](../registry/) at build time.** No hand-maintained marketing for a capability: every fact on a capability page comes from its TRACE Manifest.

Next.js (App Router), fully static. Zero UI dependencies; a small hand-rolled design system that adapts to light and dark. Type is IBM Plex Sans and Mono, committed in [`src/fonts/`](src/fonts/) and loaded with `next/font/local`, so the build needs no network for fonts.

## Develop

```bash
npm ci
npm run dev     # http://localhost:3000
npm run build   # static export of every route
```

The site reads the registry from a sibling `../registry` by default. Point elsewhere with `TRACERT_REGISTRY_DIR`. After changing manifests, rebuild — pages are baked at build time.

## Routes

**Human:** `/` (routes first: the saving, the launch topic, three ways to give an agent routes, then the registry) · `/about` · `/publish` · `/use` · `/capabilities` · `/capabilities/<id>`

**Machine:**

| URL | Serves |
|---|---|
| `/llms.txt` | This site, summarized for language models |
| `/index.json` | The registry snapshot — every capability with status, pricing, media types, manifest URL |
| `/schemas/manifest/v0.1` | TRACE Manifest JSON Schema (served at its own `$id`) |
| `/schemas/receipt/v0.1` | TRACE Receipt JSON Schema (served at its own `$id`) |
| `/capabilities/<id>/manifest.json` | One capability's canonical manifest, with an `X-Tracert-Manifest-Hash` header |

## Deploy (Vercel)

The app lives in this `site/` subdirectory of the monorepo. In the Vercel project, set **Root Directory = `site`**; the framework preset is Next.js. The build reads `../registry`, which the registry-directory resolver locates from either the `site` root or the repository root — no extra configuration required. See [`../DEPLOY.md`](../DEPLOY.md).

## Launch planner

Start on /routes/free-ai-tool-directories and enter tracert.site to exercise a known PromptFrenzy match. The five category guides and /routes/check-existing-product-listings use the planner. The latter asks for a category before building a plan. The URL stays in tab session storage until someone asks for email. Matching runs locally against hourly snapshots. PromptFrenzy and Public APIs use host and path (ignoring www and a trailing slash). NeuronFeed uses profile slugs and former names for simple homepage URLs. Treat those suggestions as unverified. Missing sources are marked unavailable. The planner never visits visitor-provided URLs. Results and plain text downloads work without any provider configuration.

Vercel previews show the email dialog with sending disabled. Production hides the email option unless all five server variables are present. Configure these only after verifying the sender and reviewing privacy and retention settings.

- AHASEND_ACCOUNT_ID and AHASEND_API_KEY for AhaSend v2 with send permission scoped to the verified tracert.site domain. Check the sender tracy@tracert.site can receive replies.
- PLAN_REDIS_URL and PLAN_REDIS_TOKEN for a dedicated Upstash Redis HTTPS REST database with EVAL support and no eviction. Use the REST endpoint, not a Redis connection string.
- PLAN_HASH_SECRET with at least 32 random characters. Rotation invalidates private links and rate-limit keys. Migrate or remove outstanding subscriptions before rotating.

Use isolated test credentials and mock delivery in development. Never put production secrets in a local build. The API accepts same-origin JSON POSTs. Fixed-window send limits are five per IP per hour, three per recipient per day and thirty total per day. A failed storage check blocks delivery. Monitor launch_plan_requested for queued requests by originating guide. Neither event includes a product URL or recipient.

Private links expire after seven days. The optional checkbox requests a second confirmation on the emailed plan. Only confirmed records in plan:subscriber:* are eligible for future updates, for up to a year. No campaign runs automatically. Before any future send, recheck the active record and include its unsubscribe URL. Treat all stored values and links as private. Unsubscribing deletes the subscriber record. An opaque deduplication index may remain until expiry.

### Planner conversion report

Use Node 22. The report accepts tab-separated GA4 runReport rows with column headers. The query defaults to seven complete days. Pass start and end dates after --query for a specific window. Use complete days after deployment, as older events lack originating paths.

```sh
node --experimental-strip-types scripts/launch-funnel.mjs --query > /tmp/launch-query.json
# Run this request with a read-only GA4 Data API client. For the operator's bin/ga client
bin/ga report @/tmp/launch-query.json | node --experimental-strip-types scripts/launch-funnel.mjs
```

The report filters to browser traffic. Guide views use js_page_view. Plans count the first successful local load per build, excluding reloads and emailed links. Dialogs count opens of the form. Queued counts accepted delivery requests, including the subset that requested updates. Confirmed counts newly active email/product pairs after confirmation, excluding replacement of an active subscription. Unsubscribed counts successful removals. Expiry is automatic, so use Redis for the current active count.

Ratios compare event totals within the same window. Visitors may repeat actions or confirm days later, so ratios can exceed 100%. A dash means the denominator is zero. No persistent visitor ID or product URL is needed for attribution.
