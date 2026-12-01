# Yasir Siddiqui — Atlas Journal

A personal, open-ended website with a warm editorial identity: parchment, deep ocean, muted sage, Cormorant Garamond, Manrope and DM Mono. The site is intentionally personal rather than a conventional portfolio.

## Publish on GitHub Pages

1. Extract this ZIP.
2. Upload the contents of this folder to the root of your GitHub Pages repository (not the ZIP itself).
3. In the repository, open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/(root)`, then save.
5. Open the published site on both desktop and your phone.

The canonical URL and social-sharing metadata currently use `https://yasirsiddiqui.github.io/`. If your published address is different, update the canonical URL and `og:url` in `index.html`.

## Sections

- **Home** — personal introduction and Instagram feed.
- **Journal** — a simple list of places; each place opens its own collection of real Instagram post links.
- **Photos** — an introduction to the photography collection.
- **Moon Room** — approximate current lunar phase plus a searchable photo archive.
- **About**, **Collaborations** and **Contact card** — personal information and ways to connect.

## Add Journal posts

Edit `journal-locations.json`. Each location has an `id`, `name`, `place`, `region` and `posts` array. Each post can include a caption, a real Instagram post URL and an optional image path you own or have permission to use. See `JOURNAL-GUIDE.md`.

The supplied Instagram links are direct links, not embedded Instagram media. A post card opens the corresponding Instagram post. No preview image is fabricated; add an optional image only when you have a suitable image file and permission to use it.

## Add Moon photographs

Put your own photographs in `moon-archive/` and add their details to `moon-photos.json`. See `MOON-ROOM-GUIDE.md`. The archive is intentionally empty until you add the actual image files.

## External services

- Google Fonts provides the typefaces; system fallbacks remain available if fonts cannot load.
- The Instagram feed is provided by Behold using the configured feed ID. If that service is unavailable, visitors can still open the Instagram profile link.
- Journal data is loaded from the local `journal-locations.json` file.

## Before publishing

- Confirm the GitHub Pages URL matches the canonical and Open Graph URL in `index.html`.
- Confirm the Behold feed is active and publicly embeddable.
- Add only contact details and photographs you want publicly visible.
- Check the site on a phone after publishing.
