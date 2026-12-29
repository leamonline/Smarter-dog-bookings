# Public website

**Reachable** · the public application has its own package and build. The combined root build publishes its output beside the booking app. [ADR 009](../../architecture/decisions/009-independent-applications-in-one-repository.md) describes the boundary. [Redirect and rewrite register](routing.md).

1. `website/src/App.jsx` selects ordinary content, need guides, external shop and not-found views. `website/src/hooks/useSalonFacts.js` and `website/src/hooks/useOpenDays.js` consume anonymous facts and open days, with caching and fallback. Missing bindings or read failure can leave static information visible.
2. `website/src/seo/publicSeo.js` supplies `PRERENDER_PATHS` for ten fixed and six guide routes. `website/src/entry-server.jsx` and `website/scripts/prerender.mjs` generate route HTML and compressed copies, plus a separate noindex 404. `website/public/sitemap.xml` lists the public pages. `useRouteSeo` maintains in-browser metadata and structured data.
3. `website/src/utils/booking.js` tracks the booking click and navigates in the same tab to `BOOKING_URL` in `website/src/constants/links.js`. The portal at `/book/new` takes over. The independent website redirect at `/book` is not the combined host’s implementation of that path.
4. `scripts/build-combined.mjs` and `scripts/lib/combined-output.mjs` protect root ownership, check collisions and merge robots rules. `vercel.json` redirects old URLs, rewrites public pages to prerendered files and gives the booking shell its own routing and content policy. A build failure should be investigated before publishing either surface.

**Tests** · `website/src/seo/publicSeo.test.js`, `src/test/combinedOutput.test.ts`, `src/test/vercelRouting.test.ts`.

### PAGE0001

**`*`** · `website/src/App.jsx`

`NotFoundPage` · `website/src/components/pages/NotFoundPage.jsx`. Noindex not-found page. Test · no direct test reference located.

### PAGE0002

**`/`** · `website/src/App.jsx`

`SmarterDogHomepage` · `website/src/components/SmarterDogHomepage.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/SmarterDogHomepage.integration.test.jsx`, `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/accessibility.test.jsx`, `website/src/components/performance.test.jsx`.

### PAGE0003

**`/approach`** · `website/src/App.jsx`

`OurApproachPage` · `website/src/components/pages/OurApproachPage.jsx`. Public content with route SEO and static prerendering. Test · no direct test reference located.

### PAGE0004

**`/book`** · `website/src/App.jsx`

`ExternalRedirect` · `website/src/components/ExternalRedirect.jsx`. Standalone hand-off to BOOKING_URL. The combined build routes /book to the portal. Test · `website/src/components/ExternalRedirect.test.jsx`.

### PAGE0005

**`/community`** · `website/src/App.jsx`

`CommunityPage` · `website/src/components/pages/CommunityPage.jsx`. Public content with route SEO and static prerendering. Test · no direct test reference located.

### PAGE0006

**`/dog-de-shedding-ashton-under-lyne`** · `website/src/content/needPages.js`

`NeedGuide` · `website/src/components/pages/NeedGuide.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/NeedGuide.test.jsx`.

### PAGE0007

**`/doodle-grooming-matted-coats`** · `website/src/content/needPages.js`

`NeedGuide` · `website/src/components/pages/NeedGuide.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/NeedGuide.test.jsx`.

### PAGE0008

**`/faq`** · `website/src/App.jsx`

`FAQPage` · `website/src/components/pages/FAQPage.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/FAQPage.test.jsx`, `website/src/seo/publicSeo.test.js`.

### PAGE0009

**`/houndsly`** · `website/src/App.jsx`

`ExternalRedirect` · `website/src/components/ExternalRedirect.jsx`. External shop redirect. Test · `website/src/components/ExternalRedirect.test.jsx`.

### PAGE0010

**`/independent-dog-groomer-vs-chain`** · `website/src/content/needPages.js`

`NeedGuide` · `website/src/components/pages/NeedGuide.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/NeedGuide.test.jsx`.

### PAGE0011

**`/matted-coat-policy`** · `website/src/App.jsx`

`MattedCoatPolicyPage` · `website/src/components/pages/MattedCoatPolicyPage.jsx`. Public content with route SEO and static prerendering. Test · no direct test reference located.

### PAGE0012

**`/nervous-anxious-dog-grooming`** · `website/src/content/needPages.js`

`NeedGuide` · `website/src/components/pages/NeedGuide.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/NeedGuide.test.jsx`.

### PAGE0013

**`/privacy`** · `website/src/App.jsx`

`PrivacyPolicyPage` · `website/src/components/pages/PrivacyPolicyPage.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/PrivacyPolicyPage.test.jsx`.

### PAGE0014

**`/senior-blind-deaf-dog-grooming`** · `website/src/content/needPages.js`

`NeedGuide` · `website/src/components/pages/NeedGuide.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/NeedGuide.test.jsx`.

### PAGE0015

**`/sensitive-skin-dog-grooming-natural-shampoo`** · `website/src/content/needPages.js`

`NeedGuide` · `website/src/components/pages/NeedGuide.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/NeedGuide.test.jsx`.

### PAGE0016

**`/services`** · `website/src/App.jsx`

`ServicesPage` · `website/src/components/pages/ServicesPage.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/ServicesPage.test.jsx`.

### PAGE0017

**`/support`** · `website/src/App.jsx`

`SupportPage` · `website/src/components/pages/SupportPage.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/SupportPage.test.jsx`.

### PAGE0018

**`/terms`** · `website/src/App.jsx`

`TermsPage` · `website/src/components/pages/TermsPage.jsx`. Public content with route SEO and static prerendering. Test · `website/src/components/pages/TermsPage.test.jsx`.
