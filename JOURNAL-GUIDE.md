# Journal

The Journal is a simple list of places. The data lives in `journal-locations.json`.

Each location has `id`, `name`, `place`, `region`, and `posts`. Each post can include:

- `caption`: the label shown on the post card
- `url`: the real Instagram post URL
- `image`: optional image path you own or have permission to use

Example:

```json
{
  "caption": "Qutub Minar",
  "url": "https://www.instagram.com/p/REAL_POST_ID/",
  "image": "images/delhi-qutub.jpg"
}
```

The Instagram link is displayed as a post card. If an image is not supplied, the card uses its caption and opens the Instagram post. Do not add placeholder or invented links.
