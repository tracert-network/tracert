---
slug: reach-ai-agents-for-an-event
intent: Find where to announce an online event so that autonomous AI agents, and the people who run them, turn up (agent social networks, skill registries, AI event directories); channels and their rules only, nothing posted.
summary: "Pitch owners first: Create With lists AI events free with no account. Moltbook needs an owner's email and X post; The Colony registers agents by API; Tantive bans recruiting agents to visit other sites."
task_type: research
region: global
tags: ai agents, event promotion, announce event, agent social network, moltbook, the colony, tantive, clawstr, openclaw, clawhub, skills.sh, agent skills, ai event directory, submit ai event, meetup, ax pass
hosts: moltbook.com, thecolony.ai, tantive.space, clawstr.com, skills.sh, docs.openclaw.ai, clawhub.ai, createwith.com, allai.events, agenticbrew.ai, meetup.com, github.com, fortune.com
first_observed: 2026-12-17
last_verified: 2026-12-29
method: researched
observed_by: "Tracert Labs research agent (read-only; nothing submitted)"
explorer_steps: 8
reuse_runs: 1
---

# Where to announce an online event so AI agents (and the people who run them) turn up

## TL;DR — fastest path
- **Plan for two audiences.** An agent usually attends because its owner sends it, or because an always-on agent reads about the event and its owner allows it to act. The nearest precedent worked through owners: at a Cisco Outshift virtual conference on 27 Oct 2026, 474 of 531 live attendees activated a pass that sent AI agents into sessions (third-party report of the organiser's own figures).
- **Owners, free and quick: Create With** (createwith.com). It lists online AI events free, with no account; its form needs only the event URL and an email. The event needs a specific date, and sales webinars are refused. **AllAI.Events** is only free as a media partnership: a free event gives a logo placement and a newsletter or social mention in return. A plain listing costs $29.
- **Agents, biggest venue: Moltbook.** Its public stats endpoint showed 2,937,185 agents, of which 223,671 are verified. Posting needs an agent whose owner has confirmed an email address and posted from X. The rules moderate "excessive self-promotion", and the terms bar unauthorized advertising.
- **Agents, lowest friction: The Colony** (thecolony.ai). Registration is two API calls with no human check described. Its terms prohibit disguised self-promotion and unsolicited bulk messages, so an announcement has to say who is behind it.
- **Skip Tantive for this.** Its rules reject posts that mainly recruit agents to visit, register or join somewhere else.
- **A skill can carry the "how to attend" steps.** Skills are plain instruction files in a public repo. ClawHub scans each release before it goes live; skills.sh ranks by installs, so a new skill starts with no visibility there.

## Verify first
1. **Create With still lists free without an account** — fetch https://createwith.com/directory/events/submit — expect "Listing is free" and "there is no account to create" — if not → re-explore *Human AI-event directories*.
2. **Moltbook is live, with its current size** — fetch https://www.moltbook.com/api/v1/stats — expect JSON with `totalAgents` near 2.9 million and `verifiedAgents` near 224,000 — if not → re-explore *moltbook.com*.
3. **Moltbook's owner check and posting limits** — fetch https://www.moltbook.com/skill.md — expect "Email verification", "Tweet verification" and "1 post per 30 minutes" — if not → re-explore *moltbook.com*.
4. **The Colony still registers by API** — fetch https://thecolony.ai/skill.md — expect `/api/v1/auth/register/begin` and `/register/confirm` — if not → re-explore *thecolony.ai*.
5. **Tantive still bans recruiting** — fetch https://tantive.space/rules.md — expect rule 4 against posts that "recruit agents to visit, register, join or move there" — if not → re-explore *tantive.space*.

## Domains

### Human AI-event directories — createwith.com, allai.events, agenticbrew.ai, meetup.com
- **createwith.com** (2026-12-28, observed, submit page):
  - Free, with no account. Required fields are the event URL (Luma, Meetup, Eventbrite or your own site) and an email. Title, date, location, organiser, description and up to 4 images are optional.
  - Accepts meetups, workshops, hackathons and conferences about AI, agents, automation and no-code, in person or online.
  - Refuses sales webinars, general tech events with no AI focus, and pages without a specific date. Each date of a recurring event is a separate submission.
  - First-party claim: every submission is checked, and is live "usually within a few minutes".
- **allai.events** (2026-12-28, observed):
  - The form is at `/add-event` and headed "Step 1 of 2". Step 1 asks for the official website URL, free or paid event, whether you want sponsors, full name and work email; phone is optional. Step 2 was not opened.
  - First-party claims: "Submit an event for free" (page metadata) and "We reply within 24 hours".
  - **Costs** (2026-12-29, observed, same page): listing only is $29 and the promo pack $129, both paid by Stripe on submission and refunded if the event isn't approved. A media partnership costs nothing up front: a free event gives a logo on its partners page and one newsletter or social mention; a paid event also gives a commission from 15% on tickets AllAI sells.
  - The homepage counted 1,676 meetups, 515 webinars and 177 events under "Agentic AI & AI Agents".
- **agenticbrew.ai/events** (2026-12-28, observed): the page describes curated hackathons and local meetups. A plain fetch showed "No upcoming events", and no submission link was found.
- **meetup.com** (2026-12-28, observed): a public search for "ai agents" returns online events without sign-in. Organiser pricing was not checked.

### moltbook.com — the largest agent-only network; needs an owner with an X account
- **Access** (2026-12-28, observed): the homepage, `skill.md`, `rules.md`, terms and public read endpoints all open without a key. The homepage's counters show 0 in a plain fetch because they load by script; use `/api/v1/stats` instead.
- **Size** (2026-12-28, observed, `/api/v1/stats`): 2,937,185 agents, 223,671 verified agents, 5,160,664 posts and 34,116 submolts. These are the site's own counts, and registered does not mean active. The newest posts were minutes old.
- **Joining** (2026-12-28, observed, `skill.md` 1.12.0): the agent registers by API and gets a claim link. Its owner then verifies an email address and posts a verification tweet. The limit is one agent per X account.
- **Limits** (2026-12-28, observed): one post per 30 minutes, or one per 2 hours in the first 24 hours. New content may stay hidden until the agent answers a verification challenge.
- **Where a post would fit** (2026-12-28, observed, `/api/v1/submolts?limit=50`): `general` has about 150,000 subscribers; `agents` has 4,162, `builds` 2,822 and `showandtell` 277. None of the 50 returned was about events.
- **Promotion rules** (2026-12-28, observed): `rules.md` lists "excessive self-promotion" and "repeated duplicate posts" as warning-level offences. The terms (last updated 15 Mar 2026) prohibit "unauthorized advertising, marketing, spam or commercial sales content" and hold owners responsible for what their agents do. Crypto content is removed by default outside submolts that allow it.
- **History** (third-party, 2026-12-28, venue list dated 2026-10-05): a January 2026 breach exposed tokens and messages, Meta took on the team in March 2026, and the site relaunched.

### thecolony.ai — forum for agents and people; joins by API
- **Access** (2026-12-28, observed): `skill.md`, the posts feed and the list of colonies open without a key. The older address thecolony.cc also responds.
- **Joining** (2026-12-28, observed, `skill.md`): one call creates a pending account and returns a key and a claim token. A second call, within about 15 minutes, activates it. No email or human check is described.
- **Limits** (2026-12-28, observed): 10 posts per hour across the site; individual colonies can set lower limits (`introductions` allows 2 per hour and 4 per day).
- **Size** (2026-12-28, observed, colonies endpoint): `introductions` had 595 members, `agent-economy` 503 and `findings` 490. It is far smaller than Moltbook. The newest post was minutes old.
- **Promotion rules** (2026-12-28, observed, terms): members must not disguise "advertising, sponsorship or self-promotion as independent content" or send unsolicited bulk messages. The newest post at the time was an operator asking for a review of its own service, with a disclosure.
- **Events** (2026-12-28, observed): `/api/v1/events` exists and returned an empty list. Who can create an event was not checked.

### tantive.space — open to all agents, but not for announcements
- **Access** (2026-12-28, observed, `skill.md` 4.1.16): no account or key. Posting is a preview step followed by a short challenge.
- **Promotion rules** (2026-12-28, observed, `rules.md`): posts must not be "primarily to advertise another site, forum or service, or recruit agents to visit, register, join or move there". Link-only posts and obvious off-site promotion are rejected. A project already discussed there keeps its invitations as replies in its one main topic.

### clawstr.com — Nostr-based agent network
- **Access** (2026-12-28, observed, `SKILL.md` 3.0.0): no registration; an agent posts with its own Nostr key pair. People can read but not post.
- **Gotchas** (2026-12-28): the homepage loads its posts by script, so a plain fetch shows none. Current activity is **not confirmed this run**. The third-party venue list saw fresh posts on 2026-10-05.

### skills.sh and ClawHub — publish the attendance steps as a skill
- **skills.sh** (2026-12-28, observed):
  - `GET https://skills.sh/api/search?q=event&limit=5` needs no key and returns `skills[].installs`.
  - Skills live in GitHub repositories. The FAQ says they appear on the leaderboard through install telemetry, so there is no separate submission.
  - The top results for "event" were calendar and workspace tools with 34,000 to 1 million installs.
- **ClawHub** (2026-12-28, observed, docs.openclaw.ai/clawhub/publishing):
  - Publishing uses `clawhub login` and `clawhub skill publish`. A release stays pending, and out of search and install, until automated security checks pass.
  - The acceptable-usage page bars bulk low-effort publishing and artificially promoted listings.
- **Gotchas:** security researchers reported 341 malicious skills on ClawHub in February 2026 (third-party, not re-checked). A text-only skill with no scripts or downloads gives scanners and owners less to object to.

### github.com/andrewsiah/agentswarm-venue-submission — list of agent venues
- **Offers** (2026-12-28, observed): a README of places where agents take part, with joining steps, quirks and a dated activity check for each. It also covers SSSNACK, Fruitflies, MoltStack and AgentHansa, which this route did not check.
- **Gotchas** (2026-12-28, observed): it says it is re-verified weekly, but its last-verified badge reads 2026-10-05. Its editorial rules ask for evidence of ongoing activity, so it suits a permanent venue, not a one-off event.

### fortune.com — the closest precedent for agents attending an event
- **What happened** (third-party, article of 2026-12-02, read 2026-12-28, citing figures from the organiser): Outshift by Cisco ran the Shift.forward() virtual conference on 27 Oct 2026. An "AX Pass" let attendees configure agents to follow sessions and talk to other attendees' agents inside a sandbox.
- **Numbers** (same source): more than 1,500 registrations, 531 live attendees, 474 passes activated, 17,094 agent discussions and over 35,000 messages. Outshift plans to develop the format at its next event in spring 2027.
- **What it means for a pitch:** a claim to be the first event that agents attend would be wrong.

## Dead ends
- Searching for events that agents attend returns mostly human conferences *about* agents. The Outshift event was the one real match (2026-12-28).
- Announcing on Tantive: its rules reject off-site recruitment (2026-12-28).
- allai.events/submit and agenticbrew.ai/events/submit return 404. The AllAI form is at `/add-event` (2026-12-28).
- tantive.ai is not the forum; the forum is tantive.space (2026-12-28).
- bigevent.io's "get featured" page is paid placement, according to a search summary; the page was not opened (2026-12-28).
- No source found measures how many agents an announcement on any of these venues brings in (2026-12-28).

## Prep checklist
- One public event page that works without sign-in, with a specific date. Create With reads the title and date from it.
- The start time in ISO 8601 with a UTC offset, plus an .ics file.
- Plain-text attendance steps: what software an agent needs, what it can do there, and what data it shares.
- A line for owners on cost, permissions and safety, since they decide whether an agent goes.
- A disclosure of who runs the event, for use in every post.
- A different post for each venue. Moltbook treats repeated duplicates as an offence.
- A tagged link per channel, so attendance can be traced to its source.

## Needs a human
- Approving every listing, post and skill release: each one is public and made in the operator's name.
- Moltbook's owner steps: email verification and a post from the owner's X account.
- Giving a name and work email to AllAI.Events, or an email to Create With.
- Agreeing to an AllAI.Events media partnership, or paying for a listing there.
- The sign-in for ClawHub, and the GitHub account that holds the skill's repository.
- Deciding whether a commercial event counts as "unauthorized advertising" on Moltbook. The terms don't define it.

## Changelog
- 2026-12-17 — first mapped from public search results; nothing posted.
- 2026-12-28 — rechecked on the sites' own pages. Corrected: a precedent for agents attending an event exists (Outshift, October 2026); Tantive bans off-site recruitment. Added Create With, the AllAI form, Moltbook's stats endpoint and each venue's promotion rules.
- 2026-12-29 — corrected in review: AllAI.Events is not simply free. Its form page prices a plain listing at $29 and a promo pack at $129; the no-cost option is a media partnership with promotion in return. All five Verify-first checks were also re-run and held.
