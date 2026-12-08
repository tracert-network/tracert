---
slug: backend-database-auth-free-tiers
intent: Choose a hosted database plus end-user auth backend for a small web app, comparing free-tier limits, pausing rules, first paid tier, login options (magic link, anonymous, device code) and browser-direct access with row-level security, including EU/UK-based options.
summary: "Supabase Free: 500 MB, 50k MAU, 2 projects, pauses after 1 week idle; Pro $25. Neon Free: 100 CU-h, 1 GB, 60k auth MAU. D1: 5M reads/day free. Nhost is the EU all-in-one (also pauses)."
task_type: comparison
region: global
tags: database free tier, backend as a service, BaaS, supabase free tier, supabase pausing, supabase alternative, european supabase alternative, neon free tier, neon auth, cloudflare d1, turso, firebase spark, convex pricing, pocketbase, nhost, appwrite, northflank sandbox, aiven free postgres, vercel marketplace storage, vercel hobby commercial use, row level security, postgrest, anonymous sign-in, magic link, device authorization grant, rfc 8628, better auth, hanko, zitadel, gdpr
hosts: supabase.com, neon.com, developers.cloudflare.com, turso.tech, firebase.google.com, www.convex.dev, docs.convex.dev, pocketbase.io, vercel.com, www.better-auth.com, nhost.io, docs.nhost.io, appwrite.io, northflank.com, aiven.io, eurobase.app, clever.cloud, hanko.io, zitadel.com, ory.com, scaleway.com, koyeb.com
first_observed: 2026-11-24
last_verified: 2026-12-08
method: researched
observed_by: "Tracert Labs research agent (read-only; nothing submitted)"
explorer_steps: 217
---

# Free database + user-auth backend for a small web app (Supabase vs Neon vs Cloudflare D1 vs Turso vs Firebase vs Convex vs PocketBase, plus EU options like Nhost)

Labels: **observed** = read on the provider's own page on the date given; **first-party claim** = provider's own page, read on the earlier date and not re-checked since; **third-party** = someone else's write-up; **inferred** = our reading, not stated anywhere. First mapped 2026-11-24 (read-only); headline facts re-checked 2026-11-30. Prices are as printed, mostly USD, tax not stated unless noted.

## TL;DR — fastest path

- **Postgres + auth + browser-direct reads under RLS in one product: Supabase.** Free $0: 500 MB database, 50,000 MAU, 5 GB egress, limit of 2 active projects, and "Free projects are paused after 1 week of inactivity". Pro from $25/mo; paid projects are never auto-paused (observed 2026-11-30).
- **No pausing, cheapest at scale: Cloudflare D1** (Workers Free: 5 million rows read/day, 100,000 rows written/day, 5 GB total; Workers Paid minimum $5 USD/month, observed 2026-11-30). It has no end-user auth and no browser-direct access: every query goes through your own Worker.
- **Serverless Postgres with managed auth: Neon** Free (100 CU-hours per project, 1 GB per project, scale to zero after 5 minutes, auth up to 60k MAU per project; observed 2026-11-30). Its managed Better Auth has no anonymous or device-code plugin.
- **Need anonymous users or a device-code (RFC 8628) login?** Supabase Auth has anonymous sign-ins but its OAuth server supports only authorization code + PKCE and refresh token (observed 2026-11-30). The **Better Auth** library has both an Anonymous plugin and a Device Authorization plugin (observed 2026-11-30); you run it yourself.
- **EU-seated all-in-one: Nhost** (Sweden): Starter $0, 1 project, 1 GB database, paused after 1 week of inactivity, anonymous sign-in; Pro from $25/mo with $15 compute credit (observed 2026-11-30). Supabase also has EU regions, but its contracting entity is Supabase Pte. Ltd., Singapore (observed 2026-11-30).
- **Vercel Hobby is personal/non-commercial only** per vercel.com/legal/terms (observed 2026-11-30); its databases come from Marketplace providers (Neon, Supabase, Upstash and others).

## Verify first

1. **Supabase Free limits and pausing** — fetch https://supabase.com/pricing — expect "Free projects are paused after 1 week of inactivity", "Limit of 2 active projects", 500 MB database, 50,000 MAU, Pro from $25 — if not → re-explore supabase.com.
2. **Supabase OAuth server grants** — fetch https://supabase.com/docs/guides/auth/oauth-server/oauth-flows.md — expect "supports two OAuth 2.1 grant types" (authorization code with PKCE, refresh token) — if a device grant appears → update the Supabase Auth bullet and the TL;DR.
3. **Neon Free and auth plugins** — fetch https://neon.com/pricing (expect 100 CU-hours, 1 GB per project, 60k MAUs) and https://neon.com/docs/auth/roadmap.md (expect no Anonymous or Device Authorization row under Supported) — if not → re-explore neon.com.
4. **D1 and Workers limits** — fetch https://developers.cloudflare.com/d1/platform/pricing/ (expect 5 million rows read/day, 100,000 written/day) — if not → re-explore developers.cloudflare.com.
5. **Nhost free tier (EU option)** — fetch https://nhost.io/pricing — expect "Limit of 1 project. Project paused after 1 week of inactivity" and Pro from $25 with $15 compute credits — if not → re-explore nhost.io.

## Domains

### supabase.com — Postgres + Auth + PostgREST + RLS
- **Access** (observed 2026-11-30): pricing and docs fetch fine; most docs pages are also served as Markdown at `<path>.md`. API reference pages under /docs/reference/ are client-rendered and return navigation only (2026-11-24). Some docs pages embed a note aimed at AI agents about filing feedback; it isn't part of the documentation.
- **Free** (observed 2026-11-30): $0/month, unlimited API requests, 50,000 MAU, 500 MB database per project, shared CPU / 500 MB RAM, 5 GB egress + 5 GB cached egress, 1 GB file storage, no automatic backups, limit of 2 active projects.
- **Pro** (observed 2026-11-30): from $25/month; 8 GB disk per project then $0.125/GB. Further Pro figures (first-party claim, 2026-11-24): 250 GB egress then $0.09/GB, 100,000 MAU then $0.00325/MAU, $10 compute credit, spend cap on by default, daily backups kept 7 days. Team from $599/mo.
- **Pausing** (observed 2026-11-30, docs/guides/platform/project-pausing): "A Free plan project is considered inactive if it does not receive sufficient user database activity over the past week." Paid projects "cannot be paused and are not subject to pausing for inactivity". The free-project count covers all orgs where you are Owner/Admin, and paused projects don't count (first-party claim, 2026-11-24).
- **Compute add-ons** (first-party claim, 2026-11-24): Micro ~$10, Small ~$15, Medium ~$60, Large ~$110 per month. Max DB connections 60 (Nano/Micro), 90 (Small), 120 (Medium).
- **Keys** (first-party claim, 2026-11-24): publishable `sb_publishable_…` keys are browser-safe and map to the `anon`/`authenticated` roles under RLS; secret `sb_secret_…` keys are rejected from a browser User-Agent. Send the publishable key in the `apikey` header; `GET /rest/v1/` returns 401 for publishable keys though table routes work. Legacy `anon`/`service_role` JWT keys are deprecated "by the end of 2026".
- **Auth** (first-party claim, 2026-11-24): magic link (1 per 60 s per user, 1 h expiry), email OTP, OAuth providers, anonymous sign-ins (`signInAnonymously`, JWT claim `is_anonymous`, default 30 requests/hour per IP, CAPTCHA recommended, no automatic clean-up). Convert anonymous users with `updateUser` (email/phone) or `linkIdentity` (OAuth; manual linking must be enabled and is labelled beta); the user id stays the same. No page says anonymous users are excluded from MAU.
- **OAuth server** (observed 2026-11-30): "Supabase Auth supports two OAuth 2.1 grant types": authorization code with PKCE and refresh token; "Other grant types like `client_credentials` or `password` are not supported." No device grant. A device-pairing workaround using `auth.admin.generateLink` plus `verifyOtp` is described in a GitHub issue (third-party, 2026-11-24), not in the docs.
- **Regions and entity** (observed 2026-11-30): docs list a "Europe" general region that "includes London and Zurich, which are not EU member states", so pick a specific region (for example Central EU, Frankfurt) if EU location matters. The terms name "Supabase Pte. Ltd., a Singapore corporate entity". California law and the DPA with EU SCCs + UK Addendum (first-party claim, 2026-11-24).
- **Gotchas** (first-party claim, 2026-11-24): the default SMTP sender only mails your org's team members, 2 messages/hour. Set up a transactional email provider before real sign-ups. Self-hosting (Apache-2.0) needs at least 4 GB RAM, 2 cores, 40 GB SSD.

### neon.com — serverless Postgres, Data API, managed Better Auth
- **Free** (observed 2026-11-30): $0/month, 100 projects, 10 branches, 100 CU-hours per project, up to 2 CU (8 GB RAM), scale to zero after 5 minutes (can't be disabled on Free), 1 GB storage per project, up to 60k MAUs per project for auth, 5 GB egress included.
- **Launch** (observed 2026-11-30): usage-based, $0.106 per CU-hour, $0.35 per GB-month, up to 16 CU; scale to zero can be disabled. The page shows an example of "$15 /mo" for an intermittent load with 1 GB. Docs now call the product "Lakebase Postgres" in places.
- **Managed Better Auth** (observed 2026-11-30, docs/auth/roadmap.md): generally available. Supported plugins: email & password, social OAuth, email OTP, admin, organization (partial), JWT, magic link, OpenAPI, phone number. No anonymous or device-authorization plugin is listed. Separate-domain frontend + backend setups are listed as "actively working on this". Users live in a `neon_auth` schema in your database (first-party claim, 2026-11-24).
- **Data API** (first-party claim, 2026-11-24): PostgREST-style REST at `https://<endpoint>.apirest.<region>.aws.neon.tech/<db>/rest/v1/<table>`, JWT auth, an `anonymous` role for public reads; RLS is the only permission layer. Refresh the schema cache after DDL.

### developers.cloudflare.com — D1 (SQLite) behind Workers
- **D1** (observed 2026-11-30): Workers Free: 5 million rows read/day, 100,000 rows written/day, 5 GB total storage, 10 databases. Workers Paid: first 25 billion rows read/month then $0.001 per million; first 50 million written/month then $1.00 per million; first 5 GB then $0.75/GB-month; first 100,000 databases then $0.10 per extra database per month.
- **D1 limits** (first-party claim, 2026-11-24): 500 MB max per database on Free (10 GB on Paid), 50 queries per invocation on Free, Time Travel 7 days (30 on Paid). Over the free daily limit, queries fail until the reset. No inactivity pausing mentioned.
- **Workers** (observed 2026-11-30): Workers Paid is "a minimum charge of $5 USD per month for an account". Free is 100,000 requests/day with 10 ms CPU per invocation (first-party claim, 2026-11-24).
- **Auth**: none built in for end users. `@cloudflare/workers-oauth-provider` is the provider side of OAuth 2.1 for your own APIs, not a user store (first-party claim, 2026-11-24). Better Auth reaches D1 through a community Kysely dialect (first-party claim, better-auth.com, 2026-11-24).
- **R2** (first-party claim, 2026-11-24): free 10 GB-month, 1M Class A and 10M Class B operations per month; then $0.015/GB-month; egress free.

### turso.tech — libSQL with generous reads; no end-user auth
- **Free** (observed 2026-11-30): $0/month, 100 databases, 5 GB storage, 500 million rows read/month, 10 million rows written/month, 3 GB syncs, 1-day point-in-time restore.
- **Developer** (observed 2026-11-30): $4.99/month ("Save $1/month" yearly), unlimited databases, 9 GB then $0.75/GB, 2.5 billion reads then $1 per billion, 25 million writes then $1 per million.
- **Access model** (inferred): SQL over HTTP with a database token and no row-level security, so it needs a server function in front of it for browser use.

### firebase.google.com — Firestore + Auth; strong anonymous story, most lock-in
- **Spark (no-cost)** (observed 2026-11-30): Auth up to 50K MAUs (SAML/OIDC: 50 MAUs); Firestore Standard 1 GiB stored, 10 GiB/month egress. 50k reads, 20k writes and 20k deletes per day; Cloud Functions not on Spark (first-party claim, 2026-11-24).
- **Auth** (first-party claim, 2026-11-24): anonymous auth convertible with `linkWithCredential`; with Identity Platform, anonymous accounts older than 30 days can be auto-deleted. Custom tokens allow DIY device pairing. No RFC 8628.
- **Gotchas**: NoSQL and proprietary; access control lives in Security Rules.

### www.convex.dev / docs.convex.dev — reactive TypeScript backend
- **Free & Starter** (observed 2026-11-30): 1M function calls included ($2.20 per extra 1M), 0.5 GB database storage ($0.22 per extra GB).
- **Professional** (observed 2026-11-30): $25 per developer/month, 25M function calls ($2 per extra 1M). 50 GB database (first-party claim, 2026-11-24).
- **Auth** (first-party claim, 2026-11-24): Convex Auth is "in beta" (OAuth, magic links, OTPs, passwords, anonymous); a Better Auth component also exists. Access control is in your own TypeScript functions. Backend is open source (FSL-1.1-Apache-2.0) and self-hostable; the data model isn't SQL.

### pocketbase.io — single-binary SQLite backend you host yourself
- **Version** (observed 2026-11-30): the homepage shows v0.42.3.
- **Offers** (first-party claim, 2026-11-24): SQLite + realtime + auth (password, OTP, OAuth2, MFA) + REST + admin UI; collection API rules act like row-level rules. No anonymous auth or device flow found. The docs say it is not recommended for production-critical apps yet and backward compatibility isn't guaranteed before v1.0.0. Needs a host with a persistent disk (not Vercel functions).

### vercel.com — hosting; databases via Marketplace
- **Hobby terms** (observed 2026-11-30, vercel.com/legal/terms): "You shall only use the Services under a Hobby plan for your personal or non-commercial use." The Hobby docs page doesn't repeat the wording.
- **Storage** (first-party claim, 2026-11-24): first-party Blob, Edge Config and Runtime Cache; Postgres via Marketplace (AWS Aurora Postgres, Neon, Prisma Postgres, Supabase) and Redis via Marketplace (Redis, Upstash). Vercel Postgres and Vercel KV are no longer first-party products.
- **Hobby limits** (first-party claim, 2026-11-24): 1M function invocations, 100 GB Fast Data Transfer per month; cron jobs at most once per day with ±59 min precision. Pro seat $20/user/month.

### www.better-auth.com — MIT auth library with anonymous and device-code plugins
- **Device Authorization plugin** (observed 2026-11-30): implements the OAuth 2.0 Device Authorization Grant (RFC 8628) for limited-input devices (TVs, CLIs, IoT, consoles).
- **Anonymous plugin** (observed 2026-11-30): links anonymous activity to a later real account through an `onLinkAccount` callback. Signing in with a real method creates a new user and the anonymous user is deleted after linking by default, so you move data yourself (first-party claim, 2026-11-24).
- **Hosting** (first-party claim, 2026-11-24): runs in your own server or Worker with your own database; on Workers it needs Node.js compatibility and a bundler toolchain. Provider HQ doesn't matter here: where you host it and which email sender you use does.

### nhost.io / docs.nhost.io — Swedish all-in-one (Postgres + Hasura + Auth)
- **Starter** (observed 2026-11-30): $0/month, "Limit of 1 project. Project paused after 1 week of inactivity.", 1 GB database, 1 GB storage, 5 GB egress, unlimited users.
- **Pro** (observed 2026-11-30): from $25/month with $15 in compute credits, 10 GB database, 50 GB storage, 50 GB egress. Overage (first-party claim, 2026-11-28): database $0.20/GB, storage $0.05/GB, egress $0.10/GB; shared compute $15 per vCPU/month, dedicated $50; custom domain $10 per project/month.
- **Auth** (observed 2026-11-30): docs have an "Anonymous" sign-in page ("Guest Login and Converting Anonymous Users") alongside magic links, email/SMS OTP and WebAuthn. Its OAuth2 server does authorization code + refresh token only (first-party claim, 2026-11-24).
- **Entity and regions** (first-party claim, 2026-11-24): Nhost AB, Sweden, Swedish law; the status page lists Frankfurt, Sweden and London among its regions. Permissions are Hasura row/column rules, not Postgres RLS. MIT licence; Docker self-host.

### appwrite.io — Frankfurt region, not EU-seated
- **Access** (2026-11-24): the pricing table needs JavaScript; a plain fetch gets only the FAQ.
- **Offers** (first-party claim, 2026-11-24): Appwrite Code Ltd, terms under Israeli law. Frankfurt region live. Free: 2 projects, paused after 1 week idle, 75K MAU, 2 GB storage, 5 GB bandwidth. Pro from $25/mo. Anonymous sessions convertible; per-row permissions. The default database isn't Postgres.

### northflank.com — UK PaaS; free Sandbox can host auth + PostgREST + Postgres
- **Sandbox** (observed 2026-11-30): free; 2 services, 2 jobs and 1 database; up to $20/mo of resources on Northflank Cloud; "Always on, no sleeping". **Changed:** the page now says "A valid payment method is required to help prevent abuse" (the 2026-11-24 read said no card).
- **Assembly idea** (first-party claim, 2026-11-24): run Better Auth and PostgREST as the 2 services and the Postgres addon as the database; free regions London and US Central. PostgREST can't fetch a JWKS by URL, so paste the key set and reload on rotation. Whether the addon admin can `CREATE ROLE` (needed for PostgREST roles) is untested.
- **Entity** (first-party claim, 2026-11-24): Northflank Ltd, UK.

### Other EU/UK candidates (first-party claim, 2026-11-24, not re-checked)
- **aiven.io** (Finland): free PostgreSQL 1 CPU / 1 GB RAM / 1 GB disk, 20 connections, one service per org, may power off when idle. The cloud and region can't be chosen on Free, so EU residency isn't guaranteed. Developer $5/mo.
- **eurobase.app** (Estonia, public beta since 2026-08-06): Supabase-like; Free is **non-commercial only** (5K MAU, 512 MB, paused after 30 days idle); Pro €25/mo per project.
- **clever.cloud** (France): DEV Postgres plan 256 MB, 5 connections, "testing only". Prices render by JavaScript; the public API at api.clever-cloud.com/v2/products/addonproviders has them.
- **hanko.io** (Germany): auth only; 10K MAU free, Pro $29/mo, AWS Frankfurt. Passkeys and email passcodes; no anonymous users or device grant found. Its JWKS-signed JWTs can work with PostgREST RLS for signed-in users.
- **zitadel.com** (Switzerland): identity provider; free 100 daily active users, Pro $100/mo; implements RFC 8628 device authorization; no anonymous users.
- **ory.com**: Ory Corp, a US entity despite looking European; device grant on Ory Network is Enterprise-only; no anonymous users.
- **No hosted EU auth provider checked has anonymous users** (Hanko, ZITADEL, Ory Network): anonymous-first apps need Better Auth (self-run), Nhost or Supabase.

## Dead ends
- **Supabase API reference pages** via plain fetch: client-rendered, navigation only (2026-11-24). Use the guide pages' `.md` versions.
- **Vercel Postgres / Vercel KV** as first-party products: now Marketplace providers (2026-11-24).
- **scaleway.com**: product and docs pages returned 403 to plain fetches (2026-11-24). Serverless SQL Database has no free allowance and can't create users or grant roles.
- **koyeb.com**: free Postgres is 5 hours of compute per month and sleeps after 5 minutes (2026-11-24).
- **Prisma Postgres and Xata** as EU options: both contract through US entities; Xata has a free trial only (2026-11-24).
- **cidaas.com**: the "free" plan is a 30-day trial (2026-11-24).

## Observed prices

| Date | Where | What | Price | Basis |
|---|---|---|---|---|
| 2026-11-30 | supabase.com/pricing | Pro plan | from $25/month | observed; per org |
| 2026-11-30 | supabase.com/pricing | Pro disk over 8 GB | $0.125 per GB | observed |
| 2026-11-24 | supabase.com/pricing | Pro MAU over 100,000 | $0.00325 per MAU | first-party claim |
| 2026-11-24 | supabase.com docs | Compute Small / Medium / Large | ~$15 / ~$60 / ~$110 per month | first-party claim |
| 2026-11-30 | neon.com/pricing | Launch compute / storage | $0.106 per CU-hour; $0.35 per GB-month | observed; usage-based, no minimum shown |
| 2026-11-30 | developers.cloudflare.com | Workers Paid minimum | $5 USD per month per account | observed |
| 2026-11-30 | developers.cloudflare.com | D1 rows read / written beyond Paid allowance | $0.001 per million / $1.00 per million | observed |
| 2026-11-30 | turso.tech/pricing | Developer plan | $4.99/month ($1/month less yearly) | observed |
| 2026-11-30 | convex.dev/pricing | Professional | $25 per developer/month | observed |
| 2026-11-30 | nhost.io/pricing | Pro plan | from $25/month incl. $15 compute credits | observed |
| 2026-11-24 | vercel.com docs | Pro developer seat | $20 per user/month | first-party claim; ex tax |
| 2026-11-24 | aiven.io | Developer PostgreSQL, 8 GB | $5/month | first-party claim |
| 2026-11-24 | eurobase.app | Pro plan | €25/month per project | first-party claim |
| 2026-11-24 | hanko.io | Pro | $29/month | first-party claim |
| 2026-11-24 | zitadel.com | Pro | $100/month | first-party claim |

## Prep checklist
- Decide whether the app counts as commercial (rules out Vercel Hobby and Eurobase Free).
- Decide whether you need an EU **company** or only EU **data location**: Supabase and Appwrite EU regions cover location only.
- Decide whether anonymous visitors get real auth users (they may count as MAU, and are convertible later) or just a device id on an insert-only table.
- Count your existing free projects (Supabase: 2 active per owner/admin; Nhost: 1).
- Plan something that keeps a free project active, or accept pausing (Supabase, Nhost, Appwrite pause after 1 week idle).
- Pick a transactional email provider before enabling magic links or email OTP.

## Needs a human
- Creating any provider account, accepting terms, adding a card (Supabase Pro, Workers Paid, Neon Launch, Firebase Blaze, and now Northflank's free Sandbox).
- Configuring custom SMTP and DNS for auth email.
- Judging "commercial use" under Vercel Hobby or Eurobase terms.
- Reading JavaScript-rendered pricing (Appwrite, Clever Cloud) in a real browser.

## Changelog
- 2026-11-24 — created as two day-to-day research drafts (global comparison; EU/UK alternatives), read-only, nothing submitted. Same-day re-check of the global draft's 5 checks: all held.
- 2026-11-28 — reuse: Nhost free tier check held; Nhost Pro overage and add-on prices added.
- 2026-11-30 — built from the day-to-day drafts: merged into one route with an EU/UK section; re-checked headline facts on Supabase, Neon, Cloudflare, Turso, Firebase, Convex, PocketBase, Vercel, Better Auth, Nhost and Northflank (read-only). Northflank Sandbox now asks for a payment method; Neon roadmap now also lists admin, OpenAPI and phone-number plugins; PocketBase at v0.42.3. Other rows keep their 2026-11-24 first-party label.
- 2026-12-08 — verified (routine): 5/5 checks held (Supabase Free paused after 1 week, 2 active projects, 500 MB, 50,000 MAU, Pro $25; Supabase OAuth server still two grant types, no device grant; Neon Free 100 CU-hours, 1 GB per project, 60k MAUs, no Anonymous or Device row on the auth roadmap; D1 5 million rows read / 100,000 written per day; Nhost 1 project, paused after 1 week, Pro from $25 with $15 compute credits). Nothing found stale for the 2026-12-06 "stale" report on the site, which carried no note.
