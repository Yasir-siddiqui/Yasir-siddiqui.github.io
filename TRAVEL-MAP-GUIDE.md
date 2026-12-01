# Updating the Travel Map

The map reads its destinations from `travel-locations.json`. You can add, edit or remove entries without changing the map code.

Each place uses these fields:

- `id`: unique lowercase identifier, e.g. `udaipur`
- `name`: place name shown in the popup
- `region`: city/state/country
- `lat` and `lng`: map coordinates (decimal degrees)
- `description`: a short personal note
- `visited`: optional date or label
- `instagramUrl`: optional direct Instagram post/reel URL
- `image`: optional image path or HTTPS image URL

Example entry:

```json
{
  "id": "udaipur",
  "name": "Udaipur",
  "region": "Rajasthan, India",
  "lat": 24.5854,
  "lng": 73.7125,
  "description": "A few days exploring the old city and lakes.",
  "visited": "March 2027",
  "instagramUrl": "https://www.instagram.com/p/PASTE_POST_CODE_HERE/",
  "image": "travel-photos/udaipur.jpg"
}
```

To add another destination, add a comma after the previous object and paste a new object inside the `locations` array. Keep the JSON syntax valid. Use the direct URL of the Instagram post or reel, not the general profile URL.

The map does not invent Instagram links or photographs. If a post link has not been added yet, the location card will say that the link can be added later. Optional images should be placed in your repository at the path you enter in `image`.
