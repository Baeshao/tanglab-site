# Tang Laboratory

Department of Microbiology, Howard University College of Medicine

[Website](https://baeshao.github.io/tanglab-site/) · [Source notes](docs/source-notes.md) · [Deployment history](https://github.com/Baeshao/tanglab-site/actions)

GitHub Pages publishes the repository root on `main`. The site uses static HTML, CSS and JavaScript. It has no build step.

## Where to make changes

| Content | Files and folders |
| --- | --- |
| Introduction and featured papers | [index.html](index.html) and [home.css](assets/css/home.css) |
| Research areas | [research.html](research.html) |
| Members, alumni and group photos | [people.html](people.html), [portraits](assets/images/people/) and [gallery instructions](assets/images/group-photos/README.md) |
| Selected papers and topic filters | [publications.html](publications.html) |
| Inquiries, location and joining the lab | [contact.html](contact.html) |
| Navigation, layout and interactions | [style.css](assets/css/style.css) and [script.js](assets/js/script.js) |
| Tiger logo and browser icon | [Branding guide](assets/branding/README.md) |
| Microscopy image | [Research images](assets/images/research/) |
| Missing pages and indexing | [404.html](404.html), [sitemap.xml](sitemap.xml), `.nojekyll` and the Google verification file |
| Maintenance | [Site checks](scripts/check_site.py) and [gallery workflow](.github/workflows/update-group-gallery.yml) |

## Updating content

- **People** — Update the visible card and the corresponding JSON-LD entry together. Keep names, roles, order and counts consistent. Use an approved portrait or initials. The original JPGs stay in `assets/images/people/` and the smaller WebP copies in its `web/` folder.
- **Publications** — Add the article in reverse chronological order. Verify the author list, journal, year, DOI and PMID. Update the JSON-LD list, including positions and count. Use the same title and DOI when featuring a paper on the homepage.
- **Images** — Preserve the originals. Use web copies for display. For group photos, follow the gallery instructions above. All files in this repository are public.
- **Contact** — The form opens a draft in the visitor’s email app. Visitors send it themselves. The recipient is in the public HTML source. Keep the Howard profile link as a fallback.
- **Shared changes** — Keep navigation and footer links consistent across the five pages and the 404 page. Update cache version strings when shared assets change. Preserve the project prefix `/tanglab-site/` on the 404 page so nested URLs work.

## Before publishing

Run `python3 scripts/check_site.py` from the repository root with Python 3.9 or later. It checks local resources, the sitemap, canonical URLs, gallery entries, filters and structured data. Check external links separately.

To preview the site, run `python3 -m http.server 8000` from the directory containing the `tanglab-site` checkout. Open [the local site](http://localhost:8000/tanglab-site/). Check a narrow and a wide screen, keyboard navigation, the group photos, paper filters and the email draft. After publishing, verify the Pages run and the live URLs.
