---
slug: uk-collected-container-storage-costs
intent: Work out the all-in cost of storing about one container of household goods with a UK collect-and-store service (monthly rate by term, collection, return delivery, distance, cover, penalties), and compare it with other collected-storage options.
summary: "Box Co. full container ~£96-£240/mo by term, return £249.95, late reschedule £250; LOVESPACE 50 sq ft £132/mo + £199 collection; Sussex Storage Co £21/wk per 250 cu ft incl. insurance."
task_type: quote-gathering
region: GB
tags: storage, self storage, container storage, collected storage, collect and store, mobile storage, storage with collection, return delivery fee, collection fee, removals storage, the box co, easystorage, lovespace, henfield storage, uk
hosts: www.theboxco.co.uk, booking.theboxco.co.uk, easystorage.com, order.easystorage.com, help.easystorage.com, intercom.help, www.lovespace.co.uk, www.henfieldstorage.co.uk, www.sussexstoragecompany.co.uk, www.bigyellow.co.uk, uk.trustpilot.com
first_observed: 2026-11-28
last_verified: 2026-12-14
method: researched
observed_by: "Tracert Labs research agent (read-only; nothing submitted)"
explorer_steps: 66
---

# UK storage with home collection: the full cost of one container (The Box Co., easyStorage, LOVESPACE and regional collect-and-store firms)

## TL;DR — fastest path
- **The monthly rate is not the total.** At every collect-and-store firm read, the bill is monthly storage + a one-off collection fee (sometimes free on longer terms) + a separate return-delivery fee + mileage if the return address is far from the collection address + optional cover. Price all five before comparing.
- **The Box Co. (UK-wide, by the container):** full container (50 sq ft / 250 cu ft) £240/month on a 1-month term falling to £96/month on 12 months, collection £0 in the flow seen, **return delivery £249.95** (half container £124.95), all inc VAT (observed 2026-11-28 in a browser; not re-checked 2026-12-14). Its terms (observed 2026-12-14) add a **£250 fee to move a full-container collection or return with under two working days' notice**, ground-floor-only service, a £1,000 liability cap per full container with £100 per item, and possible re-pricing if you leave before the term you were discounted for.
- **LOVESPACE** publishes its prices in a help article: 50 sq ft unit £132/month on a 1-month plan, collection £199, cover from £4.95/month, up to £50/month off for 3+ months, "dynamic pricing" (first-party, read 2026-12-14). Return delivery is priced on a separate page.
- **easyStorage** gives an instant inc-VAT price without contact details through its postcode → size flow (a 35 sq ft example was £86.60/month and a £129 collection fee on 2026-11-28; JS-only, not re-checked 2026-12-14). Its terms (observed 2026-12-14) charge £6 per mile beyond 10 miles for returns.
- **Regional firms publish simpler prices.** Two West Sussex examples: Sussex Storage Co £21/week per 250 cu ft container, insurance included, no minimum term, collection quoted separately; Henfield Storage 35 sq ft £19.66/week (half price for 2 months), free collection on qualifying stays (both observed 2026-12-14). Search "[county] container storage collection" for the local equivalent.
- **Needs a human:** exact collection/return quotes from quote-only firms, Big Yellow's price (needs contact details), and anything past the date/address step of a booking flow.

## Verify first
1. **Box Co. late-change fee and container liability cap** — `curl -sL -A "Mozilla/5.0" https://www.theboxco.co.uk/pages/terms` — expect clause 4.9 "£125.00 for a 1/2 container and £250.00 for a container" and 13.6.1 "£1,000.00 in total for a full container" — if not → re-explore Domains › theboxco.co.uk (terms are revised often; numbering moved between 2026-11-28 and 2026-12-14).
2. **Sussex Storage Co rate** — fetch https://www.sussexstoragecompany.co.uk/pricing — expect "£21 per week per container for storage and insurance, with no deposit" and "one 250 cu ft container, insurance included" — if not → re-explore Domains › sussexstoragecompany.co.uk.
3. **LOVESPACE price and collection tables** — fetch https://intercom.help/lovespace/en/articles/8999149-how-much-does-your-storage-cost — expect "50 square feet unit costs £132/month" and collection "50 square feet unit costs £199" — if not → re-explore Domains › LOVESPACE.
4. **Henfield Brighton room rates** — fetch https://www.henfieldstorage.co.uk/storage-units/brighton — expect 35 sq ft "£9.83 / week for 2 months, then £19.66/ week" and 50 sq ft £12.60 then £25.20 — if not → re-explore Domains › henfieldstorage.co.uk.
5. **Box Co. return fee** (needs a real browser) — open booking.theboxco.co.uk, enter a postcode and 1 Container, read the order sidebar's "Return charges apply*" note — expect "£249.95/container, within 20 miles" — if not → re-explore Domains › booking.theboxco.co.uk and Observed prices.

## Domains

### www.theboxco.co.uk — UK collected storage by the box or container; terms readable, price catalogue rate-limited
- **Access** (2026-12-14, observed): `/pages/terms` and `/pages/container-storage` return 200 to curl with a browser User-Agent. On 2026-11-28 the same site served a Cloudflare challenge to curl and loaded in a real browser without a CAPTCHA. The Shopify catalogue `/products.json?limit=250` returned **429 "local_rate_limited"** to curl on 2026-12-14; on 2026-11-28 it loaded from an open page in a browser and listed every monthly rate, return-delivery product, cover tier and packing item.
- **Offers** (2026-12-14, first-party claim, `/pages/container-storage`): containers "15sq ft to 200 sqft+", "Free collection on qualifying orders", "Returns in as little as 24h", "Every charge indicated before you pay". Products seen 2026-11-28: half container (25 sq ft) and container (50 sq ft / 250 cu ft); product pages say "Taxes included".
- **Terms that change the total** (2026-12-14, observed, `/pages/terms`):
  - Minimum storage period one month; a £50 early-return fee applies before that, on top of the return delivery charge (9.1.8). After the chosen period storage rolls monthly at the latest price, always charged as a full month (9.1.9).
  - Duration discount: if you choose a longer term for its discount and leave earlier, the company "reserve[s] the right to amend" the discount (7.1). The storage-by-the-box section (3.x) separately says you stay liable to the end of a chosen minimum period; whether that also binds containers is not spelled out, so ask before booking.
  - Changing a collection or return date with less than two full working days' notice: £125 per half container, £250 per container (4.9).
  - Collection fee basis: full container = 2 operatives, a Luton van and up to 2 hours of loading and unloading; half container = 1 operative, a transit van, 1.5 hours. Extra time may be charged at hourly rates "available on request" (4.10).
  - Goods are volume-audited at collection or at the warehouse, and the monthly price (and packing/collection price) can be adjusted to the volume actually stored (4.5).
  - Standard collection and return are **ground floor only**; doorstep service is an upgrade booked by phone or email, priced at the company's discretion (3.6).
  - Return more than 20 miles from the collection address: the company may refuse it or add a distance charge at its current rate, shown before you confirm (3.13–3.14). Some return dates carry a **peak-date charge**, marked on the return calendar (3.15).
  - Liability: £100 per box or item (13.5.1), capped at £500 per half container and £1,000 per full container (13.6.1); enhanced cover replaces the cap up to £1,000 per container (6.4.2, 13.6.4). Cover is "enhanced liability cover", not insurance (6.3).
  - Items over 75 cm long: £50 per item (9.1.12).
- **Gotchas** (2026-11-28, observed in a browser; not re-checked): the booking flow's default line read "Coverage - Up to £500 per container" while the terms gave £1,000 for a full container; the catalogue held two monthly price lists (live `fullc-monthly-storage-zone-N` products and older 2025 lists), so read prices from the booking flow; `/pages/container-storage` then quoted a distance charge of 78p per mile while a catalogue "Container Miles" product was £1.12 (the 2026-12-14 terms no longer state a rate).

### booking.theboxco.co.uk — instant price without personal details (browser only)
- **Access** (2026-12-14, observed): returns 200 to curl but the page is a JS app with no prices in the HTML. On 2026-11-28 it worked in a real browser.
- **How** (2026-11-28, observed in a browser; not re-checked): postcode (Google Places autocomplete: pick a suggestion) → duration slider 1–12 months → items (+/−) → the order sidebar shows monthly price, one-off packing, cover and a "Return charges apply*" note with the return fee. Packing defaults to YES ("Container Box Pack", £66.25), which pushes the earliest collection about 4 days later. No personal details are needed until the collection date and address step; stop there.
- **Gotchas**: the order sidebar sits outside the page's main content, so page-text extractors can miss it. The postcode sets a pricing zone (the rates in Observed prices are for one zone, 2026-11-28).

### easyStorage (easystorage.com, order.easystorage.com, help.easystorage.com) — instant quote flow, fees in the terms
- **Access** (2026-12-14, observed): easystorage.com and `/terms-conditions` return 200 to curl; the help centre at help.easystorage.com reads with curl (category page `/question-category/collect-and-store`). The quote flow at order.easystorage.com is a JS app (cookie banner: "Reject All" works, 2026-11-28).
- **How** (2026-11-28, observed in a browser; not re-checked): homepage postcode box → "Get Best Price" → size slider → recommendation list with monthly price, promo and one-off collection fee, inc VAT, no name or email. With a generic postcode every collection date was greyed out, so availability could not be checked; the return fee and the "PodProtect" cover price were not shown before checkout.
- **Terms** (2026-12-14, observed, `/terms-conditions`): return address more than 10 miles from the collection location: £6 per mile inc VAT; dismantling or assembling furniture £37.50 per item; staff help on an access visit £40 per hour per person.
- **Gotchas** (2026-12-04, from a day-to-day run; not re-checked): one van carries at most three units, so four or more pods mean a second trip; the help centre and terms disagree on the notice needed to change or cancel a collection (1 working day vs 2 clear working days).

### LOVESPACE (www.lovespace.co.uk, intercom.help/lovespace) — prices in help articles only
- **Access** (2026-12-14, observed): the intercom.help article reads with curl. On 2026-11-28 the lovespace.co.uk pricing-help pages rendered with empty price sections to a fetcher.
- **Offers** (2026-12-14, first-party, help article): 1-month plan per month: 15 sq ft £105, 25 sq ft £119, 50 sq ft £132, 100 sq ft £264, 150 sq ft £396, 200 sq ft £532. 3+ months: "up to a £50 discount" per month. Collection by unit size: £124 / £149 / £199 / £375 / £563 / £735. Optional insurance from £4.95/month, cover up to £5,000. Return delivery is charged and priced on a separate page (not read).
- **Gotchas**: "LOVESPACE employs dynamic pricing based on storage unit availability, location, and demand" (first-party), and the collection charge is corrected automatically if the unit size turns out different. Collection and delivery were ground floor only (2026-11-28, from the same help centre; not re-checked).

### www.sussexstoragecompany.co.uk — regional example: container rate published, transport quoted
- **Access** (2026-12-14, observed): curl reads `/pricing`.
- **Offers** (2026-12-14, first-party; wording re-read 2026-12-15): "£21 per week per container for storage and insurance, with no deposit", priced per "250 cu ft container, insurance included"; no minimum term (paraphrase, not re-found verbatim 2026-12-15); weekly or 4-week terms; 24 hours' notice to collect, redeliver or change space. Collection and redelivery are "quoted upfront", separately. West Sussex only.

### www.henfieldstorage.co.uk — regional example: room rates and a collected "click+store" option
- **Access** (2026-12-14, observed): curl reads `/storage-units/brighton` and `/self-storage/clickandstore`.
- **Offers** (2026-12-14, first-party): Brighton store, 35 sq ft £9.83/week for 2 months then £19.66/week; 50 sq ft £12.60 then £25.20/week. click+store: "Free collection & half price for the first 2 months", no loading charges, 2 days' notice for access; return to your door is chargeable, return to one of their stores is free.
- **Gotchas** (2026-11-28, read on the site; not re-checked): free collection and the half-price months required a 3-month prepayment; VAT basis and insurance price not stated.

### www.bigyellow.co.uk — self-storage price behind a details step
- **Access** (2026-11-28, observed; not re-checked): the size picker works but the price only appears after the "your details" step, so no price was read.

### uk.trustpilot.com — reputation checks
- **Access**: 403 to curl on 2026-12-14. On 2026-11-28 and 2026-12-04 a hosted fetch tool read review pages, and the `?search=<word>` filter worked (useful words for collection-day problems: underestimated, didn't fit, second trip, extra pod).

## Dead ends
- theboxco.co.uk/pages/terms-and-conditions — 404 (2026-12-14, observed); the terms are at /pages/terms.
- theboxco.co.uk/products.json — 429 to a plain fetch (2026-12-14); open it in a real browser if you need the catalogue.
- Coupon sites listing "The Box Co." codes pointed at a different store; no code found (2026-11-28).
- Self-storage chains' city "average price" pages (stashbee.com, safestore.co.uk/self-storage-prices) give averages only, with no collection (2026-11-28).
- A small "collect and store" site whose terms page still held template placeholders ("[Company name] Ltd", "Draft for review by a solicitor") and matched no Companies House record (2026-11-28). Check the terms page and Companies House before trusting a new firm.
- Reddit, Mumsnet and MoneySavingExpert: no useful collect-and-store threads found by web search (2026-12-04).

## Observed prices
| Date | Where | What | Price | Basis |
|---|---|---|---|---|
| 2026-11-28 | booking.theboxco.co.uk + catalogue (browser; one pricing zone) | Full container (50 sq ft), monthly, term 1 / 2 / 3 / 4 / 5 / 6 / 7 / 8 / 9 / 10 / 11 / 12 months | £240.00 / 192.00 / 144.00 / 120.00 / 115.20 / 110.40 / 108.00 / 105.60 / 103.20 / 100.80 / 98.40 / 96.00 | inc VAT; not re-checked 2026-12-14 |
| 2026-11-28 | theboxco.co.uk catalogue (browser) | Half container (25 sq ft), monthly, term 1 → 12 months | £195.00 → £78.00 | inc VAT; not re-checked |
| 2026-11-28 | booking sidebar + catalogue (browser) | Return delivery, full / half container, ground floor, within 20 miles | £249.95 / £124.95 | inc VAT; not re-checked |
| 2026-11-28 | booking.theboxco.co.uk (browser) | Collection fee, full container, any term | £0 (no line shown) | before the address step |
| 2026-11-28 | theboxco.co.uk catalogue (browser) | Enhanced cover per container: £1,000 / £2,000 | £16.95 / £18.95 per month | inc VAT; the 2026-12-14 terms cap container cover at £1,000 |
| 2026-11-28 | booking.theboxco.co.uk (browser) | Container Box Pack (5 small, 5 medium, 5 large boxes) | £66.25 | inc VAT |
| 2026-12-14 | theboxco.co.uk/pages/terms | Late date change (< 2 working days), half / full container | £125 / £250 | per container |
| 2026-12-14 | theboxco.co.uk/pages/terms | Early return within the 1-month minimum | £50 | plus return delivery |
| 2026-12-14 | intercom.help/lovespace | 25 / 50 sq ft unit, 1-month plan | £119 / £132 per month | dynamic pricing |
| 2026-12-14 | intercom.help/lovespace | Collection, 25 / 50 sq ft unit | £149 / £199 | one-off |
| 2026-11-28 | order.easystorage.com (browser, one generic postcode) | Collect & Store 35 sq ft | £86.60/month (first 3 months £43.30); collection £129 | inc VAT; not re-checked |
| 2026-12-14 | easystorage.com/terms-conditions | Return more than 10 miles from collection | £6 per mile | inc VAT |
| 2026-12-14 | sussexstoragecompany.co.uk/pricing | 250 cu ft container | £21 per week | insurance included; transport quoted separately |
| 2026-12-14 | henfieldstorage.co.uk (Brighton) | 35 sq ft room | £9.83/week for 2 months, then £19.66/week | VAT basis not stated |
| 2026-12-14 | henfieldstorage.co.uk (Brighton) | 50 sq ft room | £12.60/week for 2 months, then £25.20/week | VAT basis not stated |

## Prep checklist
- Volume: 250 cu ft ≈ 35 sq ft of floor at about 7–8 ft high ≈ one "container" at most firms; LOVESPACE and Box Co. price 50 sq ft as a full container. Over-filling is re-priced after a volume audit (Box Co. 4.5).
- Collection postcode (sets the pricing zone or service area), and the likely return postcode: Box Co. charges distance beyond 20 miles, easyStorage £6/mile beyond 10 miles.
- Floor level and access: Box Co. and LOVESPACE collect from the ground floor only unless you pay for an upgrade.
- Likely term, and whether it is fixed: long-term discounts can be clawed back if you leave early (Box Co. 7.1); rolling months after the term are charged as full months.
- Return date flexibility: avoid peak-date surcharges and late-change fees (Box Co. £250 per container with under two working days' notice).
- Value of goods versus cover: per-item caps (Box Co. £100) apply even inside a container.

## Needs a human
- Exact collection and return quotes from quote-only firms (Sussex Storage Co transport, regional removers) by phone or email.
- Big Yellow's price (needs contact details) and any booking step that asks for name, address, phone or payment.
- Box Co. prices on the day: open the booking flow in a real browser; the catalogue endpoint rate-limits plain fetches.
- Written confirmation from the provider on how early leaving is charged and the rolling rate after the term.

## Changelog
- 2026-11-28 — created from a day-to-day research run (browser and plain fetches, nothing submitted; stopped before the collection address step).
- 2026-12-04 — day-to-day run added easyStorage help-centre and review notes.
- 2026-12-14 — built for publication from a day-to-day draft, generalised (merged a sibling draft's comparison providers). Re-checked read-only with plain fetches: Box Co. terms (changed: late-change fee now £125/£250 per container, distance charge rate no longer stated, peak-date charge and volume audit added, £50 early-return fee), Sussex Storage Co, LOVESPACE, Henfield (35 sq ft rate £19.38 → £19.66/week, 50 sq ft £25.48 → £25.20/week) and easyStorage terms. Not re-checked: Box Co. booking-flow and catalogue prices (catalogue 429, flow needs JS), easyStorage quote, Big Yellow, Trustpilot (403).
- 2026-12-15 — verifier review after merge (tracert#56): spot-checks held (Sussex Storage Co £21/week per 250 cu ft container with insurance; LOVESPACE 50 sq ft £132/month, collection £199). Fixed: check 2 now quotes the page's actual wording (the old quote was a paraphrase), and the references to the researcher's own postcode area were generalised.
