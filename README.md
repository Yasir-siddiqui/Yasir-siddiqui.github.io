# YASIR — Beyond the Feed

Instagram-first, one-page personal website with desktop navigation, a mobile dock and a full-screen Explore menu. Sections include the Travel Map, Ride Log, Field Notes, Photography, Moon Room, About, Collaborations and Digital Contact Card.

## Upload these files to your GitHub repository root
- `index.html`
- `styles.css`
- `script.js`
- `favicon.svg`
- `404.html`
- `README.md`

Then go to **Settings → Pages → Deploy from a branch → main → /(root)**.

## Before publishing
1. Replace `hello@yasirsiddiqui.com` in `index.html` with your preferred email.
2. Replace `https://yasirsiddiqui.github.io/` in canonical and Open Graph metadata with your actual website URL.
3. Confirm your Behold feed `eDUSEl2qqlpWKDX1otaE` is active and publicly embeddable.
4. Map tiles require internet access and use OpenStreetMap.

The ride entries and destinations are editable starter content.

## The Moon Room
The **Moon Room** includes: an approximate live lunar phase and illumination display, next-full-moon date, searchable/filterable photo gallery, fullscreen viewer and photography metadata.

To add your 100+ photographs, follow `MOON-ROOM-GUIDE.md`. Put image files in `moon-archive/` and add their details to `moon-photos.json`. The package contains a sample manifest entry; replace it with your real image filenames. Moonrise/moonset times are not included in this edition.


## Navigation update
The navigation includes:
- Desktop: horizontal Home / Travel / Photos / Moon / About navigation and an Explore button.
- Mobile: floating bottom dock with Home / Travel / Photos / Moon / Explore.
- Explore opens a full-screen numbered navigation with all existing sections.
- Active section indicators update when a section opens.
\n## Reliability and accessibility\n- The loading screen has a failsafe and handles cached/late page loads.\n- Dialogs support Escape and keyboard focus containment.\n- The map and Moon Room show graceful messages when external resources or images fail.\n- A skip-to-content link and visible keyboard focus styles are included.\n- The starter Moon archive is intentionally empty until your photographs are added.\n
## Travel map updates
Destinations are managed in `travel-locations.json`. Map pins open a popup and an expandable location card, with an optional direct Instagram post/reel link and optional photograph. See `TRAVEL-MAP-GUIDE.md` for how to add places and links.


## Visual identity update — Atlas Journal

The site now uses a warm parchment, deep-ocean and muted-sage palette, with Cormorant Garamond for expressive headings, Manrope for readable body copy and DM Mono for small labels. The visual direction is a personal travel journal rather than a conventional portfolio. Existing navigation, Instagram feed, travel map, Moon Room, contact tools and responsive layouts are retained.

The Ride Log now distinguishes motorcycle journeys from other city visits and includes the supplied 2025–January 2026 ride entries and a clearly labelled someday destination list. Distances are shown as approximate ranges where supplied. No dates, transport modes, photos or social post links have been invented.


### Follow-up typography and copy refinement
The homepage greeting is now a single-line, smaller heading. The Instagram footer prompt is simplified to “Explore”, and the footer taglines “Journeys · Places · Little Observations” and “An Open-Ended Journal” have been removed.


### Approved final microcopy
- Footer tagline: “A little bit of everything.”
- Instagram section label: “Recently, on Instagram.”
- Explore prompt: “Have a look ↗”.


## Journal update

The former interactive Travel Map and Ride Log have been replaced by one minimal Journal section. It lists places by name and region; selecting a place opens its own view for Instagram posts. Place data and real post links are maintained in `journal-locations.json`. No Instagram URLs or user photographs have been fabricated.
