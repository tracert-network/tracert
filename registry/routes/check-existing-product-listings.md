---
slug: check-existing-product-listings
intent: Check if my product is already listed in a directory, newsletter, skill catalogue or MCP registry and detect duplicate directory listings before submitting again.
summary: "Check for duplicate listings by product name, former name, domain and registry ID. Decide when to update an existing entry, wait for review or prepare a new submission."
task_type: research
region: global
tags: duplicate listings, already listed, product, directories, directory submission, existing listing, where am I listed, aliases, search, launch, rebrand, duplicate detection, SaaS
hosts: neuronfeed.com, skills.sh, registry.modelcontextprotocol.io, console.dev
first_observed: 2026-12-17
last_verified: 2026-12-29
method: researched
observed_by: Tracert Labs (read-only checks on external sites, using our own public skill and server as examples)
---

# How to check if your product is already listed and avoid duplicate listings

## TL;DR — fastest path

- Start with the product’s public URL, current and former names, repository and any registry ID. Check each destination separately. A company profile can cover several products.
- Search the destination for both names and the domain without tracking parameters. Keep meaningful subdomains and paths. Two projects on the same hosting domain are not a match.
- Open each candidate. Compare the linked product, repository owner and path, or exact registry ID against the publisher’s own records. Flag conflicting evidence even if the name matches.
- Record the listing URL, date, evidence and next step. Check with the owner for a pending submission before drafting a new one.

## What should happen next?

| Finding | Evidence | Next step |
| --- | --- | --- |
| Confirmed | Same stable identifier or verified product URL and matching product | Keep the link. If details are stale, prepare a correction. |
| Possible alias | Old name or similar branding, but the target is unclear | Check the publisher’s rename announcement or ask the owner. |
| Pending | Owner confirms an open review | Wait and retain the private receipt. |
| No public match | Completed searches found no matching entry | Record what was searched. Check pending reviews and eligibility before drafting. |
| Unknown | Blocked, incomplete results or conflicting identifiers | Record the limitation. Do not infer absence. |

For a launch brief, return one row per destination with the status, public evidence, remaining uncertainty and recommended action. Keep private correspondence out of the result. Stop before submitting anything.

## Verify first

1. **Exact skill identity.** Open https://skills.sh/api/search?q=launch-and-list and compare source and skillId. Expect tracert-network/tracert and launch-and-list in one result. If missing, check the direct listing under skills.sh below.
2. **Active registry record.** Open https://registry.modelcontextprotocol.io/v0.1/servers?search=site.tracert and look for site.tracert/tracert. If the latest entry is no longer active, inspect the current registry metadata before treating it as published.
3. **A renamed company.** Look for mcp-use in https://neuronfeed.com/llms-full.txt and expect a Manufact entry. If the alias has disappeared, check the linked profile below and the publisher’s current name.

## Domains

### neuronfeed.com

- **Access** (2026-12-17, observed): the [public export](https://neuronfeed.com/llms-full.txt) was readable without an account.
- **Offers** (observed): names, short descriptions and directory URLs. The [submission guide](https://neuronfeed.com/agents/submit) asks for a duplicate check first (first-party claim).
- **How** (observed): searching for the old name mcp-use surfaced [Manufact](https://neuronfeed.com/startups/manufact-formerly-mcp-use). Compare the linked company with the product being considered.
- **Gotchas** (observed): the export uses internal profile links. A missing domain in that text does not rule out a listing.

### skills.sh

- **Access** (2026-12-17, observed): public search and listing pages opened without sign-in.
- **Offers** (observed): search results identify a source repository and skill ID.
- **How** (observed): the pair tracert-network/tracert and launch-and-list matched [the skill page](https://skills.sh/tracert-network/tracert/launch-and-list). This is our project. No installation was needed.
- **Gotchas** (inference): another repository can use the same short skill name. Check both fields.

### registry.modelcontextprotocol.io

- **Access** (2026-12-17, observed): the public registry search returned JSON without credentials.
- **Offers** (observed): version, repository, transport and official status metadata.
- **How** (observed): our server site.tracert/tracert was active at version 0.2.0. Its remote URL matched the public manifest. No connection to the server was needed.
- **Gotchas** (inference): another version under the same namespace may be a release of the same server. Compare the latest flag and status before counting duplicates.

### console.dev

- **Access** (2026-12-17, observed): [tool search](https://console.dev/api/v1/tools?q=tracert.site) was public.
- **Offers** (observed): an items array and pagination cursor. Follow remaining pages before reporting a complete search.
- **How** (observed): searches for Tracert and tracert.site both returned empty arrays.
- **Gotchas** (inference): this checks the searchable tool archive. It cannot rule out a newsletter mention or a pitch waiting for review.

## Dead ends

- 2026-12-17, observed: the NeuronFeed profile slug includes both names. An exact comparison with just the old name misses it. Search aliases before relying on a guessed URL.
- 2026-12-17, inference: backlink checks miss plain-text mentions and links through redirects. Treat a search snippet as a lead until the destination confirms it.

## Observed prices

2026-12-17, observed: all four public lookups completed without a charge. Listing fees were outside this check.

## Prep checklist

Public product URL, known aliases, repository and identifiers, target directories and the date of the last check.

## Needs a human

The owner checks pending reviews privately and resolves ownership conflicts. Changes to a live listing and new submissions require separate approval.

## Changelog

- 2026-12-17: checked a renamed company, two existing listings and an empty search. No installs, claims or submissions.
- 2026-12-29 — verified (routine): 3/3 checks held (skills.sh search returns tracert-network/tracert with launch-and-list; the registry shows site.tracert/tracert 0.2.0 active and latest; NeuronFeed's export lists "Manufact (formerly mcp-use)"). console.dev was not re-checked.
