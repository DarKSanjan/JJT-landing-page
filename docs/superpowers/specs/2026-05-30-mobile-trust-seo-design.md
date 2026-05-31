# Mobile, Trust, and SEO Improvements Design

## Goal

Improve the JJ Tutorial landing page for mobile users first, then strengthen parent trust, visual polish, SEO foundation, and WhatsApp enquiry quality.

The current live site already has strong brand direction and useful tutor/subject content. The main problem is that mobile layout is not reliable: the navigation and hero stats overflow horizontally, the desktop book interaction is heavy for small screens, and key proof is not visible early enough for parents making a quick decision on a phone.

## Priorities

1. Mobile support and usability.
2. Trust and credibility.
3. Premium visual polish.
4. SEO and discoverability.
5. WhatsApp enquiry conversion.

## Existing Site Context

- Static HTML/CSS pages served by `server.js`.
- Express endpoint `/api/tutors` returns live tutor data from MongoDB through a cache layer.
- Pages are `JJ Tutorial Landing Page.html`, `Subjects.html`, and `Tutors.html`.
- Current visual system uses maroon, gold, cream, Playfair Display, DM Sans, and a book-style landing page interaction.
- Current SEO foundation is thin: no page descriptions, Open Graph tags, canonical URLs, sitemap, robots file, or structured data.

## Non-Goals

- Do not migrate to Next.js, React, Astro, or another framework.
- Do not add booking, payment, account, CRM, or admin features.
- Do not build full content marketing/blog infrastructure in the first pass.
- Do not create individual subject SEO pages until the shared mobile and metadata foundation is fixed.
- Do not remove the existing desktop art direction; preserve it and add mobile-specific fallbacks.

## Mobile Foundation

### Navigation

On small screens, replace the horizontal desktop navigation with a compact mobile header:

- Left: JJT logo.
- Right: menu button.
- Drawer or dropdown: Subjects, Our Tutors, About, Enrol.
- Tap targets at least 44px high.
- Enrol action remains visible inside the drawer. Do not add a sticky bottom bar in the first pass.

Desktop navigation stays unchanged apart from shared polish and accessibility fixes.

### Hero

The mobile hero should become a single-column layout:

- Keep the headline: “Unlocking Abilities. Maximising Potential.”
- Keep short parent-facing value copy.
- Place WhatsApp CTA directly below the copy.
- Remove the off-screen right-side stat column on mobile.
- Convert stats into a compact proof strip below the hero CTA.
- Reduce large vertical empty space on mobile so users see content sooner.

### Book/About Section

The scroll-pinned book interaction should remain on desktop. On mobile and reduced-motion environments, replace it with stacked content cards:

- About JJT.
- Subjects.
- Tutors.
- Ready to begin.

This preserves the story while avoiding scroll trapping, heavy animation, and small-screen readability problems.

### Layout Safety

All pages should guarantee:

- No horizontal scroll at 390px width.
- No cropped primary CTA.
- No cropped navigation.
- Body content fits within viewport with safe side padding.
- Footer columns collapse cleanly.

## Trust and Credibility

Add a parent-facing proof layer near the top of the homepage, before the user reaches the full tutors page:

- `22+ active tutors` from live tutor count when available.
- `650+ lessons taught` for founder proof, using existing live tutor data/fallback copy.
- `6wk probation period`.
- `100% graduate educators`.

Add a short trust block explaining:

- Tutor vetting: interview, teaching demo, probation.
- Matching method: level, subject, personality, pedagogy.
- Founder credibility: named founders, subject strengths, teaching history.
- Human positioning: real educators, not an app or generic matching marketplace.

Use concise parent-facing language. Avoid claims that cannot be evidenced on the site.

## Lightweight Finder

Add a simple client-side finder section, primarily for mobile:

1. User chooses level: PSLE, O-Level, A-Level, IP, IGCSE, IB.
2. User chooses subject.
3. Site routes user to the relevant subject block or tutor page section.
4. WhatsApp CTA receives a prefilled message that includes selected level and subject.

The finder should not require a backend, account, or saved state.

Example WhatsApp message:

```text
Hi JJ Tutorial, I am looking for help with O-Level Chemistry. Could you help match a suitable tutor?
```

The finder improves mobile flow and enquiry quality without introducing operational complexity.

## SEO Foundation

Add technical SEO basics to all public pages:

- Unique `<title>` per page.
- Meta description per page.
- Canonical URL per page.
- Open Graph title, description, URL, image, and type.
- Twitter card metadata.
- `robots.txt`.
- `sitemap.xml`.
- JSON-LD structured data.

Structured data should include:

- `EducationalOrganization` for JJ Tutorial Singapore.
- `WebSite` for the domain.
- `ItemList` on the subjects page for offered subjects.
- `ItemList` on the tutors page for public tutor profiles.
- No `FAQPage` until visible FAQs are added to the page.

SEO copy should target realistic Singapore tuition searches, but first pass should not create dozens of thin keyword pages.

## Visual Polish

Keep the current premium editorial style:

- Maroon/gold/cream palette.
- Serif headline system.
- Chapter/book motif on desktop.
- Strong whitespace and restrained ornamentation.

Polish should focus on responsiveness and hierarchy:

- Mobile type scale that keeps headlines dramatic but readable.
- More visible proof close to the top.
- Cleaner CTA grouping.
- Consistent subject/tutor card spacing.
- Better image alt text and tutor image loading behavior.

## Data Flow

Live tutor data already flows through:

```text
MongoDB → tutorRepository → tutorCache → /api/tutors → public/js/live-tutors.js → page DOM
```

New trust proof should reuse this path:

- If `/api/tutors` succeeds, update live tutor count and selected founder proof.
- If `/api/tutors` fails, keep static fallback values in the HTML.
- Finder remains static and client-side.

No private tutor fields should be exposed for SEO, trust, or finder features.

## Accessibility

Mobile improvements must include:

- Keyboard-operable menu button.
- `aria-expanded` and `aria-controls` on mobile menu toggle.
- Focus visible styles for links and buttons.
- Escape key closes mobile menu.
- Menu closes when a link is selected.
- Meaningful alt text for content images.
- Decorative images use empty alt text only when equivalent text is already present.
- Reduced-motion handling for GSAP/book animation.

## Performance

Keep performance work practical:

- Lazy-load non-critical tutor images where possible.
- Avoid running desktop book animation setup on mobile fallback layouts.
- Keep API cache behavior unchanged unless a real issue appears.
- Avoid large new dependencies.
- Keep static HTML deploy compatible with Vercel’s current Node server setup.

## Error Handling

- If live tutor API fails, keep static tutor cards, static counts, and static proof copy.
- If finder selection is incomplete, guide user to choose both level and subject before generating a WhatsApp prefill.
- If JavaScript is unavailable, core links and WhatsApp CTA still work.
- If reduced-motion is enabled, show static cards instead of scroll-pinned animation.

## Testing and Verification

Run targeted checks before considering implementation complete:

- `node --test`.
- Desktop screenshot for homepage and tutors page.
- Mobile screenshot at 390px width for homepage, subjects page, tutors page.
- Verify no horizontal scroll at 390px.
- Verify mobile menu opens, closes, and links work.
- Verify WhatsApp links open with expected prefilled messages.
- Verify `/api/tutors` fallback does not break page rendering.
- Verify page source contains descriptions, canonical tags, Open Graph tags, sitemap link where appropriate, and JSON-LD.
- Verify `robots.txt` and `sitemap.xml` return HTTP 200 after deployment.

## Recommended First Implementation Scope

Build one focused pass:

1. Mobile navigation and no-overflow layout fixes.
2. Mobile hero restructuring and stat strip.
3. Mobile fallback for book/about section.
4. Trust proof strip and parent trust block.
5. Lightweight level/subject finder with WhatsApp prefill.
6. SEO metadata, sitemap, robots, and structured data.

Defer later:

- Testimonials collection and testimonial UI.
- Individual subject landing pages.
- Blog/resources section.
- Booking calendar.
- Payments.
- CRM integrations.

This order fixes the broken mobile shell first, then adds trust and SEO value on top without increasing operational burden.
