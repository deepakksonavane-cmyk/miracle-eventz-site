# Miracle Eventz: SEO and Quality Report

22 December 2026. Working branch `seo-event-design-marathon-recovery`. Not merged and not deployed.

**Recommendation: READY FOR OWNER REVIEW.** Release still needs the owner items in section 10.

"Before" is the branch as it stood on 20 December (`e336bf6`), unless stated. Tests ran against a local copy of the build, not the live site.

## 1. Before and after

| Area | Before | After | Status |
|---|---|---|---|
| Build | Compiled, but a rebuild deleted the 20 December edits | Clean build, 37 files, output matches the repository | Passed |
| Broken internal links | 0 missing files, 4 links to missing page sections | 0 and 0, across 1,775 internal links | Passed |
| Missing descriptions, indexable pages | 3 | 0 (the three helper pages are now noindex) | Passed |
| Missing H1, indexable pages | 2 | 0 (same reason) | Passed |
| Titles over 60 characters | 6 | 1, kept on purpose (section 3) | Passed with note |
| Canonicals | 3 indexable pages without one | 0 | Passed |
| Structured data | 0 invalid blocks; mismatched breadcrumbs and a duplicate business entity | 40 blocks valid; both corrected | Passed (syntax and consistency) |
| Sitemap | 39 URLs, all resolve | 39 URLs, all resolve; no noindex page listed | Passed |
| HTML validation, selected rules | 4 errors | 0 | Passed |
| Lighthouse performance, mobile | Homepage 95, Golden Bloom 56 | Homepage 99, Golden Bloom 66 | Golden Bloom needs a phone test |
| Lighthouse SEO, six key pages | 100 | 100 | Passed |
| Mobile checks | Not measured | 38 pages at 375, 768 and 1280 px: no overflow, script errors or broken images | Passed in Chrome only |
| OpenSEO audit | Started 20 December | Not accessible from this session | Pending |

## 2. Lighthouse

Performance / Accessibility / Best Practices / SEO.

| Page | Mobile before | Mobile after | Desktop after | Mobile LCP | Mobile CLS |
|---|---|---|---|---|---|
| Homepage | 95/100/100/100 | 99/100/100/100 | 100/100/100/100 | 0.8 s | 0 |
| Event Planning & Experience Design | 100/100/100/100 | 100/100/100/100 | 100/100/100/100 | 0.8 s | 0 |
| Our Work | 100/100/100/100 | 100/100/100/100 | 100/100/100/100 | 0.8 s | 0 |
| Vaijapur Town Marathon | 100/100/100/100 | 100/100/100/100 | 100/100/100/100 | 0.8 s | 0 |
| Golden Bloom | 56/93/100/100 | 66/100/100/100 | 69/97/100/100 | 1.9 s | 0.005 |
| SONERI | 99/96/100/100 | 99/100/100/100 | 100/100/100/100 | 1.6 s | 0.002 |

- Interaction to Next Paint needs real visitors, so it was not measured. Total Blocking Time is the lab stand-in: 0 to 140 ms on mobile for five pages, 4,400 ms for Golden Bloom.
- Golden Bloom's remaining cost is its opening animation. The test machine has no graphics card, so these scores are likely worse than on a real phone. The visual design was not cut to raise the score.

## 3. The nine flagged pages

| Page | Type | Index? | Action |
|---|---|---|---|
| golden-bloom/companion.html | Supporting demonstration | No | noindex,follow |
| golden-bloom/model.html | Interactive 3D tool | No | noindex,follow |
| golden-bloom/preview.html | Auxiliary preview | No | noindex,follow |
| dealer-meets.html | Public landing page | Yes | Title kept at 64 characters. It ranked first for its main phrase on 11 December, so changing it risks more than it gains |
| presentation-making-for-events.html | Public landing page | Yes | Title shortened to match "event proposal and presentation design" |
| soneri/ | Public concept showcase | Yes | Title and description shortened |
| testimonials.html | Public page | Yes | Title shortened; schema type corrected |
| stories/taj-engagement-budget.html | Public story | Yes | Description shortened |
| wedding-concepts/ | Public landing page | Yes | Rewritten around wedding concept design; no filler added |

## 4. Faults found and fixed

- **Department name:** it had been removed from the templates, but two built pages (Our Work and Government events) still showed it. Built pages are what visitors receive. No text reference remains in the site files or templates.
- **Golden Bloom:** the page scrolled itself to chapter four on phones with reduced motion on. One button did nothing, and one menu link opened the wrong chapter. 3D scenes now start only when a visitor approaches them.
- **Case studies:** the key facts under each title were unreadable on ten pages.
- **Structured data:** breadcrumbs now match the visible trail on case studies, stories and service pages. The presentations page no longer declares a second business entity. The reviews page no longer calls itself a contact page.
- **Images:** 14 images were missing dimensions. No image on the site is over 250 KB.

## 5. Structured data validation

40 blocks parse as valid JSON. LocalBusiness, Service, CreativeWork, BreadcrumbList and WebSite are present where the content supports them. Concepts and the marathon are CreativeWork, not Event. There are no ratings. Google's Rich Results Test was not run; it needs public URLs.

## 6. Marathon page review

- Covers concept and positioning, method, categories, participant journey, registration and communication, kit collection and services, venue and production, volunteers and operations, safety, and finish line.
- Labelled "Planning showcase". States that the event has not taken place and reports no attendance, results, permissions or sponsors.
- The date, place, target and categories come from the owner. The planning approach is general method and should be read by the owner before release.

## 7. Event Planning & Experience Design page review

- Offers five engagements: concept only; design and visualisation only; planning only; concept, design and planning; complete planning and execution.
- Each states what the client receives and where the work stops, and pre-selects the matching option in the brief form. The homepage and contact forms use the same options.
- States that work is quoted and starts once scope and terms are agreed. No free design is promised.
- Links to Golden Bloom, SONERI, the marathon and four executed case studies.

## 8. Visitor journey

Homepage → Event Planning & Experience Design → showcases → Golden Bloom, SONERI or Vaijapur → brief form. Each step was checked. Every case study links to a relevant service page. The only page with no links pointing to it is the old dealer-meet address, which is a deliberate redirect.

## 9. Image requirements

- One approved image or plan drawing for the marathon. Its portfolio card has none.
- The sports festival photograph carries an emblem in the top left corner. Confirm it may be shown.
- The SONERI card on the service page still shows the older opening line. A fresh screenshot would fix it.

## 10. Release checklist

| Item | Status |
|---|---|
| Clean build, links, schema, sitemap, metadata | Done |
| Homepage title as approved | Done |
| SONERI venue reference kept | Done |
| Department name removed from text | Done |
| `main` untouched | Done |
| Owner confirms the marathon page may be public | **Owner** |
| Owner reads the marathon concept wording | **Owner** |
| Owner confirms the emblem on the festival photograph | **Owner** |
| SONERI opening line in Marathi updated | **Owner** |
| Check Golden Bloom on a real phone; check Safari | Pending |
| One real test of each form | After release |
| Resubmit sitemap in Search Console | After release |

Page-by-page data: `_planning/PAGE-AUDIT-2026-12-22.csv`.
