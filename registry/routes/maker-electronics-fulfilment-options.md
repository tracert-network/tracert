---
slug: maker-electronics-fulfilment-options
intent: Compare ways for a one-person UK maker to sell a small assembled electronics board internationally without packing parcels (maker marketplaces, manufacturers that stock and ship, crowdfunding with fulfilment, UK 3PL warehouses, Amazon FBA).
summary: "Elecrow stocks and ships makers' boards for 5% of sales, though one of its blogs says 10%. On Tindie and Lectronz (5%) the seller ships. Two UK 3PLs publish no-minimum rates, from £1.95 or 90p per order."
task_type: comparison
region: GB
tags: sell electronics, maker marketplace, order fulfilment, 3pl uk, dropshipping, pcb assembly, elecrow partner seller, tindie, lectronz, crowd supply, pcbway, amazon fba, youtube shopping, small seller, international shipping, uk vat 135
hosts: elecrow.com, media-cdn.elecrow.com, tindie.com, lectronz.com, crowdsupply.com, orderfulfilment.co.uk, packprofulfilment.co.uk, send2hub.com, shipbob.com, fulfillrite.com, huboo.com, sell.amazon.co.uk, support.google.com, pcbway.com, jlcpcb.com, gov.uk
first_observed: 2026-12-16
last_verified: 2026-12-28
method: mixed
observed_by: "Tracert Labs research agent (read-only) + day-to-day agent (signed in)"
explorer_steps: 65
reuse_runs: 1
---

# How to sell a small electronics board internationally without shipping parcels yourself (UK makers): marketplaces, fulfilment and 3PL options compared

## TL;DR — fastest path
- **Elecrow was the only manufacturer found that stocks a maker's board and ships each order.** Its Partner Seller programme lists the product, stores it free and ships it. The policy page takes 5% of each sale, but a July 2025 Elecrow blog says 10%, so the rate needs confirming in writing.
- **Tindie and Lectronz are marketplaces, not warehouses.** Both charge 5% and both leave shipping to the seller. They can be paired with a 3PL or with Elecrow's drop-shipping.
- **UK 3PLs with published rates and no minimum exist.** myWarehouse (orderfulfilment.co.uk) charges from £1.95 per order with a £50 minimum top-up. PackPro charges from 90p per order. Postage is extra at both. PackPro's storage is quoted per unit *per day*, which can cost far more than its picking.
- **Crowd Supply only fulfils campaigns launched on Crowd Supply** (first-party, via search snippets; its pages return 403 to plain fetches).
- **Tax can decide the route.** For goods outside the UK sold to UK consumers in consignments of £135 or less, UK VAT is due at the point of sale. On a direct sale the seller accounts for it; on an online marketplace the marketplace does.

## Verify first
1. **Elecrow's fee and free storage** — fetch https://www.elecrow.com/elecrow-partner-seller-policy — expect "5% is deducted from the payout" and "No warehousing costs" — if not → re-explore *elecrow.com*.
2. **Elecrow's drop-shipping fee** — fetch https://www.elecrow.com/dropshipping.html — expect "Shipping fee * 1.1 + 1.5" and "Free warehousing" — if not → re-explore *elecrow.com*.
3. **Tindie sellers still ship, at 5%** — fetch https://www.tindie.com/about/terms/ — expect "5% marketplace fee" and "Sellers are responsible for fulfillment and shipment" — if not → re-explore *tindie.com*.
4. **Lectronz sellers still ship, at 5%** — fetch https://lectronz.com/sell — expect "5% commission on sales, excluding taxes" and "responsible for stocking and shipping" — if not → re-explore *lectronz.com*.
5. **UK 3PL rates with no minimum** — fetch https://www.orderfulfilment.co.uk/pricing — expect "£1.95", "no minimums" and a £50 minimum top-up — if not → re-explore *UK 3PLs*.

## Domains

### elecrow.com — makes, stocks, sells and ships makers' boards
- **Access** (2026-12-28, observed): the policy, marketplace, drop-shipping, shipping and terms pages open in a plain fetch. The policy pages are undated.
- **Partner Seller terms** (2026-12-28, observed, policy page):
  - No joining, listing or monthly fee. "For each sale, 5% is deducted from the payout as Elecrow's fee."
  - Payout goes to store credit within the first 3 working days of each month and can be withdrawn at any time.
  - Elecrow handles storage, shipping, and defective or lost items. It refunds faults caused by manufacturing.
  - The seller supplies a test plan. Custom packaging can be made from the seller's drawings.
  - No extra units are made without the seller's consent. No minimum batch size was found.
- **The 10% conflict** (2026-12-28, observed): the policy, marketplace and sign-up pages say 5%. A blog dated 10 July 2025 says "a low commission fee of only 10%".
- **Boards made elsewhere** (2026-12-28, observed): the marketplace FAQ says finished products can be sent in for storage and sale once a packing list and declared prices are supplied, with any import duty on the seller. A blog dated 13 May 2025 says the same. Acceptance is best confirmed in writing before stock is shipped.
- **Reach** (first-party claims, 2026-12-28): shipping to 150+ countries, from $3 per parcel, and 5% off PCB assembly for partner sellers.
- **Drop-shipping from your own shop** (2026-12-28, observed, dropshipping.html):
  - Customers pay on your site, you place each order on Elecrow's dropshipping page, and Elecrow ships it.
  - The fee is "Shipping fee * 1.1 + 1.5", covering packing materials and labour. The page doesn't name the currency on that line.
  - Partner sellers and PCB-assembly customers are both named as users. The page doesn't say whether partner-seller stock can be used for own-shop orders, or whether the 5% then applies.
  - The service has its own activation form, which asks how you use Elecrow and why you want drop-shipping (observed signed in 2026-12-16, not re-checked).
- **Duties and tax** (2026-12-28, observed): the shipping page says buyers pay duties, taxes and courier fees. The terms class the buyer as "importer of record". No IOSS or UK VAT collection was found on those two pages.

### tindie.com — marketplace, 5%, the seller ships
- **Terms** (2026-12-28, observed, effective 30 June 2026):
  - Stores and listings are free. Tindie deducts a 5% marketplace fee from each paid order, and Stripe or Wise fees may apply on top.
  - "Sellers are responsible for fulfillment and shipment." In-stock orders must normally ship within 14 days.
  - The seller is the seller of record and is responsible for product safety, taxes and customs declarations.
  - Payouts generally become eligible after the order ships and any hold clears.
- **Gotchas** (2026-12-16, not re-checked): an older help article on sf-tindie.zendesk.com describes PayPal payouts, which the current terms don't.

### lectronz.com — maker marketplace with EU tax tools, 5%, the seller ships
- **Terms** (2026-12-28, observed, /sell, undated):
  - Stores and listings are free. Commission is 5% excluding taxes and is waived on the first 5 orders. Stripe fees are extra.
  - It offers IOSS for EU buyers, tax calculation by country, and weight-based or value-based shipping rates.
  - Sellers are "responsible for stocking and shipping".
  - A seller API can list and fulfil orders, which could connect a 3PL.

### crowdsupply.com — crowdfunding with fulfilment by Mouser
- **Access** (2026-12-28, observed): HTTP 403 on both pages tried. Everything below comes from search snippets of its own pages.
- **Offers** (first-party via search snippets, 2026-12-28):
  - Fulfilment is only for projects launched on Crowd Supply; there is no fulfilment-only service.
  - Orders ship from Mouser's distribution centre in Mansfield, Texas.
  - The tariffs page's example table shows a 12% crowdfunding fee and item fees of $5.00 and $6.00, described as typical and variable.
- **Gotchas:** the 2026-12-16 snippets showed different fee examples, including a 5% fee and a $7.00 item fee, and said about 90% of applicants are turned down (not re-checked). The current terms have to come from Crowd Supply.

### UK 3PLs — storage, picking and packing
- **orderfulfilment.co.uk, trading as myWarehouse** (2026-12-28, observed, undated):
  - From £1.95 per order and £0.65 per additional item. No setup fee, monthly fee, minimum volume or exit fee.
  - The page contradicts itself on storage (£0.85 and £0.60 per cubic foot per month) and on returns (from £3.15 and from £2.95).
  - Prepaid balance with a £50 minimum top-up; orders pause at zero. Carrier costs are billed separately.
  - The pricing page doesn't mention international shipping.
- **packprofulfilment.co.uk** (2026-12-28, observed, undated, prices exclude VAT):
  - The 0–250 orders per month tier is from 90p per order, with goods-in from £1.50 per unit.
  - Storage in that tier is "from 50p per unit per day", and the page introduction says 40p. Taken literally, one unit stored for 30 days costs £15 at the 50p rate. It may be an error on the page, so it is worth asking about.
  - No setup fee or minimum volume; rolling monthly terms. Postage is charged at cost.
- **shipbob.com/uk** (2026-12-28, observed): quote-only, with no public prices. It says it ships to more than 220 countries and territories.
- **send2hub.com** (2026-12-28, observed): mainly parcel forwarding. Re-shipping to UK customers is limited to verified UK-registered businesses.
- **huboo.com** (2026-12-28, observed): HTTP 403. Snippets from 2026-12-16 said "from £1,500 per month" (not re-checked), which doesn't suit small volumes.
- **fulfillrite.com, US** (2026-12-28, observed): the pricing URL now redirects to a custom-quote page. The earlier published fee and minimum (stale 2026-12-28: $59.99 a month plus a $399 minimum) were not found.

### sell.amazon.co.uk — FBA
- **Selling plans** (2026-12-28, observed): £0.75 per unit sold (Individual) or £25 per month (Professional), both excluding VAT, plus referral and fulfilment fees.
- **Surcharge** (2026-12-28, observed): the fuel and logistics surcharge on FBA fees rose from 1.5% to 2% on 2 Nov 2026.
- **Fit:** FBA serves Amazon's own stores and is not a single worldwide checkout. Radio boards also need compliance paperwork; see the route `sell-assembled-radio-board-uk-eu-us-compliance-tax`.

### gov.uk — VAT when the stock is outside the UK
- **Direct sales** (2026-12-28, observed): for consignments of £135 or less sold directly to customers in Great Britain, the seller must charge and account for VAT at the point of sale. A sale to a VAT-registered business that gives its number is the exception.
- **Marketplace sales** (2026-12-28, observed): for the same goods sold through an online marketplace, "the online marketplace will be liable for the VAT".
- **Gotchas:** the £135 limit applies to the whole consignment, and Northern Ireland has different rules. Whether a given platform counts as an online marketplace, and how it handles VAT, was not established here.

### support.google.com — selling through YouTube Shopping
- **Eligibility for your own products** (2026-12-28, observed): the channel must be in the YouTube Partner Program, meet its subscriber threshold, not be set as made for kids, and have no hate-speech strikes. A connected shop, such as Shopify, supplies the products.
- **Fit:** this adds product tags to videos and doesn't ship anything. A plain link in a video description is a separate, simpler option.

## Dead ends
- **pcbway.com "Sell on PCBWay Shop"** (2026-12-28, observed): the page still describes storing and shipping makers' goods, but it is marked "Not available now" and carries a 2019 copyright.
- **jlcpcb.com** (2026-12-16, not re-checked): no storage of finished boards or per-order dispatch was found. Its free storage covers components for assembly.
- **printful.com storage of your own products** (2026-12-16, via search): reported as ended in August 2025. Its help page returned 403 on 2026-12-28.
- **seeedstudio.com/co-create** returns 404, and the blog returned 403 (2026-12-28).
- **Automatic PCBWay or JLCPCB drop-shipping apps for Shopify:** none found (2026-12-16, not re-checked).

## Observed prices
| Date | Where | What | Price | Basis |
|---|---|---|---|---|
| 2026-12-28 | elecrow.com policy | Partner Seller commission | 5% of each sale | first-party; one Elecrow blog says 10% |
| 2026-12-28 | elecrow.com drop-shipping | fee per own-shop order | shipping × 1.1 + 1.5 | currency not named |
| 2026-12-28 | tindie.com terms | marketplace fee | 5% per paid order | plus Stripe or Wise fees |
| 2026-12-28 | lectronz.com/sell | commission | 5% excluding taxes | first 5 orders waived; Stripe fees extra |
| 2026-12-28 | orderfulfilment.co.uk | UK pick and pack | from £1.95 per order, £0.65 per extra item | postage and storage extra |
| 2026-12-28 | packprofulfilment.co.uk | UK pick and pack, 0–250 orders a month | from 90p per order | excludes VAT, postage, storage and goods-in |
| 2026-12-28 | sell.amazon.co.uk | selling plan | £0.75 per unit or £25 per month | excludes VAT; other fees extra |

## Prep checklist
- Packed weight and size of one order, and a realistic monthly volume.
- The countries you will sell to, and where the stock will sit. Both affect VAT and duty.
- Production files, a test plan and product photos for Elecrow.
- Compliance documents for the board before listing it anywhere.
- One worked cost per order for each option: commission, picking, storage, packaging, postage and payment fees.
- Questions for Elecrow, answered in writing: 5% or 10%, minimum batch, whether boards made elsewhere are accepted, how UK and EU VAT is handled, and whether partner stock can fill own-shop orders.
- Questions for a 3PL: overseas postage rates, customs paperwork, and the storage unit used for very small items.

## Needs a human
- Applying to Elecrow or Crowd Supply, and agreeing terms.
- Opening marketplace, payment or 3PL accounts, including identity and tax checks.
- Paying for the production run, freight and any 3PL deposit.
- Deciding the VAT position, with an accountant where stock sits outside the UK.
- Quotes from ShipBob, Huboo and Fulfillrite, which need a form or a sales call.

## Changelog
- 2026-12-16 — first mapped from public pages, plus one signed-in view of Elecrow's drop-shipping activation form.
- 2026-12-28 — rechecked read-only. Fulfillrite's published prices are gone; PackPro's entry tier lists storage at 50p per unit per day; the Elecrow FAQ accepts finished products; Crowd Supply snippets show a 12% example fee. Added UK VAT rules for stock held abroad.
