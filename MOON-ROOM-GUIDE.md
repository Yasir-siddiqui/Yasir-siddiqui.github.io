# Adding your 100+ moon photographs

The Moon Room is ready. Your photographs are not included yet because you have not supplied the image files in this chat.

## Add your photographs
1. Open the `moon-archive` folder.
2. Put your moon images inside it. Use simple filenames such as `moon-001.jpg`, `moon-002.jpg`, etc.
3. Open `moon-photos.json`.
4. Add one object per photograph inside the `photos` array. Example:

```json
{
  "src": "moon-archive/moon-001.jpg",
  "title": "Full moon",
  "date": "2026-11-29",
  "location": "Vapi, Gujarat",
  "phase": "full",
  "camera": "iPhone 15 Pro",
  "lens": "Main camera",
  "settings": "Optional camera settings"
}
```

Supported phase filters: `full`, `gibbous`, `quarter`, `crescent`, `new`.
You can leave unknown details out. Repeat the object for each photo. The gallery supports 100+ entries, search, phase filters, fullscreen viewing and previous/next navigation.

## Important
- Keep the image paths relative, beginning with `moon-archive/`.
- Make sure filenames and capitalization match exactly.
- For 100+ images, compress large originals to web-friendly JPEG or WebP files to keep the site fast.
- The live phase and illumination are calculated approximately in the browser. This version does not claim exact moonrise or moonset times.
