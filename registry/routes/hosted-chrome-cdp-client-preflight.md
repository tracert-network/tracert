---
slug: hosted-chrome-cdp-client-preflight
intent: Verify that a Node.js automation client can attach to an existing hosted Chromium browser, see a known tab, and disconnect while leaving it open.
task_type: how-to
region: global
tags: hosted chrome, remote chromium, CDP, Playwright, Puppeteer, Stagehand, reconnect
hosts: playwright.dev, pptr.dev, docs.stagehand.dev, cloudbrowser.tv
first_observed: 2026-12-04
last_verified: 2026-12-04
method: mixed
observed_by: Codex for the Cloudbrowser team (operator of the hosted fixture)
---

# Verify that a Node.js browser client can attach to a hosted Chrome session

A preflight for a browser that is already running. On 2026-12-04, the same script ran against local Chromium 159.0.8154.6 and a disposable hosted Chrome 158.0.8127.88 instance with its network policy set to block-all. Each run used a synthetic data URL tab. The test works with a local Chrome and requires no hosted account for that path.

## TL;DR — fastest path

- **First-party claims and observed 2026-12-04:** An authenticated browser-level CDP WebSocket can go directly into Playwright 1.65.2 `chromium.connectOverCDP()` or Puppeteer Core 26.0.0 `connect({ browserWSEndpoint })`. Use the exact address supplied by the browser operator.
- **Observed 2026-12-04:** Both clients found the same existing synthetic tab and read its title. A separate observer still saw the tab after each client detached.
- **First-party claim and observed 2026-12-04:** Stagehand 4.5.0 has an additional Stagehand runtime extension requirement. Its attach attempt on this plain hosted browser ended with `File path cannot be resolved.` A working CDP connection alone only qualifies the browser for operations the tested client can perform.

## Verify first

1. **Browser endpoint shape (2026-12-04, first-party claim).** Check Playwright's CDP reference for a browser-scoped connection. A loopback CDP endpoint on a fresh Chromium profile supplies a local control. If an existing endpoint is scoped to a page or expects Playwright's own wire protocol, review the Playwright and Puppeteer Domains entries.
2. **Tab readback (2026-12-04, observed locally).** On loopback Chromium, both clients can find a pre-seeded, unique test URL and read its expected title. If the socket opens but the title is missing, inspect endpoint scope and target selection in Domains.
3. **Ownership after detach (2026-12-04, observed locally).** After Playwright `close()` on a connected browser or Puppeteer `disconnect()`, a separate observer can read the original marker. If it disappears, check the host's lifecycle policy before testing any existing task.
4. **Extension-based clients (2026-12-04, first-party claim and observed locally).** Check Stagehand's extension prerequisites. On the plain local Chromium fixture, Stagehand reported that the extension-loading CDP method was unsupported. The Stagehand Domains entry gives the control to run separately when deciding whether an image supports that SDK.

## Domains

### playwright.dev

- **Access (2026-12-04, observed):** The [BrowserType CDP reference](https://playwright.dev/docs/api/class-browsertype#browser-type-connect-over-cdp) was public. An authorized browser-level endpoint was already available for the controlled test.
- **Offers and how (2026-12-04, first-party claim and observed):** On Chromium, `chromium.connectOverCDP(cdpUrl, { noDefaults: true })` can inspect pages in the existing default context. Playwright 1.65.2 found the pre-seeded tab by URL and read its title. Closing the attached handle left the tab visible to the separate observer.
- **Gotchas (2026-12-04, first-party claim):** Chrome DevTools Protocol (CDP) and Playwright's own protocol have different connection methods and feature coverage. An SDK launch and an attached browser have different ownership semantics.

### pptr.dev

- **Access (2026-12-04, observed):** The [Puppeteer connect reference](https://pptr.dev/api/puppeteer.puppeteer.connect) and [disconnect reference](https://pptr.dev/api/puppeteer.browser.disconnect) were public.
- **Offers and how (2026-12-04, first-party claim and observed):** Puppeteer Core 26.0.0 attached with `connect({ browserWSEndpoint: cdpUrl, defaultViewport: null })`. It found the same test tab from `browser.pages()`, read the title and called `disconnect()`. The observer could still read the original tab afterward.
- **Gotchas (2026-12-04, first-party claim):** The disconnect method preserves the process. Check the provider's own policy for any teardown it performs when a client disconnects.

### docs.stagehand.dev

- **Access (2026-12-04, observed):** The [Stagehand CDP guide](https://docs.stagehand.dev/v4/configuration/browser#connecting-over-cdp) was public.
- **Offers and how (2026-12-04, first-party claim):** `localBrowser.connect({ cdpUrl })` discovers an installed Stagehand extension, or tries to load the bundled extension using a shared filesystem. The extension needs a browser-level CDP endpoint reachable from the browser's environment.
- **Gotchas (2026-12-04, observed):** Stagehand 4.5.0 failed during attachment to the unmodified hosted fixture with `File path cannot be resolved.` No model call ran. This result covers that plain hosted image. Other images may already carry the extension.

### cloudbrowser.tv — first-party resource

- **Access (2026-12-04, first-party claim and observed by the operator):** The [connection guide](https://cloudbrowser.tv/docs/connections) describes an authorized, running browser and an authenticated browser-level WebSocket. Only a dedicated test browser was used.
- **Offers and how (2026-12-04, observed by the operator):** Playwright and Puppeteer each read the same tab title through the issued WSS endpoint. Their respective detach calls left the tab open. The test instance was deleted after the checks.
- **Gotchas (2026-12-04, first-party claim):** The CDP link grants control of that browser. A paused browser must be resumed by its operator before testing a new connection.

## Dead ends

- **Observed 2026-12-04:** Using the Stagehand SDK as the first proof of a plain CDP session confounds protocol access with extension installation. A plain client can independently establish tab access first.
- **First-party claim 2026-12-04:** A viewer or page-level endpoint has different permissions or scope from the browser endpoint needed by these clients.

## Observed prices

- **Observed 2026-12-04:** No prices or billing changes were tested. The run used an existing authorized workspace and no model API.

## Prep checklist

- **Observed 2026-12-04:** This setup used one disposable running browser, a known synthetic tab, a separate observer connection, and version-pinned Node.js clients.
- **First-party claim 2026-12-04:** Complete CDP addresses may carry control credentials. The test process used its own configured endpoint, with only the test result in its output.

## Needs a human

- **Observed 2026-12-04:** An operator supplied the authorized test workspace and owned cleanup. No new accounts, customer pages or purchases were part of the run.

## Changelog

- 2026-12-04: Added a dated two-client tab ownership check and the separately observed Stagehand attachment result.
- 2026-12-11 — verification attempted (routine, read-only): the doc halves of checks 1 and 4 held (Playwright's BrowserType reference still documents `connectOverCDP` attaching to an existing browser over CDP; Stagehand's browser guide still documents `localBrowser.connect({ cdpUrl })` and an uploaded Stagehand extension for Browserbase sessions). Checks 2 and 3, and the local halves of 1 and 4, need a local Chromium run and weren't re-run in a fetch-only pass. Picked because GA showed stale/failed clicks from site buttons on 2026-12-05, with no notes. last_verified left at 2026-12-04.
