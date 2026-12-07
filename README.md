# Tang Lab website

Static academic website for the Tang Laboratory, Department of Microbiology, Howard University College of Medicine.

**Live site:** https://baeshao.github.io/tanglab-site/

## Repository structure

| Location | Purpose |
| --- | --- |
| `index.html`, `research.html`, `people.html`, `publications.html`, `contact.html` | Public pages |
| `404.html` | Missing-page fallback |
| `assets/css/style.css` | Shared responsive styles |
| `assets/js/script.js` | Navigation, publication filters, gallery and contact form |
| `assets/branding/` | Tiger artwork, T favicon and retained source assets |
| `assets/images/people/` | Member portraits and placeholders |
| `assets/images/research/` | Homepage research image |
| `assets/images/group-photos/` | Original photographs, generated web images and gallery manifest |
| `.github/workflows/update-group-gallery.yml` | Automated gallery generation |
| `docs/source-notes.md` | Scientific and institutional source notes |
| `sitemap.xml`, `googleb94029030eb5f22a.html` | Search indexing and ownership verification |

## Maintaining the site

- Edit member records in `people.html`. Name portraits `first-last.jpg` in lowercase. Match the image path exactly; use the existing placeholder until an approved portrait is available.
- Upload group photos to `assets/images/group-photos/originals/`. The gallery workflow generates optimized copies, thumbnails and the manifest. Do not edit generated files by hand.
- Add verified publications to `publications.html` in reverse chronological order, retaining the topic filters and stable article links.
- Edit the shared stylesheet and script rather than adding page-specific overrides. Keep asset version strings consistent across all six HTML pages when those assets change.
- The contact form prepares an email draft in the visitor's email application; it does not transmit or store submissions on GitHub Pages.
- Preserve the search verification file, original image assets, gallery workflow and existing public URLs.

GitHub Pages deploys automatically from `main`. Check the Pages deployment in Actions and verify the live site after changes.
