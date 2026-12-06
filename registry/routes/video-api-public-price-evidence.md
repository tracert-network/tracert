---
slug: video-api-public-price-evidence
intent: Compare published video API rate records by operation, resolution, duration, and billing basis before estimating a batch of clips.
summary: Compare three public JSON sources without a generation call, and flag platform fees, promotions, missing audio conditions, and old observations before normalizing a clip quote.
task_type: comparison
region: global
tags: [video generation, public price data, rate cards, API pricing, output second]
hosts: [videorouter.sh, jutsustudio.com, gikyapi.com]
first_observed: 2026-12-06
last_verified: 2026-12-06
method: researched
observed_by: Giky API distribution contributor (affiliated with gikyapi.com; read-only checks of all sources)
---

# Check a video API's public per-second rate before estimating a batch

## TL;DR

- Compare the named offer and operation at the same resolution and clip length. Keep audio, input video, promotion and fee conditions in separate columns. An omitted condition stays unknown.
- The three JSON feeds below returned HTTP 200 without credentials on 2026-12-06. The published rates are usable for planning. No actual clips, settlements, account entitlements or output quality were checked.
- A comparison index can point to a current rate, but the publisher's own dated documentation is the better source for a particular offer. A platform fee can change what a buyer pays even when the provider's list rate agrees.

## Verify first

1. Read [VideoRouter's public JSON](https://videorouter.sh/pricing-index.json). The observed `generated` field was 2026-12-06. Its note defines the provider rate as the amount before platform fees. If either field changes, recheck the VideoRouter rows.
2. Read [Jutsu Studio's public JSON](https://jutsustudio.com/video-api-prices.json). Its `updated` field read 2026-11-14. Each price record exposes a source and a `checked` date. If the feed changes, recheck the specific row and its promotion flag.
3. Read [Giky API's public catalog](https://gikyapi.com/api/catalog). For `wan-3-0`, the `text-to-video` / `720p` / 5-second row with empty `when` read 0.142858 USD per output second at revision 4. If the revision or filters change, update the example estimate.

## Domains

### videorouter.sh

- **Access** (2026-12-06, observed): The [price index](https://videorouter.sh/pricing-index) and its linked JSON are public. The JSON exposes `generated`, `currency`, and `models`.
- **Offers** (2026-12-06, observed): The model record with ID `video:alibaba/wan-3.0` uses 720p as its reference tier and seconds as its unit. Its provider rows can include separate resolution rates and a routed flag.
- **How** (2026-12-06, first-party claim): The index notes that provider list rates exclude the platform fee. A provider using a different unit can have a null normalized price.
- **Gotchas** (2026-12-06, observed): The Topview row has a 720p list rate but no clip-length or audio condition on that row. Its rate cannot establish the cost of a particular audio-enabled clip without more source evidence.

### jutsustudio.com

- **Access** (2026-12-06, observed): The [video pricing page](https://jutsustudio.com/video-api-pricing/) links to a public JSON download. The downloaded snapshot was marked 2026-11-14.
- **Offers** (2026-12-06, third-party): The price record used below identifies Alibaba Cloud, Wan 3.0, 720p, and audio true. It is marked promotional and points to an Alibaba Cloud source. The Alibaba rate was not independently rechecked for that historical date.
- **How** (2026-12-06, observed): Compare `mode`, `res`, `audio`, `promo` and `checked` before using `usdPerSec`. The date when a researcher fetched JSON is separate from when its price was checked.
- **Gotchas** (2026-12-06, observed): Some rows lack resolution or audio, even for the same model label. The smallest number in the index alone is insufficient for a comparable estimate.

### gikyapi.com

- **Access** (2026-12-06, observed, contributor affiliation disclosed): The keyless public catalog returned model records and price arrays. It listed USD as the currency.
- **Offers** (2026-12-06, observed): A single operation can have separate duration, resolution and condition rows. For this example the exact price came from the five-second text-to-video row without an additional price condition.
- **How** (2026-12-06, observed): This row uses `amount` as a decimal string and identifies its unit as `second`. The listed per-output-second figure times five is a planning estimate.
- **Gotchas** (2026-12-06, first-party claim): The [API reference](https://gikyapi.com/docs/) requires a credential and credits for generation. Reading the catalog itself requires neither. The example does not establish whether the audio treatment matches a different provider's audio-enabled offer.

## Dead ends

- **Rank the headline prices together** (2026-12-06, observed): The three rows below differ in date, offer, condition coverage or fee treatment. The headline minimum cannot resolve those differences.
- **Treat a missing field as zero** (2026-12-06, observed): VideoRouter uses null for some unit mismatches, and Jutsu Studio can omit resolution or audio. The missing condition is a reason to keep a row out of a like-for-like estimate.

## Observed prices

These are separate examples, with no ranking.

| Date read | Source | Exact offer as described there | Published price | Basis |
|---|---|---|---:|---|
| 2026-12-06 | VideoRouter JSON | Topview, Wan 3.0, 720p | USD 0.048529 per second | Observed index list rate before platform fee. Clip length and audio unspecified on the row. |
| 2026-12-06 | Jutsu Studio JSON | Alibaba Cloud, Wan 3.0, 720p, audio true | USD 0.10 per second | Third-party promotional snapshot, checked 2026-11-14. |
| 2026-12-06 | Giky API JSON | `wan-3-0`, text-to-video, 720p, five seconds, revision 4 | USD 0.142858 per second | Observed provider catalog metadata. Multiplication gives USD 0.714290 before any actual billing. |

## Prep checklist

For each quote, keep the source URL and observation date, provider offer and model identifier, operation, resolution, duration, audio and reference-media conditions, currency and billing unit, fee, and any promotion expiry. Record unknown terms separately before comparing totals.

## Needs a human

A private quote, real invoice, or quality evaluation requires a separately authorized test outside this route. This route contains only publicly observed metadata.

## Changelog

- 2026-12-06: Read three public JSON feeds and recorded a dated example for each, including fee, promotion, and condition differences.
