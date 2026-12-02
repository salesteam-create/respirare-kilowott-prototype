# Respirare website prototype (Kilowott)

A lead-generation focused redesign prototype for Respirare. Static HTML/CSS/JS with no build step: open `index.html` in a browser.

- `index.html` is the homepage, for organic and brand traffic.
- `regnskap.html` is the accounting landing page for Google Ads and LinkedIn. Its headline changes with the URL hash: `#kristiansand`, `#stavanger` or `#linkedin`.
- Both pages have a NO/EN language switch in the header (English text lives in `assets/i18n.js`; the choice is remembered per visitor).
- Palette: ivory, stone, deep sage and espresso, with the logo coral as a small accent.

## What we learned about Respirare

- Respirare Accounting AS was registered in 2021. It is based at Tangen 76 in Kristiansand, with a second accounting company in Stavanger. Public directories list about 8 to 9 employees.
- It is part of a wider group that also includes Respirare Consulting, Respirare Dynamics Consulting (Microsoft Dynamics 365 and Business Central), CFO Partner, HR-HMS Partner and Respirare Growth (digital marketing).
- The current site lists a wide range of services (accounting, payroll, HR, HMS, CFO, ERP, digitalisation, websites and marketing) as roughly equal items. Accounting, the core lead driver, is not prioritised.
- It works in Tripletex, PowerOffice Go, 24SevenOffice and Business Central, and markets fixed pricing ("fastpris").

Note: respirare.no was blocked from this build environment, so this research comes from search results and Norwegian business directories, not a full crawl of the live site.

## Why a customer would choose Respirare

Most small accounting firms in Kristiansand and Stavanger sell the same thing: bookkeeping, payroll and year-end. Respirare's real edge is that a CFO, an HR/HMS partner and an ERP team sit in the same group. The site's positioning is built on that: **"One partner instead of four"**, backed by fixed price, one named contact and a reply within one working day. The name (Latin for "to breathe") gives the headline: *"Regnskap som lar deg puste lettere"* ("Accounting that lets you breathe easier").

## Conversion decisions

1. **Accounting leads the page.** It gets the large featured card. The other services are shown as add-ons, so the main offer is clear in 5 seconds.
2. **Two conversion paths.** There is a 3-step fixed-price quote form in the hero, which shows a price indication before asking for contact details. There is also a "book a free call" form for advisory leads. Phone is visible in the header and in a sticky bar on mobile.
3. **Every service has its own CTA.** The CTA wording matches the service (for example "Book en prat med en CFO").
4. **Objection handling.** The page includes a comparison table, a "switching is easy" 3-step process, transparent "from" prices, a "no lock-in" message and an FAQ written for search questions.
5. **Ad and LinkedIn message match.** The landing page has no main navigation, puts the form above the fold, and changes the headline and city by campaign.
6. **Trust.** It shows authorised accountants, Microsoft partner status, the systems they work in, testimonials and local offices.

## Content to replace before launch

- **Prices:** quote form estimates and package prices are illustrative.
- **Testimonials:** marked "Eksempel". Replace with real quotes and the Google rating.
- **Contact details:** phone, email, Stavanger address and org number are placeholders.
- **Photos:** Unsplash stock images. Replace with real team photography.
- **Authorisation claim:** confirm the "Godkjent av Finanstilsynet" wording and the company facts.
- **Forms:** connect to the CRM (for example HubSpot) and keep UTM source for Ads, organic and LinkedIn attribution.
