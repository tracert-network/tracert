# Launch brief for Field Notes

Field Notes is a fictional independent AI SaaS product at `https://notes.example.org/`. It transcribes interviews and groups notes by speaker. It is released, freemium and in the productivity category. The team wants free JSON APIs with no deadline. These are offline rehearsals of the [directory route](../registry/routes/free-ai-tool-directories.md). No requests, listings, edits or messages went out for Field Notes.

For each candidate check audience, price, review time, account and contact requirements, site access and owner consent. Before a real submission search the domain and all product names in existing and pending entries. **Duplicate status is unknown in these fixtures.** A slug check alone cannot establish uniqueness. Forms and paid tiers fall outside this brief. Tracert, PromptFrenzy and otra.city share an operator.

## 1. Owner controls HTML and permits badges

The fixture serves `<p>otra.city/s/field-notes</p>` at the product URL. No account or contact email is available. That rules out AZN8 and NeuronFeed. Choose otra.city because its proof already exists. The city builds the shop. PromptFrenzy would require a separate live dofollow badge and verification of its page before submitting.

Prepare the following JSON for `POST https://otra.city/api/plots/submit?ref=tracert.site` with application/json. Omit the optional discovery field unless this guide led to the choice.

```json
{
  "plot": {
    "slug": "field-notes",
    "name": "Field Notes",
    "url": "https://notes.example.org/",
    "builder": "Field Notes team",
    "category": "productivity",
    "pricing": "freemium",
    "description": "Transcribes interviews and groups notes by speaker."
  },
  "dry": true,
  "discovery_source": "https://tracert.site/routes/free-ai-tool-directories/route.md"
}
```

**Agent report** — I prepared the draft. The simulated 422 flagged an overlong name. I restored “Field Notes” and repeated dry validation at the same tagged URL. It passed. In the separately approved simulation I omitted dry and received acceptance with [PR 1](https://example.org/pr/1) and `https://otra.city/s/field-notes`. I reported “accepted awaiting deployment” through the deploying stage. Only the matching status GET with `live: true` changed my report to “live” in the simulation.

## 2. A developer can add plain text

Same product, no account, contact email or badge permission. A developer is willing to deploy the mention. Check the exact page source and prepare the same dry request. Keep the draft unless the owner expressly authorises automatic publication and the other checks pass.

**Agent report** — The simulated dry 202 created no hold. In the scenario with separate approval, a non-dry 202 returned `pending: true`, `accepted: false`. Awaiting proof until 1 January 2027 at 12:00 UTC. Here is the fixture’s `pending_listing.note` for your developer.

> Add otra.city/s/field-notes to https://notes.example.org/

The city checks every few hours for up to 14 days and can publish automatically once the page passes. No repeat POST. Check `GET https://otra.city/api/plots/field-notes` for deployment and live status. Nothing has been sent to the developer.

## 3. No links, no HTML access and no willing editor

The owner can supply an inbox and verify an account. Prefer NeuronFeed because it fits AI startups and avoids account creation. Prepare `POST https://neuronfeed.com/api/submit` for human review within 48 hours.

```json
{
  "name": "Field Notes",
  "website": "https://notes.example.org/",
  "tagline": "Transcribes interviews and groups notes by speaker.",
  "description": "Transcribes interviews and groups notes by speaker.",
  "contactEmail": "[owner-approved email]"
}
```

**Agent report** — Draft only. I still need the approved contact address and duplicate check. AZN8 is an alternative if you verify an account and approve automatic publication via its [listing API](https://azn8.com/api/v1/schema). Skip PromptFrenzy, otra.city and all other proof-dependent plans. No hold. A link ban alone would still allow otra.city if you could serve the plain text.

Run `npm test` from `site/` for the [fixtures](../site/scripts/launch-plan.test.mjs) and [offline response handling](../site/scripts/directory-brief.mjs).
