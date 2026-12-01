# Journal

The Journal is a simple list of places. The data lives in `journal-locations.json`.

Each location has:
- `id`: unique lowercase identifier
- `name`: title shown in the list
- `place`: optional locality detail
- `region`: city/district, state or union territory, and country
- `posts`: Instagram posts for that location

To add a post, add an item to that location's `posts` array:

```json
{
  "caption": "Qutub Minar",
  "url": "https://www.instagram.com/p/REAL_POST_ID/",
  "image": "images/delhi-qutub.jpg"
}
```

Use the real Instagram post URL and an image you own or have permission to use. The `image` field is optional. Do not use placeholder or invented post links. If no posts have been added yet, the location page displays a simple note instead.
