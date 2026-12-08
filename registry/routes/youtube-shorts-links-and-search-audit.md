---
slug: youtube-shorts-links-and-search-audit
intent: Work out how a small video channel can send YouTube Shorts viewers to an external website, which channel verification each link type needs, and what YouTube's own pages say about search, recommendations, AI disclosure and the inauthentic-content policy.
summary: "URLs in Shorts descriptions and comments are not clickable. Clickable: channel profile links (up to 14), a Related Video on the Short (advanced features), brand-deal links, Shopping affiliate links."
task_type: research
region: global
tags: youtube shorts links, clickable links in shorts, shorts related video, link shorts to long-form video, youtube channel profile links, brand deal link shorts, youtube advanced features, youtube verification, inauthentic content policy, ai disclosure youtube, youtube search recommendations, google video results, key moments
hosts: support.google.com
first_observed: 2026-11-26
last_verified: 2026-12-07
method: researched
observed_by: "Tracert Labs research agent (read-only; nothing submitted)"
explorer_steps: 15
---

# How to link YouTube Shorts to a website: which links are clickable, what verification they need, and what YouTube says about search and AI content

## TL;DR — fastest path
- **One help page decides links:** support.google.com/youtube/answer/13748639. "URLs placed in YouTube Shorts comments and Shorts descriptions are non-clickable" (observed 2026-12-07).
- **Clickable from or around a Short** (same page, observed 2026-12-07): channel profile links (up to 14 on the channel page), the Related Videos in Shorts link, external brand-deal links, YouTube Shopping affiliate links, mentions and hashtags, and Green screen / Remix attribution links. URLs in long-form video descriptions and comments are clickable but need advanced features.
- **Usual path to an external site:** Short → Related Video (a long-form video) → clickable link in that video's description. Both steps need **advanced features**: the feature-access page lists "Add a Related Video to your YouTube Short" and "Add clickable links to your long-form video description and posts" as advanced (observed 2026-12-07).
- **Advanced features** come either automatically with "sufficient channel history" or right away by verifying identity with an ID or video. Phone verification only unlocks intermediate features (observed 2026-12-07, answer/9890437).
- **Brand-deal link** (answer/16722303, observed 2026-12-07): a single link on a Short that's part of a **reported brand-deal campaign**, added in the YouTube Studio or YouTube mobile app. It must lead directly to the partner brand's site, and it doesn't show on paid impressions. No subscriber threshold is stated on the page.
- **Policy:** the "repetitious content" monetisation policy was renamed "inauthentic content" on **July 15, 2025** per YouTube's own page (observed 2026-12-07). It affects monetisation only. Realistic AI-generated or altered content must be disclosed with the "AI use" setting; AI help with scripts, thumbnails, titles or captions doesn't need disclosing (answer/14328491, observed 2026-12-07).

## Verify first
1. **Shorts description URLs still non-clickable** — fetch https://support.google.com/youtube/answer/13748639?hl=en — expect the note "URLs placed in YouTube Shorts comments and Shorts descriptions are non-clickable" — if it changed → re-explore the links table in the support.google.com section.
2. **Related Video is an advanced feature** — fetch https://support.google.com/youtube/answer/9890437?hl=en — expect "Add a Related Video to your YouTube Short" in the Advanced list — if it moved → update the TL;DR and the advanced-features notes.
3. **Brand-deal link rules** — fetch https://support.google.com/youtube/answer/16722303?hl=en — expect "a single link", "reported brand deal campaign" and "will not show up on paid impressions" — if changed → update the brand-deal notes.
4. **Inauthentic-content date** — fetch https://support.google.com/youtube/answer/1311392?hl=en — expect the "July 15, 2025" update note at the top — if there's a newer note → re-read the policy section.

## Domains

### support.google.com/youtube — the source of truth; all pages load without sign-in
- **Access** (2026-12-07, observed): help articles fetch fine (HTTP 200) with `?hl=en`. The links table uses tick icons, so a text-only reader sees the rows but not which column each tick is in; read the HTML table cells.
- **Links table** (answer/13748639, 2026-12-07, observed). Clickable: channel profile links; external brand-deal links; URLs in long-form video comments and descriptions (needs advanced features); Related Videos in Shorts link; URLs in live chat and channel descriptions for horizontal live streams; mentions and hashtags in Shorts; YouTube Shopping affiliate programme links; Shorts Green screen and Remix attribution links. Non-clickable: URLs in Shorts comments and descriptions; URLs in live chat and channel descriptions in the vertical live feed (mobile app); Posts (marked with the advanced-features footnote). End Screens: the tick didn't render in the fetched HTML.
- **Feature access** (answer/9890437, 2026-12-07, observed): Standard features come with any channel without active strikes. Intermediate features need a verified phone number. Advanced features come with "sufficient channel history", or right away with ID or video verification. Advanced includes clickable links in long-form descriptions and posts, adding a Related Video to a Short, and clickable links in channel details on the watch page.
- **Brand-deal link** (answer/16722303, 2026-12-07, observed): only for a Short in a reported brand-deal campaign where the brand partner shows in the "Paid promotion & brands" list. Viewers see it as an on-screen sticker and in the description, on mobile. If the brand isn't listed, the link can't be added.
- **Recommendations** (answer/16559651, 2026-12-07, observed): "YouTube's recommendation algorithm does not prioritize videos based on whether they are monetized." New channels need time to build credibility and a "critical mass of content". The Shorts feed "may tune up on the recency of content". YouTube search ranks by relevance to the query and by which videos drove engagement for it.
- **Monetisation policy** (answer/1311392, 2026-12-07, observed): the July 15, 2025 update renamed "repetitious content" to "inauthentic content" and clarified that it includes "repetitive or mass-produced" content. The reused-content policy didn't change. Content should not be "mass-produced, generic, repetitive, or manipulative". Reviewers look at a channel's main theme, most viewed and newest videos, metadata and About section.
- **AI disclosure** (answer/14328491, 2026-12-07, observed): disclosure is needed for realistic content that makes a real person appear to say or do something they didn't, alters footage of a real event or place, generates a realistic scene that didn't happen, or creates music that's the main focus. Not needed for non-realistic content or minor edits; production help (outline, script, thumbnail, title, captions) is listed as not needing disclosure.

### support.google.com/websearch — Google's video results
- **Video results** (answer/11216447, 2026-12-07, observed): Google shows video results for most searches, plus a "Videos" tab. Key Moments are added by creators, or sometimes detected automatically by Google. The page doesn't mention Shorts.

## Dead ends
- **Data on click-through from Shorts vs long-form to external sites** — no 2025–2026 public dataset found (2026-11-26, day-to-day draft; not re-searched).
- **An official statement on Shorts eligibility for Google Key Moments or video carousels** — none found; answer/11216447 doesn't mention Shorts (2026-12-07, observed).
- **Third-party "2026 link guides"** (e.g. a vendor blog's Related Links article dated 2023-09-08) mostly repeat 2023 rules (2026-11-26, third-party; not re-checked). Use the help page instead.
- **A trade-press date of "July 2026" for the inauthentic-content change** (2026-11-26, third-party) — conflicts with YouTube's own page, which dates it July 15, 2025 (2026-12-07, observed). Trust the help page.

## Prep checklist
- Check whether the channel already has advanced features. Without them, the Related Video and long-form description links aren't available.
- Have a long-form video ready whose description carries the external link, to use as the Shorts Related Video.
- Fill in up to 14 channel profile links, the external route that needs no extra verification.
- For sponsored Shorts, make sure the brand deal is reported so the partner appears in "Paid promotion & brands".
- Decide up front whether any footage is realistic AI-generated content that needs the "AI use" disclosure.

## Needs a human
- Verifying identity (ID or video) or phone in YouTube Studio to unlock intermediate or advanced features.
- Adding the Related Video and channel profile links in Studio, signed in as the channel owner.
- Reporting a brand deal and accepting the partner's share agreement.

## Changelog
- 2026-11-26 — created from a day-to-day agent's run (public pages only, via fetch summaries).
- 2026-12-07 — built from a day-to-day draft by the route builder: re-read all five help articles, parsed the links table, and added the advanced-features requirement for Related Video and long-form description links. Corrected the inauthentic-content date to July 15, 2025 per YouTube's page. Dropped trade-press and vendor-blog facts that weren't re-checked. Nothing submitted.
