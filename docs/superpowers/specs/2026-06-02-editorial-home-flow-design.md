# Editorial Home Flow Design

## Goal

Redesign the lower home-page sections so they feel like one premium editorial story instead of disconnected dashboard blocks.

## Scope

Only the home page flow after the hero changes:

- Proof points immediately after the hero.
- Quick-match finder.
- Mobile story fallback.
- Trust proof section.
- Ready CTA section.

Subjects and tutors pages stay unchanged.

## Design Direction

Use the existing JJ Tutorial identity: deep maroon, cream, gold, Playfair display typography, small uppercase chapter labels, thin editorial rules, and restrained spacing.

The flow should read:

1. Evidence, not promises.
2. Concierge matching.
3. Care path.
4. Founder standards.
5. Begin journey.

## Section Requirements

### Hero Proof

Replace the pale boxed spreadsheet look with a dark proof rail. Stats stay visible, but each stat receives a short contextual line. Borders become thin gold/maroon editorial rules.

### Quick Match

Keep existing level/subject select behavior and WhatsApp prefill. Restyle as a concierge intake card: strong editorial copy on one side, calm form panel on the other.

### Mobile Story

Replace plain cards with a vertical care path: Diagnose, Match, Teach. Use numbered steps and a gold connecting line.

### Trust Proof

Replace generic cards with founder standards: Vetting, Matching, Teaching Culture. Use editorial rows with index numbers, not boxed cards.

### Ready CTA

Keep dark CTA and existing links. Refine right-side steps into a continuation of the founder-standard visual language.

## Verification

- Run `npm test`.
- Check JS syntax for shared scripts.
- Check `git diff --check`.
- Verify local home page at mobile and desktop widths.
- Verify no horizontal overflow, finder still updates links, and live sections render cleanly.
