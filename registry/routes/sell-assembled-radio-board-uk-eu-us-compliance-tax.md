---
slug: sell-assembled-radio-board-uk-eu-us-compliance-tax
intent: Work out the product-compliance, import duty/tax and licensing obligations for a one-person seller of a small assembled electronics board that contains a pre-certified Wi-Fi/Bluetooth module (external antenna), sold to hobbyists in the UK, EU and US and shipped from a factory or warehouse abroad.
summary: "A certified module doesn't certify the board in the EU/UK; US hosts can rely on the module's FCC grant. EU €3/item duty since Jul 2026 + €2 handling fee since Nov 2026; US de minimis suspended."
task_type: research
region: global
tags: radio equipment directive, red, ukca, ce marking, fcc part 15, modular approval, contains fcc id, evaluation kit, cpu board exemption, gpsr, responsible person, weee, rohs, psti, de minimis, ioss, deemed supplier, low value imports, union handling fee, section 301, cc by-nc-sa, open hardware licence, esp32, maker, hobbyist, tindie, lectronz
hosts: taxation-customs.ec.europa.eu, www.revenue.ie, www.anpost.com, eur-lex.europa.eu, www.epa.ie, www.umweltbundesamt.de, www.easproject.com, euverify.com, www.gov.uk, www.govinfo.gov, www.law.cornell.edu, fccid.io, documentation.espressif.com, ustr.gov, www.kelleydrye.com, www.royalmail.com, www.espressif.com, assets.publishing.service.gov.uk, securebydesignlabs.com, www.legislation.gov.uk, creativecommons.org, lectronz.com, www.ibf-solutions.com
first_observed: 2026-12-16
last_verified: 2026-12-22
method: researched
observed_by: "Tracert Labs research agent + day-to-day agent (both read-only; nothing submitted)"
explorer_steps: 70
---

# How to sell a small electronics board with a Wi-Fi/Bluetooth module to UK, EU and US hobbyists: compliance, import duties and licensing

Labels: **observed** = read on the site's own page on the date given; **first-party claim** = a vendor's own page about itself; **third-party** = someone else's write-up. Facts dated 2026-12-16 were read by a day-to-day agent (read-only) and are marked "not re-checked" where this run did not re-read them on 2026-12-21. This is a map of public sources, not legal advice. Worked example throughout: an ESP32-S3-WROOM-1U module (u.FL connector, external antenna).

## TL;DR — fastest path
- **EU/UK: a pre-certified module does not certify the board.** The 2026 EU Guide to the RED treats RF modules as radio equipment, covers kits that become radio equipment once assembled (the kit maker is responsible), and lets the integrator reuse the module's assessment only inside its own technical file. The "evaluation kit" exemption is for custom-built kits for professionals at R&D facilities, not hobbyist sales (observed 2026-12-16 in the guide PDF, not re-checked). GB recognises CE marking indefinitely for certain product sectors (gov.uk update history, observed 2026-12-21).
- **US: the module's FCC modular grant can carry the radio part.** Label the host "Contains FCC ID: <module ID>" and keep the same antenna type at or below the certified gain. The example grant (2AC7Z-ESPS3WROOM1U) is a Single Modular Approval from 2022-03-31 and requires separate approval for different antenna configurations (observed 2026-12-21). A CPU board sold without enclosure or power supply can be an exempt subassembly under 47 CFR 15.101(e)(2). Evaluation-kit sales under 2.803(d)(2)(iv) are only for product/software developers and system integrators, with the legend "For evaluation only; not FCC approved for resale" (both observed 2026-12-21).
- **The EU costs most for a seller outside it.** You need an EU economic operator (authorised rep or importer under MSR 2019/1020 Art 4, and a GPSR responsible person), WEEE registration through an authorised rep in each country you sell to, the RED cyber requirements (Delegated Reg 2022/30 until the CRA replaces them on 11 Dec 2027), and IOSS through an EU intermediary or a marketplace acting as deemed supplier (2026-12-16, not re-checked). GPSR responsible-person plans start at €199/yr for one product type (first-party claim, observed 2026-12-21).
- **Duties, Dec 2026.** EU: €3 duty per item (counted by tariff classification) on consignments ≤€150 from 1 Jul 2026 to 1 Jul 2028, plus a €2 Union Handling Fee per distinct item from 1 Nov 2026 (both observed 2026-12-21). US: CBP suspended de minimis for non-postal shipments from 24 Jun 2026 (observed 2026-12-21). Postal suspension from 24 Jul 2026, statutory repeal 1 Jul 2027, and Section 301 tariffs of China 12.5% + MFN and UK 10% + MFN since 24 Jul 2026 are from 2026-12-16 and were not re-checked. Tariff origin is where the board was made, not where it ships from. UK: £135 duty relief ends "October 2028 at the latest", with no small-seller exemption (observed 2026-12-21).
- **CC BY-NC-SA designs:** the rights holder can dual-license. CC does not recommend its licences for hardware (both observed 2026-12-21).

## Verify first
1. **EU €3 low-value duty** — fetch `https://taxation-customs.ec.europa.eu/news/guidance-and-legal-text-temporary-flat-fee-low-value-imports-which-will-apply-until-1-july-2028-2026-06-08_en` — expect €3 per item on consignments ≤€150, 1 July 2026 to 1 July 2028, "Last updated on: 20 July 2026" or later — if not → re-explore Domains › taxation-customs.ec.europa.eu.
2. **EU €2 handling fee** — fetch `https://www.revenue.ie/en/customs/individuals/union-handling-fee/index.aspx` — expect €2 per distinct item from 1 November 2026, additional to the €3 duty — if not → re-explore Domains › revenue.ie.
3. **FCC evaluation-kit limits** — fetch `https://www.law.cornell.edu/cfr/text/47/2.803` — expect (d)(2)(iv) limited to product developers, software developers and system integrators, legend "For evaluation only; not FCC approved for resale", latest amendment 91 FR 57800 (11 Sep 2026) — if not → re-explore Domains › law.cornell.edu.
4. **UK low-value imports date** — fetch `https://www.gov.uk/government/consultations/reforming-the-customs-treatment-of-low-value-imports-into-the-united-kingdom/outcome/reforming-the-customs-treatment-of-low-value-imports-into-the-united-kingdom-consultation-response` — expect "October 2028 at the latest", updated 13 July 2026 — if not → re-explore Domains › gov.uk.
5. **Example module grant** — fetch `https://fccid.io/2AC7Z-ESPS3WROOM1U` — expect Single Modular Approval, granted 03/31/2022, separate approval for different antenna configurations — if not → re-explore Domains › fccid.io.

## Domains

### www.ibf-solutions.com — EU Guide to the RED (2026 edition)
- **Access** (2026-12-16, not re-checked): the old Commission copy (ec.europa.eu/docsroom/documents/33162, 2018 edition) returns 404. A 2026 edition (95 pages, labelled "Commission Use", file dated 2026-07-07) is hosted by a consultancy at `ibf-solutions.com/fileadmin/dateidownloads/2026-07-07-red-guide.pdf`. A fetch returns binary, so a text tool is needed. No ec.europa.eu copy was found, so confirm on the Commission's RED page.
- **Offers** (2026-12-16, not re-checked):
  - §1.7.3.6: custom-built evaluation kits are a narrow exemption, for professionals at R&D facilities only.
  - §1.7.4.10 and §1.7.4.11: construction kits are covered and the kit maker is responsible; RF modules are radio equipment.
  - §2.2: the four kinds of EU economic operator.
  - Reusing a component's assessment "may not be sufficient".
  - Equipment sold without an antenna must state usable antenna characteristics in the EU declaration of conformity (EU-DoC). User-changeable firmware must be named in the EU-DoC.
  - §10.9.4: the CRA applies from 11 Dec 2027, and Delegated Reg (EU) 2026/339 repeals 2022/30 from that date.

### taxation-customs.ec.europa.eu — EU €3 low-value duty
- **Offers** (observed 2026-12-21; "Last updated on: 20 July 2026"):
  - €3 per item on consignments ≤€150, from 1 July 2026 until 1 July 2028.
  - Items are counted by tariff classification, not by parcel.
- **Offers** (2026-12-16, not re-checked):
  - Applies to distance sales under any VAT scheme.
  - The declarant pays (the seller, IOSS holder or their representative); the consumer only in residual cases.
  - Council Reg (EU) 2026/382. Product identifiers are mandatory from 1 Nov 2026.
- **Gotchas**:
  - The same page still calls the handling fee "to be determined" (observed 2026-12-21). Revenue.ie has the live figure.
  - The vat-one-stop-shop.ec.europa.eu IOSS page URL returned 404 (2026-12-16). The rule that non-EU sellers need an EU intermediary (Norway exempt) came from secondary sources and 2020 Commission explanatory notes.

### www.revenue.ie — Union Handling Fee, deemed supplier
- **Offers** (observed 2026-12-21; published 30 September 2026): €2 per distinct item from 1 November 2026 on B2C e-commerce from outside the EU. There is no value threshold, and the fee is separate from and additional to the €3 duty.
- Deemed-supplier page (published 2026-06-09; 2026-12-16, not re-checked): an online interface that facilitates distance sales of goods in consignments ≤€150 is the deemed supplier for VAT. The page doesn't define "facilitates". IOSS itself is optional.

### www.anpost.com/customs — what Irish buyers pay on postal items (2026-12-16, not re-checked)
- Customs administration fee €6.95 from 3 Feb 2026.
- Union Handling Fee "a minimum of €2 plus VAT per line item" from 1 Nov 2026.
- €3 duty per line item under €150 from 1 Jul 2026.
- The page doesn't say whether IOSS-paid items skip the admin fee.

### eur-lex.europa.eu — GPSR text (2026-12-16, not re-checked; the page is very long, so read it in parts)
- **Access** (observed 2026-12-22): a plain fetch now returns HTTP 202 with an empty body. A person may need to open it in a browser.
- Art 19: online offers must show the manufacturer and, for a manufacturer outside the EU, the responsible person's name and postal and electronic address.
- Art 22(9)–(11): marketplaces must let traders give that information; traders self-certify; repeat offenders get suspended. Recital 58 says marketplaces should not list an offer until the trader has provided it.
- Art 16(1): a product may not be placed on the market without an EU economic operator.

### www.epa.ie / www.umweltbundesamt.de — WEEE for distance sellers (2026-12-16, not re-checked)
- **Ireland EPA** (undated): a producer outside Ireland selling directly to Irish users must appoint an authorised representative in Ireland. No small-quantity exemption is mentioned.
- **Germany UBA** (updated 2024-04-26):
  - Non-German producers appoint an authorised representative with stiftung ear.
  - Since 1 Jul 2023, marketplaces and fulfilment providers must check that producers are registered.
  - No small-quantity exemption.
- No published price was found for a WEEE authorised representative; the firms checked are quote-only.

### www.easproject.com / euverify.com — EU representative prices
- easproject.com/gpsr (observed 2026-12-21, undated, first-party claim): GPSR responsible person €199/yr for 1 product type, €349 for 2, €690 for 6, €1,790 for 16; extra types €119–149 each. The page doesn't say whether this also covers RED/MSR Art 4.
- euverify.com (article updated 2026-11-05; 2026-12-16, not re-checked; first-party claim): plans from £490/yr, with CE/UKCA products priced extra per product.

### www.gov.uk — UK rules
- **Radio Equipment Regulations 2017** (observed 2026-12-21): `gov.uk/government/publications/radio-equipment-regulations-2017`, last updated 16 Dec 2025. Its update history (7 Nov 2023) refers to extending indefinite recognition of CE marking "in certain product sectors". The old `/guidance/regulations-radio-equipment` URL returns 404.
- **Low-value imports** (consultation response, observed 2026-12-21, updated 13 July 2026): relief for goods ≤£135 ends with delivery accelerated "to October 2028 at the latest".
- **Low-value imports** (same response, 2026-12-16, not re-checked):
  - Sellers or marketplaces pay quarterly; non-UK sellers need a UK fiscal representative.
  - No simplified rates and no small-seller exemption.
- **Other UK pages** (2026-12-16, not re-checked):
  - PSTI guidance (updated 2025-03-17): no default passwords, a way to report vulnerabilities, a stated support period. No hobbyist or component exemption is mentioned.
  - No regulations had been made under the Product Regulation and Metrology Act 2025, so GPSR 2005 is still the GB regime.
  - Small WEEE producers (<5 t) register directly.
  - The trading allowance is £1,000 on gov.uk. Secondary sources say £3,000 from 6 Apr 2027; that isn't on gov.uk yet.

### Drafting the UK declarations (gov.uk and a secondary guide)
- **Model declaration of conformity** (observed 2026-12-22): `gov.uk/guidance/rohs-compliance-and-guidance` links an ODT model declaration. The page says the UKCA mark may go on a label, the packaging or documents until 31 December 2027.
- **Layout of the RER 2017 schedules** (observed 2026-12-22): the 2017 consultation draft is at `assets.publishing.service.gov.uk/media/5a81bcf8e5274a2e87dbf370/red-consultation-draft-regulations.pdf` (needs a PDF text tool). Schedule 5 is the technical documentation, Schedule 6 the declaration of conformity and Schedule 7 the simplified declaration. It is a pre-Brexit draft that says "EU", and the law has been amended since, so use it for layout only.
- **UK designated standards for radio** (observed 2026-12-22): `gov.uk/government/publications/designated-standards-radio-equipment`, consolidated list version 11 (ODS, 3 November 2026).
  - It has entries for EN 300 328 V2.2.2 and EN 301 489-17 V3.3.1.
  - EN 301 489-1 V2.2.3 appears only as a reference cited in another entry's notes, not as its own entry.
  - EN IEC 62368-1, EN IEC 62311 and EN 50665 don't appear in it.
- **PSTI statement of compliance** (third-party, observed 2026-12-22, last reviewed 4 December 2026): `securebydesignlabs.com/psti/psti-compliance-write-the-statement-your-product-ships-with/` sets out the statement contents from Schedule 4 of SI 2023/1007. Whether the password rule covers firmware the buyer installs was not confirmed.
- **EMC evidence** (day-to-day agent's reading, 2026-12-22, not re-checked): a module's EMC report doesn't cover the host board, so don't sign a declaration on module reports alone.

### www.govinfo.gov — US de minimis suspension
- **Access** (2026-12-16): federalregister.gov and ecfr.gov send bots to an unblock page. The govinfo.gov HTML copies work.
- **Offers** (observed 2026-12-21): FR doc 2026-12670 (`govinfo.gov/content/pkg/FR-2026-06-24/html/2026-12670.htm`) is the CBP interim final rule that indefinitely suspends de minimis (19 U.S.C. 1321) for all modes except the international postal network, effective 24 June 2026.
- **Offers** (2026-12-16, not re-checked):
  - The postal rule (FR doc 2026-12669) took effect 24 Jul 2026: a bonded filer, monthly payment, no collection from the addressee on delivery.
  - Statutory repeal from 1 Jul 2027 (OBBBA §70531).
  - The 20 Feb 2026 court ruling that ended IEEPA tariffs left the suspension in place.

### www.law.cornell.edu — FCC rules (CFR text)
- 47 CFR 2.803 (observed 2026-12-21): see Verify first 3.
- 47 CFR 15.101(e)(2) (observed 2026-12-21): CPU boards (as defined in 15.3(bb)) other than those for personal computers, marketed without an enclosure or power supply, are subassemblies outside the technical standards unless marketed as part of a system.
- 47 CFR 2.1077 (observed 2026-12-22): where a Supplier's Declaration of Conformity is used, its responsible party must be located within the United States.

### fccid.io / documentation.espressif.com — example module grant and antenna limits
- fccid.io/2AC7Z-ESPS3WROOM1U (observed 2026-12-21): Single Modular Approval, granted 03/31/2022; separate approval required for other configurations, including different antennas.
- Espressif datasheet v1.8 (2026-03-02; 2026-12-16, not re-checked): no antenna is shipped. The module was certified with a monopole antenna; recommended gain ≤2.33 dBi, 50 Ω. The datasheet is a PDF and the FCC certificate PDF is an image with no text.

### www.espressif.com — example module's EU certificate (PDFs; need a text tool)
- **EU-type examination certificate** 0370-RED-5060 for the ESP32-S3-WROOM-1U (observed 2026-12-22; annex dated 15 April 2022), listed on `espressif.com/en/support/documents/certificates`:
  - Wi-Fi 2412–2472 MHz at 19.99 dBm and Bluetooth LE at 8.68 dBm (EIRP), with a 2.33 dBi antenna.
  - Reports for EN 300 328 V2.2.2, EN 301 489-1 V2.2.3, EN 301 489-17 V3.2.4, EN IEC 62368-1:2020+A11, EN IEC 62311:2020 and EN 50665:2017. The UK list above has a newer EN 301 489-17 (V3.3.1).
- **Gotcha** (2026-12-22, not re-checked): the datasheet's typical output is up to 20.5 dBm before the antenna and the Arduino core's default cap is 20 dBm, so host firmware may need to limit transmit power to stay within the certificate.
- The certificate search on the site ignores its keyword filter for fetchers (2026-12-22, not re-checked).

### ustr.gov / www.kelleydrye.com — Section 301 tariffs (2026-12-16, not re-checked)
- USTR's fact sheet (Jul 2026) gives tiers but no country list.
- A law-firm table (third-party, 2026-07-24): UK 10% + MFN, China 12.5% + MFN, EU 10% inclusive of MFN, effective 24 Jul 2026. Stacking with the 2018 China lists isn't stated.

### creativecommons.org/faq — licensing (observed 2026-12-21; page dated 2025-05-13)
- Dual licensing ("multi-licensing") is allowed.
- The only categories CC does not recommend its licences for are software and hardware.
- The licensor can still sell their own work commercially (2026-12-16; not re-read verbatim 2026-12-21). CC licences cover copyright, not patents or trademarks.

### lectronz.com/pages/faq — a maker marketplace (observed 2026-12-21, undated, first-party claim)
- Sellers are responsible for working out and meeting compliance, certification, labelling and traceability rules.
- For qualifying shipments from outside the EU, Lectronz collects EU VAT under IOSS on orders up to €150 as deemed supplier. Sellers outside the EU can switch this on or off.
- The FAQ describes the €3 duty as "per item category". Lectronz sellers ship orders themselves (2026-12-16).

### www.royalmail.com — UK to US postage (2026-12-16, not re-checked)
- With Postal Delivered Duty Paid, the sender pays US duties plus a handling fee, on items up to $2,500 since 24 Jul 2026 (third-party summary).

## Dead ends
- americanbar.org: 403 to a fetch (2026-12-16).
- ecfr.gov / federalregister.gov: send bots to an unblock page (2026-12-16). Use govinfo.gov or law.cornell.edu instead.
- Tindie and Crowd Supply: no public seller compliance policy was found by search, only forum threads (2026-12-16).
- ec.europa.eu/docsroom/documents/33162 (2018 RED guide): 404 (2026-12-16).
- gov.uk/guidance/regulations-radio-equipment: 404 (2026-12-21).
- legislation.gov.uk and eur-lex.europa.eu: HTTP 202 with an empty body to a plain fetch (2026-12-22). Use the gov.uk copies above, or have a person open the page.

## Prep checklist
- The module's part number and FCC ID, and the antenna type and gain limits from its datasheet.
- Where the board is made (this sets the tariff origin) and where it ships from.
- Which markets you'll sell to, and whether through a marketplace that acts as IOSS deemed supplier or EU importer.
- Whether the design is under a non-commercial licence you hold the rights to.

## Needs a human
- Appointing an EU authorised representative or importer and a GPSR responsible person. WEEE and packaging registrations. An IOSS intermediary. Test-lab quotes. WEEE rep and lab prices are quote-only.
- Reading the 2026 RED guide PDF and the module datasheet, which need a PDF text tool rather than a plain fetch.

## Changelog
- 2026-12-22: verified (routine): 5/5 checks held. Includes a day-to-day reuse report (2026-12-22, read-only): sources for drafting the UK declarations, the example module's EU certificate, the US location rule in 47 CFR 2.1077, and two hosts that now return empty pages to fetchers. Re-checked on the sources' own pages, except where marked. One correction to the report: EN 301 489-1 is cited in the UK list, but not as its own entry.
- 2026-12-21: published from a day-to-day draft (read-only research, 2026-12-16). Re-checked 11 claims on the sources' own pages: EU €3 duty, €2 UHF, 47 CFR 2.803 and 15.101(e)(2), the FCC grant, the CBP non-postal rule, the UK LVI date, the CC FAQ, Lectronz and EAS prices held. Two corrections: the UK RER guidance URL moved and CE recognition is "in certain product sectors"; the EC page still lists the handling fee as "to be determined". The draft's search-based de minimis check was replaced, and its gov.uk check now names a URL, so every Verify-first check is one plain fetch.
- 2026-12-16: created by a day-to-day agent (read-only; nothing submitted).
