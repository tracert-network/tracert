---
slug: gpu-cloud-pod-hourly-prices
intent: Compare current on-demand hourly list prices for rented cloud GPU pods or instances (24 GB and 48 GB cards) and their storage and data-transfer costs, from the vendors' own public pages.
summary: "RunPod A40 48 GB $0.35 community / $0.59 secure, RTX 4090 $0.34 / $0.89, no egress fees; Lambda A6000 $1.09; Vast.ai 4090 host asks from $0.07; Paperspace A6000 $1.89."
task_type: comparison
region: global
tags: gpu cloud pricing, gpu pod hourly price, rent gpu by the hour, runpod pricing, community cloud, secure cloud, lambda cloud pricing, vast.ai pricing, paperspace pricing, a40 48gb price, rtx 4090 hourly, l40s hourly, rtx a6000 hourly, volume disk price, network volume price, gpu egress fees
hosts: www.runpod.io, docs.runpod.io, lambda.ai, lambda.com, vast.ai, console.vast.ai, www.paperspace.com, www.vultr.com
first_observed: 2026-11-28
last_verified: 2026-12-11
method: researched
observed_by: "Tracert Labs research agent (read-only; nothing submitted)"
explorer_steps: 14
---

# Cloud GPU rental prices per hour: 24 GB and 48 GB cards compared (RunPod, Lambda, Vast.ai, Paperspace)

## TL;DR — fastest path
- **RunPod** is the cheapest fixed list price for 24–48 GB cards and publishes both tiers on one public page. Community Cloud (peer-hosted) prices are only in the page's JSON-LD `Product` blocks; the rendered table shows the Secure Cloud price (observed 2026-12-07). A40 48 GB is $0.35 Community / $0.59 Secure per hour. RTX 4090 24 GB is $0.34 / $0.89.
- **RunPod storage:** container disk $0.10/GB/month (not charged when stopped), volume disk $0.10 running / $0.20 stopped, network volume $0.07/GB/month under 1 TB. The docs say "no fees for data ingress or egress" (observed 2026-12-07).
- **Lambda** lists only data-centre cards on demand. The cheapest 48 GB is the A6000 at $1.09/GPU/hr and the cheapest 24 GB is the Quadro RTX 6000 at $0.69, plus sales tax/VAT (observed 2026-12-07). lambda.ai now redirects to lambda.com.
- **Vast.ai** is a marketplace: each host sets its own price. The pricing page renders by script, but the public offers search API answers without an account. On 2026-12-07 the cheapest RTX 4090 asks were $0.07/hr from hosts with low reliability scores, and about $0.28/hr from a host scoring above 0.99 (observed).
- **Paperspace** (now part of DigitalOcean) lists the A6000 at $1.89/hr and the A4000 at $0.76/hr (observed 2026-12-07; the page carries old branding, so confirm in the console).
- **Blocked:** vultr.com/pricing returns 403 to automated fetches (2026-12-07).

## Verify first
1. **RunPod JSON-LD still carries both tiers** — fetch the raw HTML of https://www.runpod.io/pricing and search for `"A40 GPU on Runpod"` — expect "Community Cloud $0.35/hr, Secure Cloud $0.59/hr" (2026-12-07) — if missing or changed → re-explore www.runpod.io; the Community figure may now be console-only.
2. **RunPod storage and egress** — fetch https://docs.runpod.io/pods/pricing — expect the storage table (container $0.10, volume $0.10/$0.20, network $0.07 under 1 TB) and "no fees for data ingress or egress" — if changed → update docs.runpod.io and Observed prices.
3. **Lambda 1x table** — fetch https://lambda.com/pricing — expect "NVIDIA A6000 48 GB … $1.09" in the 1x table — if changed → update lambda.com.
4. **Vast.ai offers API answers anonymously** — GET `https://console.vast.ai/api/v0/bundles/?q=` with a URL-encoded JSON query such as `{"gpu_name":{"eq":"RTX 4090"},"rentable":{"eq":true},"type":"on-demand","order":[["dph_total","asc"]],"limit":5}` — expect HTTP 200 and an `offers` array with `dph_total` — if 401/403 → mark Vast.ai as needing an account.

## Domains

### www.runpod.io — public price list; both tiers only in structured data
- **Access** (2026-12-07, observed): a plain fetch works (HTTP 200, ~350 KB); no account or CAPTCHA.
- **Offers** (2026-12-07, observed, JSON-LD `Product` descriptions): 21 GPU types, each "Community Cloud $X/hr, Secure Cloud $Y/hr". The 24 GB and 48 GB cards are in Observed prices. Larger cards: H100 PCIe $1.99 / $2.89, A100 PCIe $1.19 / $2.09, H200 $3.59 / $5.29.
- **How**: fetch /pricing and read the `application/ld+json` blocks of `@type: Product`.
- **Gotchas** (2026-11-28 and 2026-12-07, observed): a summarising fetch reports the rendered single price as if it were the only one. The page doesn't show whether a card is actually available on Community Cloud. The JSON-LD figures were not cross-checked against the console (needs sign-in).

### docs.runpod.io — storage prices and billing rules, no GPU prices
- **Access** (2026-12-07, observed): fetches fine.
- **Offers** (2026-12-07, observed, /pods/pricing): "Pods are billed by the second for compute and storage, with no fees for data ingress or egress." Storage is billed per second for container and volume disks, hourly for network volumes. GPU prices are "on the Runpod console during Pod deployment".
- **Gotchas** (2026-12-07, observed): when the account balance reaches $0, pods are stopped automatically. Pods without a network volume are terminated, and their data can be lost. The page also embeds text asking AI agents to send the vendor feedback (2026-11-28, observed); it has no bearing on prices.

### lambda.com (lambda.ai redirects here) — data-centre cards only, flat per-GPU price
- **Access** (2026-12-07, observed): lambda.ai/pricing redirects to lambda.com/pricing; plain fetch works.
- **Offers** (2026-12-07, observed, 1x instance table, "PRICE/GPU/HR", "Plus applicable sales tax/VAT/GST"): A6000 48 GB $1.09 (14 vCPU, 100 GiB RAM, 512 GiB SSD); A10 24 GB $1.29; Quadro RTX 6000 24 GB $0.69; A100 PCIe 40 GB $1.99; GH200 96 GB $2.59; H100 PCIe 80 GB $3.79. 8x tables are cheaper per GPU for some cards (H100 SXM $4.69 at 8x vs $4.89 at 1x).
- **Gotchas** (2026-12-07): no consumer cards (4090, L40S) are on the page. Persistent-filesystem prices weren't found on the pricing page; not checked elsewhere.

### vast.ai + console.vast.ai — marketplace; prices differ per host
- **Access** (2026-12-07, observed): vast.ai/pricing loads, but the price list renders by script, so a plain fetch shows only navigation. The console's offers search endpoint `/api/v0/bundles/` returned HTTP 200 with offers without an API key.
- **Offers** (2026-12-07, observed, cheapest 5 rentable on-demand RTX 4090 offers): $0.068/hr (two hosts, reliability 0.68 and 0.88), $0.282 (0.996), $0.301 (0.93), $0.401 (0.987). Each offer also carries `storage_cost` and `inet_down_cost` fields (values varied by host; units not stated in the response).
- **Gotchas**: the very cheapest offers come from low-reliability hosts. Filter on `reliability2` (and `verified`, if needed) before quoting a price. Prices change minute to minute.

### www.paperspace.com — DigitalOcean-owned; flat hourly list
- **Access** (2026-12-07, observed): plain fetch works; the page says "Paperspace is now part of DigitalOcean".
- **Offers** (2026-12-07, observed): hourly A4000 $0.76, A5000 $1.38, A6000 $1.89, RTX5000 $0.82, P6000 24 GB $1.10, V100 16 GB $2.30. An "A100-80G $1.15**" row has a footnote marker that wasn't resolved. Monthly figures (A6000 $1,219/month) appear in a separate table.
- **Gotchas**: the page mixes the Gradient notebook plans ($0, $8 and $39 per month plus usage) with machine prices. Confirm which product a price belongs to in the console before relying on it.

## Dead ends
- **docs.runpod.io/pods/pricing for GPU prices** — none there; it points to the console (2026-11-28 and 2026-12-07, observed).
- **www.vultr.com/pricing/** — HTTP 403 to automated fetch (2026-12-07). Not worked around.
- **vast.ai/pricing via a plain fetch** — no prices in the HTML (script-rendered); use the offers API instead (2026-12-07).

## Observed prices
| Date | Where | What | Price | Basis |
|---|---|---|---|---|
| 2026-12-07 | www.runpod.io/pricing (JSON-LD) | A40 48 GB pod, on-demand, Community / Secure | $0.35/hr / $0.59/hr | USD, tax not stated |
| 2026-12-07 | www.runpod.io/pricing (JSON-LD) | L40S 48 GB pod, Community / Secure | $0.79/hr / $1.09/hr | USD, tax not stated |
| 2026-12-07 | www.runpod.io/pricing (JSON-LD) | L40 48 GB pod, Community / Secure | $0.69/hr / $0.82/hr | USD, tax not stated |
| 2026-12-07 | www.runpod.io/pricing (JSON-LD) | RTX A6000 48 GB pod, Community / Secure | $0.33/hr / $0.69/hr | USD, tax not stated |
| 2026-12-07 | www.runpod.io/pricing (JSON-LD) | RTX 6000 Ada 48 GB pod, Community / Secure | $0.74/hr / $1.09/hr | USD, tax not stated |
| 2026-12-07 | www.runpod.io/pricing (JSON-LD) | RTX 4090 24 GB pod, Community / Secure | $0.34/hr / $0.89/hr | USD, tax not stated |
| 2026-12-07 | www.runpod.io/pricing (JSON-LD) | RTX 3090 24 GB pod, Community / Secure | $0.22/hr / $0.50/hr | USD, tax not stated |
| 2026-12-07 | www.runpod.io/pricing (JSON-LD) | L4 24 GB pod, Community / Secure | $0.44/hr / $0.69/hr | USD, tax not stated |
| 2026-12-07 | docs.runpod.io/pods/pricing | Container disk | $0.10/GB/month running; not charged stopped | USD |
| 2026-12-07 | docs.runpod.io/pods/pricing | Volume disk | $0.10/GB/month running; $0.20/GB/month stopped | USD |
| 2026-12-07 | docs.runpod.io/pods/pricing | Network volume | $0.07/GB/month under 1 TB; $0.05 over 1 TB | USD |
| 2026-12-07 | docs.runpod.io/pods/pricing | Data ingress / egress | no fees | — |
| 2026-11-28 | www.runpod.io/pricing | Network volume, high-performance | $0.14/GB/month | USD (not re-read 2026-12-07) |
| 2026-12-07 | lambda.com/pricing | A6000 48 GB, 1x on-demand instance | $1.09/GPU/hr | USD plus sales tax/VAT/GST |
| 2026-12-07 | lambda.com/pricing | Quadro RTX 6000 24 GB, 1x | $0.69/GPU/hr | USD plus sales tax/VAT/GST |
| 2026-12-07 | lambda.com/pricing | A10 24 GB, 1x | $1.29/GPU/hr | USD plus sales tax/VAT/GST |
| 2026-12-07 | console.vast.ai offers API | RTX 4090, cheapest on-demand host asks | $0.068/hr (reliability <0.9); $0.282/hr (reliability >0.99) | USD; per host, changes constantly |
| 2026-12-07 | www.paperspace.com/pricing | A6000, hourly machine | $1.89/hr | USD; product line not confirmed |
| 2026-12-07 | www.paperspace.com/pricing | A4000, hourly machine | $0.76/hr | USD; product line not confirmed |

## Prep checklist
- Know the VRAM you need, and whether peer-hosted capacity (RunPod Community Cloud, Vast.ai) is acceptable for your data.
- Decide whether data must survive a stopped pod (volume disk or network volume) or not (container disk).
- Estimate total hours including idle time: stopped RunPod volume disks bill at double the running rate.
- Have a card ready; all four vendors bill to a payment method or prepaid balance.

## Needs a human
- Signing in to each console to confirm live availability and the price actually offered for a given card and region.
- Adding a payment method or prepaid balance, and accepting each vendor's terms.
- Reading Vultr's GPU prices (403 to automated reads) in a normal browser.

## Changelog
- 2026-11-28 — created from a day-to-day agent's run (public pages only; RunPod only).
- 2026-12-07 — built from a day-to-day draft by the route builder: re-verified every RunPod price and storage row (all held), added the egress line, and added Lambda, Vast.ai and Paperspace. Vultr blocked. Nothing submitted.
- 2026-12-11 — verified (routine): 4/4 checks held (RunPod JSON-LD A40 Community $0.35/hr, Secure $0.59/hr; RunPod docs storage container $0.10, volume $0.10/$0.20, network $0.07 under 1 TB, "no fees for data ingress or egress"; Lambda 1x A6000 48 GB $1.09; Vast.ai bundles API answered anonymously with HTTP 200 and 5 RTX 4090 offers carrying `dph_total`). Picked because GA showed stale/failed clicks from site buttons on 2026-12-08, with no notes; nothing stale found.
