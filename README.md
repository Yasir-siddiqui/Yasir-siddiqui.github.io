# Yasir Siddiqui — Atlas Journal

A personal, open-ended website with a warm editorial identity: parchment, deep ocean, muted sage, Cormorant Garamond, Manrope and DM Mono. The site is intentionally personal rather than a conventional portfolio.

## Publish on GitHub Pages

1. Extract this ZIP.
2. Upload the contents of this folder to the root of your GitHub Pages repository (not the ZIP itself).
3. In the repository, open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/(root)`, then save.
5. Open the published site on both desktop and your phone.

The canonical URL and social-sharing metadata currently use `https://yasirsiddiqui.github.io/`. The Open Graph and Twitter cards use the local `og-image.jpg` (1200 × 630). If your published address is different, update the canonical URL, `og:url`, `og:image` and `twitter:image` in `index.html`.

## Appearance

The site opens in the light theme by default. Visitors can switch between light and dark using the theme control in the top bar; the preference is saved in local storage and restored on later visits. The theme updates the page surfaces, text, navigation, Explore overlay, Journal cards, Moon Room controls and dialogs. Photographs are not recoloured.

## Sections

- **Home** — personal introduction, Instagram feed, and a single quiet “More about me” link. The top bar also includes a persistent light/dark theme switch.
- **Journal** — a personal visual diary of places and moments, with optional links to real Instagram posts.
- **Moon Room** — an approximate current lunar phase, an interactive phase guide, a searchable personal moon-photo archive and the linked Google Drive collection.
- **About**, **Collaborations** and **Contact card** — personal information and ways to connect.

## Add Journal posts

Edit `journal-locations.json`. Each location has an `id`, `name`, `place`, `region`, `posts` and optional `photos` array. Add multiple owned/authorized photos with `src` and optional `alt`, `caption` and `date` fields. If `photos` is empty, the existing credited reference image remains as the fallback. See `JOURNAL-GUIDE.md`.

The supplied Instagram links are direct links, not embedded Instagram media. A post card opens the corresponding Instagram post. No preview image is fabricated; add an optional image only when you have a suitable image file and permission to use it.

## Add Moon photographs

Keep your original photographs in `moon-archive/` and manage the gallery list in `moon-photos.json`. The manifest currently lists 14 JPG filenames, but those image files are not included in this source bundle. Add the corresponding originals to `moon-archive/` for them to display. The six HEIC entries are not included. Thumbnails use native lazy loading and asynchronous decoding; full-size images load when opened. These code changes do not recompress the original files. See `MOON-ROOM-GUIDE.md`.

## Colophon and Journal photographs

The Colophon is available from the footer and documents the site technology, design choices and image-source approach. The homepage keeps a single “More about me” link. Journal destinations support multiple photos; select a photograph to open the full-screen viewer, with arrow keys and Escape supported.

Moon archive entries include approximate phase, illumination and lunar age calculated from the capture time encoded in their filenames, interpreted as India local time. These values are estimates rather than verified EXIF astronomy data.

## Direct section links

The main sections can be opened directly with URL fragments: `#journal`, `#moon`, `#about`, `#collab`, `#contact` and `#colophon`. The browser Back and Forward buttons follow section navigation.

## External services

- Google Fonts provides the typefaces; system fallbacks remain available if fonts cannot load.
- The Instagram feed is provided by Behold using the configured feed ID. If that service is unavailable, visitors can still open the Instagram profile link.
- Journal data is loaded from the local `journal-locations.json` file.

## Before publishing

- Confirm the GitHub Pages URL matches the canonical and Open Graph URL in `index.html`.
- Confirm the Behold feed is active and publicly embeddable.
- Add only contact details and photographs you want publicly visible.
- Check the site on a phone after publishing.

## Latest quality and accessibility update

- Light is the first-visit default; the theme switch remembers an explicit light or dark preference.
- The Colophon clarifies that reference imagery does not imply a visit or photograph that has not happened.

- Added fuller Open Graph and Twitter sharing metadata.
- Improved status announcements and dialog labels.
- Added touch-swipe navigation to the Moon Room lightbox, alongside keyboard arrows and Escape.
- Improved mobile lightbox sizing, tap targets, and focus visibility.
- Moon gallery supports optional `thumb` and `srcset` fields in `moon-photos.json`. Existing entries continue to use their `src` file; no image derivatives are generated automatically.
- Journal and Moon Room images use lazy loading / async decoding where appropriate.

For responsive Moon Room images, an entry may optionally include `thumb` (small preview path) and `srcset` (standard image srcset string). Keep `src` as the full-size image used by the lightbox. These fields are optional and the existing manifest remains compatible.

## Add your own Journal photographs

The `journal-photos/` folder is ready for your original images. Add files there, then list their relative paths in the matching location's `photos` array in `journal-locations.json`. The current credited reference images have been retained until your own photos are supplied; no generated or unrelated image has been presented as a personal travel photograph.

## Personal photo assets

The supplied source package does not include the original Moon Room JPG/HEIC files or personal Journal photographs. The Moon Room manifest is retained as a record of the intended archive, but the corresponding local files must be added under `moon-archive/` before those entries can display. The 20 Journal locations currently have empty `photos` arrays; add your own files under `journal-photos/` and reference them in `journal-locations.json`. Do not use screenshots of the site or gallery as substitutes for original photographs.

The Journal cover images use credited external URLs. Their availability and hotlink permissions can change; check them on the live site and replace any that fail.
