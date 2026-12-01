# Moon Room photo archive

The Moon Room manifest currently lists the 14 JPG photographs shown in your GitHub archive screenshot. The six HEIC entries have been excluded from `moon-photos.json` because browser support is inconsistent.

## Add or remove photographs
1. Keep image files inside `moon-archive/`.
2. Edit `moon-photos.json` and add one entry per image in the `photos` array.
3. Use browser-friendly JPG, PNG or WebP files.
4. Keep paths relative and beginning with `moon-archive/`.

Example:

```json
{
  "src": "moon-archive/moon-001.jpg",
  "title": "Moon photograph",
  "date": "2026-11-29"
}
```

The gallery uses native lazy loading and asynchronous image decoding for thumbnails. Full-screen images load only when opened. This improves when images are requested and how smoothly they are decoded, but it does not reduce the byte size of the original files. For a larger speed improvement, create smaller WebP/JPG derivatives and point the manifest to those files.

Unknown camera, location and exposure details are intentionally omitted rather than guessed.
