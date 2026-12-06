# Journal

The Journal is grouped by state or region. Its data lives in `journal-locations.json`.

Each location has:

- `id`: stable identifier used by the Journal interface
- `name`: display name shown as the place heading
- `place`: town, district or more specific location label
- `region`: state or union territory and country
- `group`: heading used to organize the list
- `description`: short editorial introduction shown in the list and place detail
- `posts`: Instagram posts associated with the place

Each post can include:

- `caption`: the label shown on the post card
- `url`: the real Instagram post URL
- `image`: optional image path you own or have permission to use

The Instagram link is displayed as a post card. If an image is not supplied, the card uses its caption and opens the Instagram post. Do not add placeholder or invented links. Keep descriptions grounded in places actually visited and adjust them to reflect personal memories as desired.


## Multiple photographs per destination

Each location may include a `photos` array. Add one object per image, for example:

```json
{
  "photos": [
    { "src": "journal-photos/nargol-01.jpg", "alt": "Evening shoreline at Nargol", "caption": "A quiet evening by the coast", "date": "2025-12-01" },
    { "src": "journal-photos/nargol-02.jpg", "alt": "Waves along the shore" }
  ]
}
```

Only use descriptions and dates that are accurate. When `photos` contains images, they appear as a gallery and open in a full-screen lightbox. When it is empty, the existing credited reference image is retained.
