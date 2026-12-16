---
slug: free-press-release-distribution
intent: Compare press-release distribution sites that claim a free tier for a software or AI product launch, covering what a free release really gets (where it is published, links, limits, review, syndication), the catches, and the cheapest paid tiers for contrast.
summary: "Free tiers at PRLog, PRFree, Pressbox (no account), IssueWire (1st release), 1888PressRelease, openPR (1 per 30 days), PressReleasePoint, PR.com: on-site page only, mostly nofollow; wires from $149."
task_type: comparison
region: global
tags: press release, free press release, pr distribution, newswire, press release sites, launch, software launch, ai product launch, saas, startup, nofollow, backlink, syndication, google news, pricing, prlog, prfree, pressbox, issuewire, openpr, ein presswire, pr newswire
hosts: www.prlog.org, prfree.org, pressbox.com, www.issuewire.com, www.1888pressrelease.com, www.openpr.com, service.open-pr.com, www.pressreleasepoint.com, www.pr.com, www.einpresswire.com, www.24-7pressrelease.com, www.prunderground.com, www.newswire.com, www.prnewswire.com, www.businesswire.com, www.globenewswire.com, www.prweb.com, www.newswiretoday.com, free-press-release.com, onlineprnews.com, www.prurgent.com, www.briefingwire.com, www.prfire.co.uk, www.pr-inside.com
first_observed: 2026-11-22
last_verified: 2026-12-14
method: researched
observed_by: "Tracert Labs research agent (read-only; nothing submitted)"
explorer_steps: 34
---

# Free press release distribution sites for a product launch: what a free release really gets (PRLog, PRFree, Pressbox, openPR, IssueWire vs paid wires)

Research only: public pages, pricing pages and terms were read with curl and web search. No account was created and nothing was submitted, so everything behind a login (form fields, real review times, what happens to a free release after it goes live) is unconfirmed. Product directories and launch communities are covered by other routes.

## TL;DR — fastest path
- Eight sites had a free tier (2026-11-22; re-read 2026-12-14 except openPR's rules): **PRLog** (ad-supported), **PRFree**, **Pressbox** (one release with no account or card), **IssueWire** (first release only), **1888PressRelease**, **openPR** (one per 30 days), **PressReleasePoint** (one per three months) and **PR.com** (reduced "free package"). All but Pressbox need an account; Pressbox verifies by an emailed link instead.
- "Free" means a page on that site plus its own feeds. On every site with a plan table, syndication to news sites, Google News inclusion and journalist email are paid. Pressbox states it outright: "Free publication does not email journalists" (observed 2026-12-14; stale 2026-12-15: that line is gone from the rewritten /pricing, where journalist outreach is a paid per-contact add-on).
- Links: Pressbox's own table said the company link is **nofollow on free, dofollow after payment** (observed 2026-12-14; stale 2026-12-15: the rewritten pricing page no longer states link status). Sampled live releases had nofollow links at PRLog, 1888PressRelease and IssueWire (2026-11-22). PRFree's sampled releases carried company links without nofollow (2 on 2026-11-22, 1 on 2026-12-14; plans unknown). PR.com's sampled releases had no body links; "$29.95 per link" sits beside its free package.
- Cheapest paid steps: PressReleasePoint $8, 1888PressRelease Gold $15, PRLog Basic $29, 24-7 Press Release "Simple Post" $29, Pressbox $0.23 per selected journalist contact, 3 to 1,000 per order, so from $0.69 (observed 2026-12-15; stale 2026-12-15: $29 for up to 200 recipients on 2026-12-14, £29 on 2026-11-22), openPR €49 + VAT. Wire distribution starts at $149 (EIN Presswire) and $389–$479 for PR Newswire online distribution via resellers (all observed 2026-12-14).
- Dead or no longer free: Newswire Today (no free tier since 2017), Free-Press-Release.com (HTTP 410), Online PR News (does not resolve), PRUrgent ($5), BriefingWire ($2.99/month), PR Fire (£95 + VAT). See Dead ends.
- curl with a browser User-Agent reads almost everything; openPR (bunny.net browser check), Business Wire, GlobeNewswire and PRWeb return 403.

## Verify first
1. **PRLog free ad-supported tier with paid steps at $29 / $49 / $99**: `curl -sL -A "Mozilla/5.0" https://www.prlog.org/press-release-comparison.html`. Expect column heads "Free Ad Supported", "Basic $29 per PR", "Premium $49 per PR", "Premium2 $99 per PR". If not, re-explore Domains › prlog.org.
2. **Pressbox publishing is free and distribution is $0.23 per journalist contact**: `curl -sL -A "Mozilla/5.0" https://pressbox.com/pricing`. Expect "$0 to publish", "$0.23 for each selected eligible journalist" and "Choose 3–1,000 eligible contacts per order"; then `curl -sL -A "Mozilla/5.0" https://pressbox.com/press-releases/submit` and expect "No account or card needed." If not, re-explore Domains › pressbox.com.
3. **openPR is free for one release per 30 days and sells credits from €49**: `curl -sL -A "Mozilla/5.0" https://service.open-pr.com/`. Expect "more than one press releases per 30 days" and "openPR Credit (1) … 49.00 €". If not, re-explore Domains › openpr.com.
4. **PRFree is free on-site with human review**: `curl -sL -A "Mozilla/5.0" https://prfree.org/pages/faq`. Expect "On-site publishing is free and doesn't require a credit card" and "Unlisted releases are marked not to be indexed". If not, re-explore Domains › prfree.org.
5. **Newswire Today is still not free**: `curl -sL -A "Mozilla/5.0" https://www.newswiretoday.com/advertise.php`. Expect "No free Basic submission, effective January 2017". If that line is gone, move it out of Dead ends and re-explore.

## Domains

### prlog.org — free ad-supported page, account needed, links nofollow
- **Access** (2026-12-14, observed): public pages return 200 to curl. An account is required to submit; the account page redirects to a "JavaScript required" page (2026-11-22). The FAQ index lists an entry about a phone verification call not arriving (first-party FAQ title, 2026-11-22); whether phone verification is mandatory was not confirmed.
- **Offers** (2026-12-14, observed, `/press-release-comparison.html`): Free Ad Supported, Basic $29, Premium $49, Premium2 $99 per release; multi-release pricing from $46.33 each for 3 Premium. On 2026-11-22 the free column listed hosting with a press room, search-engine distribution, 1 industry, 1 tag, 500 words, "2 plain" clickable links, 1 video, scheduling 1 day ahead; subscriber distribution, front-page listing, Google News and syndication to 200+ / 500+ sites were paid only. A PR Newswire online add-on was $389 per release (`/pub/prnewswire/`, 2026-11-22).
- **Links** (2026-11-22, observed): 3 sampled live releases had `rel="nofollow"` on every outbound link (plans unknown). The FAQ says only body URLs starting with `http://` become clickable on the free format; anchor tags show as text.
- **Content rules** (2026-12-14, observed, `/static/tos.html`): content must not be "machine- or randomly-generated" or spam aimed at search rankings. How this is detected is not stated.

### prfree.org — free on-site page, personal account, human review
- **Access** (2026-12-14, observed): curl gets 200. "A personal account is enough to submit a release. You don't need a credit card" (first-party, `/pages/how-it-works`).
- **Offers** (2026-12-14, first-party, `/pages/how-it-works`, `/pages/faq`): on-site publishing is free; paid distribution to other sites is optional (prices not on public pages). Each release gets a shareable URL when it goes live, but inclusion in public listings is reviewed; "Unlisted releases are marked not to be indexed" and indexing is not guaranteed. A published free release cannot be edited, only withdrawn and resubmitted.
- **Content rules** (2026-12-14, first-party, `/pages/editorial-guideline`): every release is reviewed by a human editor (not fact-checked); third person; 250–2,000 words; summary 160 characters or fewer; a valid email and phone number in the contact block; no HTML, tables or all-caps; advert-style copy is rejected. No rule about AI-written text was found.
- **Links** (observed): company links carried no nofollow on 2 sampled releases (2026-11-22) and 1 sampled release (2026-12-14); plans unknown.
- **Stale** (stale 2026-12-14: "up to five links" and "one to three business days" review, both read on how-it-works 2026-11-22, are no longer on the page).

### pressbox.com — free release without an account; distribution priced per journalist contact
- **Access** (2026-12-14, observed): curl gets 200. The submit page (`/press-releases/submit`) says "verify your email and approve publication. No account or card needed."; an optional image is chosen at the final step after email verification.
- **Offers** (2026-12-15, first-party, `/pricing`, rewritten since 2026-12-14): "$0 to publish". Distribution is "$0.23 × selected eligible contacts", 3–1,000 contacts per order ("from $0.69"); examples on the page: 50 journalists $11.50, 500 $115, 800 $184. "No subscription and no fixed-price campaign tier"; the paid order includes what was the full campaign (targeting, delivery and response tracking, 30-day report). "Your release remains live for free, whether or not you purchase distribution." Prices in USD, Stripe checkout. Optional monthly plans: Pro $49/month (60 release submissions, 250 AI assists) and Agency $129/month (300 submissions). Coverage, indexing and AI citations "are not guaranteed".
- **Offers** (stale 2026-12-15; 2026-12-14, first-party, `/pricing`): $0 tier with a permanent release page, company newsroom, structured data and RSS/Atom/JSON feeds; 1 release submission per month and 3 AI assists per month. "Free publication does not email journalists." Paid one-off options: **$29** Automatic Distribution (up to 200 relevant media recipients, 7-day report) and **$129** Customised Media Campaign (up to 500, 30-day report), "billed in USD". On 2026-11-22 the same page showed £29 (up to 100 recipients) and £129.
- **Links** (2026-12-14, first-party; stale 2026-12-15: no longer stated on /pricing): company link "Nofollow" on free, "Dofollow after confirmed payment". 3 sampled live releases had `rel="nofollow noopener"` (2026-11-22, observed).
- **Gotchas**: the pricing page says it does not claim publication puts a release into AI training data or guarantees AI citations (first-party, 2026-12-14).

### issuewire.com — first release free, stripped-down tier, links nofollow
- **Access** (2026-12-14, observed): curl gets 200; sign-up required. Home page: "Post Your First PR FREE" and "You get 1 *free PR" (first-party).
- **Offers** (2026-11-22, observed on `/signup/pricingdetails`): the Free column had no guaranteed placements, no Google/Bing/Google News/Apple News inclusion, no subscriber send, ads, no report; it did list 4 anchor-text links, up to 5 images, video embeds, PDF copy and scheduling. Paid tiers: Tier 1, Tier 1 Pro, Tier 2, Tier 2 Pro, Tier 2 Premium.
- **Links** (2026-11-22, observed): 1 sampled live release had `rel="nofollow noopener"` on all outbound links.
- **Content rules** (2026-11-22, first-party `/editorial-guideline`): reviewed before distribution; 250–2,000 words; summary ≤160 characters; contact email and phone inside the release. The wording closely matches PRFree's older guideline; a shared operator is possible but not confirmed.
- **Gotchas** (2026-12-14, observed): paid prices are filled in by JavaScript and show as "$0" to curl, so no IssueWire price was confirmed.

### 1888pressrelease.com — free plan with ads, account needed, links nofollow
- **Access** (2026-12-14, observed): curl gets 200; submitting leads to a login (2026-11-22).
- **Offers** (2026-12-14, observed, `/pricing-distribution-plans.html`): Free Plan, Gold $15, Platinum $25, Diamond $50, Ultimate $150, Ultimate Plus $249 (struck $300), per release. On 2026-11-22 the features ticked only from Gold up included image, attachment, PDF, no ads in the release, post-submission edits, listing above free releases and a permanence guarantee; Google News from Platinum.
- **Links** (2026-11-22, observed): 3 sampled live releases had `rel="nofollow"`.
- **Gotchas**: since permanence is a paid feature, a free release may be removed later (inferred from the plan table; no retention period stated).

### openpr.com — one free release per 30 days, heavy bot wall
- **Access** (2026-12-14, observed): the home page returned a bunny.net "establishing a secure connection" page (403) to curl even with a browser User-Agent; on 2026-11-22 the home page loaded but the submit, About/FAQ, terms and release pages were all behind the same check, and Wayback captures were of the 403 page. A real browser is needed to read the rules.
- **Offers** (2026-12-14, observed, `service.open-pr.com`): credits are for those who "want to submit more than one press releases per 30 days": 1 credit €49, 10 €169, 30 €199, 50 €279, 100 €449, 500 €999, plus VAT. Deletion or correction €10 + VAT (2026-11-22).
- **Content rules** (2026-11-22, first-party, credit shop): no adult content, pills or supplements, duplicates or spam.
- **Not confirmed**: nofollow status, word and image limits, review time, whether an account is needed.

### pressreleasepoint.com — one free release every three months, no anchor links
- **Access** (2026-12-14, observed): curl gets 200 on `/submit-press-release`. Login required. One inner page showed a maths CAPTCHA (2026-11-22).
- **Offers** (2026-12-14, first-party): free limit "one press release for three months"; anchor-text links "allowed only in paid press release submissions". Credits: 1 for $8, 3 for $22.50, 5 for $36, 10 for $65, 100 for $580. Submission to "15+ other free PR websites" $9.95.

### pr.com — reduced "free package" beside paid tiers from $60
- **Access** (2026-12-14, observed): curl gets 200; submitting needs an account ("Create Free Account").
- **Offers** (2026-12-14, first-party, `/press-release-pricing`): paid packages $60, $100 and $300; "The free package receives a reduced distribution to general search engines, in PR.com, some 3rd party and news websites, and RSS feeds", with "$29.95 per link" next to it (reading: a hyperlink is a paid extra on the free package; not confirmed).
- **Links** (2026-11-22, observed): 3 sampled release pages had no outbound hyperlinks in the body.

### Paid services for contrast
- **einpresswire.com** (2026-12-14, observed, `/pricing`): Basic $149 for one release; Pro+ $499 for 5 releases plus 2 free (a "December special"); Corporate $999 for 15 plus 5 free. "Press releases may be issued within 1 year from the date of purchase." No free plan on the page.
- **24-7pressrelease.com** (2026-12-14, observed, `/pricing`): Simple Post $29 (on the site only), Integrated Media Pro $139, Integrated Media Pro+ $199, Mass Media Visibility $479 (includes PR Newswire distribution). Visibility Boost $49 and PR Network Plus $89 were listed on 2026-11-22.
- **prunderground.com** (2026-12-14, observed): $74.99 per release.
- **newswire.com** (2026-12-14, observed, `/our_prices`): Starter $399, Basic $659 per release.
- **PR Newswire** (2026-11-22, observed): no public price list. Reseller prices: $389 add-on at PRLog, $479 plan at 24-7 Press Release. Third-party roundups put direct prices at $700+ per release (unverified, often written by competitors).
- **Business Wire, GlobeNewswire, PRWeb** (2026-11-22, observed): 403 to curl. A third-party table on pressbox.com (checked by them 2026-11-06) lists PRWeb at $120 / $245 / $360.

## Dead ends
- newswiretoday.com: "No free Basic submission, effective January 2017" except 501(c)(3) charities (2026-12-14, observed).
- free-press-release.com: HTTPS fails; plain HTTP returns 410 Gone (2026-12-14, observed).
- onlineprnews.com: does not resolve (2026-12-14, observed). onlineprmedia.com returned a 114-byte empty page (2026-11-22).
- prurgent.com: "Express Press Release Distribution Service Just $5"; no free path (2026-12-14, observed).
- briefingwire.com: plans "Starting at only $2.99/mo" (2026-12-14, observed).
- prfire.co.uk: distribution from £95 + VAT, written release from £200, guaranteed media publishing from £45 + VAT; no free tier (2026-12-14, first-party).
- pr-inside.com: sign-up asks for full name, company, street address and phone; free status not stated (2026-11-22).
- Wayback Machine as a way into openPR's rules: the captures are of the 403 page (2026-11-22).
- "Best free press release sites" roundups: many are written by vendors that rank themselves, and several list sites that are dead or paid (2026-11-22).

## Observed prices
| Date | Where | What | Price | Basis |
|---|---|---|---|---|
| 2026-12-14 | prlog.org | Basic / Premium / Premium2 release | $29 / $49 / $99 | per release |
| 2026-11-22 | prlog.org | PR Newswire online distribution add-on | $389 | per release |
| 2026-12-15 | pressbox.com | Distribution to selected eligible journalists (3–1,000 per order) | $0.23 per contact (50 = $11.50, 500 = $115) | per order, USD |
| 2026-12-15 | pressbox.com | Pro / Agency monthly plan | $49 / $129 per month | subscription, optional |
| 2026-12-14 | pressbox.com | Automatic Distribution (≤200 recipients) / Customised Media Campaign (≤500) | $29 / $129 | per release, one-off, USD (stale 2026-12-15: replaced by per-contact pricing) |
| 2026-12-14 | service.open-pr.com | 1 / 10 / 30 / 50 / 100 / 500 credits (1 credit = 1 release) | €49 / €169 / €199 / €279 / €449 / €999 | one-time, plus VAT |
| 2026-12-14 | 1888pressrelease.com | Gold / Platinum / Diamond / Ultimate / Ultimate Plus | $15 / $25 / $50 / $150 / $249 | per release |
| 2026-12-14 | pr.com | Paid packages | $60 / $100 / $300 | per release |
| 2026-12-14 | pr.com | Charge shown beside the free package | $29.95 | "per link" |
| 2026-12-14 | pressreleasepoint.com | 1 / 3 / 5 / 10 / 100 submission credits | $8 / $22.50 / $36 / $65 / $580 | one-time |
| 2026-12-14 | pressreleasepoint.com | Submission to 15+ other free PR sites | $9.95 | one-time |
| 2026-12-14 | einpresswire.com | 1 release / 5 (+2 promo) / 15 (+5 promo) | $149 / $499 / $999 | one-time, use within 1 year |
| 2026-12-14 | 24-7pressrelease.com | Simple Post / Integrated Media Pro / Pro+ / Mass Media Visibility | $29 / $139 / $199 / $479 | per release |
| 2026-12-14 | prunderground.com | Distribution | $74.99 | per release |
| 2026-12-14 | newswire.com | Starter / Basic | $399 / $659 | per release |
| 2026-12-14 | prurgent.com | Express distribution | $5 | per release |
| 2026-12-14 | briefingwire.com | Subscription plans | from $2.99 | per month |
| 2026-12-14 | prfire.co.uk | Distribution / written release | from £95 / from £200 | plus VAT |
| 2026-11-06 | pressbox.com guide (third-party table) | PRWeb Basic / Standard / Advanced | $120 / $245 / $360 | per release, not seen first-hand |

## Prep checklist
- A 250–500-word release fits every site: PRLog's free tier included 500 words, PRFree and IssueWire require at least 250.
- A summary of 160 characters or fewer (PRFree, IssueWire).
- Few links, and expect them to be nofollow: 2 plain URLs on PRLog free, 4 anchor links on IssueWire free, none with anchor text on PressReleasePoint free, nofollow on Pressbox free (sampled 2026-11-22).
- A media contact with an email and a phone number (PRFree and IssueWire require both).
- News-style, third-person copy: every site with guidelines rejects advert-style text; PRLog's terms bar machine-generated content.
- A category, location and company or source URL (Pressbox form fields).
- An expectation that a free release sits on the host site only, unless you pay for distribution.

## Needs a human
- Account creation and email verification on PRLog, PRFree, IssueWire, 1888PressRelease, PressReleasePoint, PR.com and possibly openPR. Pressbox needs only an emailed verification link and an explicit approval to publish.
- Reading openPR's submit rules in a real browser (bot wall).
- PressReleasePoint's maths CAPTCHA on some pages; PRLog's JavaScript account page and possible phone verification.
- Approving publication and any payment.

## Changelog
- 2026-11-22: created from a day-to-day exploring run (research only, nothing submitted).
- 2026-12-14: built for publication from the day-to-day draft; re-checked read-only with plain fetches (about 25). All five Verify-first claims re-checked: PRLog, openPR credits and Newswire Today held; Pressbox now prices distribution in USD ($29 for up to 200 recipients, $129 for up to 500; was £29 / £129); PRFree rewrote its how-it-works page (five-link and 1–3-day review lines gone; Verify-first check 4 now uses its FAQ). Also changed: EIN Presswire bonus releases, PR Fire prices, Free-Press-Release.com now 410, openPR home page now behind the bot check. Not re-checked: sampled nofollow on PRLog, 1888PressRelease, IssueWire and Pressbox releases, IssueWire's free-column features, PRLog's free-tier feature list, the major wires.
- 2026-12-15 — verifier review after merge (tracert#57): Verify-first check 2 failed. Pressbox rewrote /pricing: publishing stays free (submit page still says "No account or card needed."), the $29 / $129 one-off distribution tiers are replaced by $0.23 per selected eligible journalist contact (3–1,000 per order), optional Pro $49 and Agency $129 monthly plans were added, and the page no longer states nofollow/dofollow or "Free publication does not email journalists". TL;DR, check 2, the Pressbox section and Observed prices updated; old facts kept, marked stale. Spot-checks held: PRLog Free / $29 / $49 / $99 columns.
