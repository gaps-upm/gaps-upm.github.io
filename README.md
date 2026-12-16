# GAPS website

Website for the Signal Processing Applications Group (GAPS) at Universidad Politécnica de Madrid. Built with Astro.

## Local development

Requires Node.js 22.22.0 or later.

```sh
npm ci
npm run dev
```

Create the production site with `npm run build` (output: `dist/`) and preview it with `npm run preview`.

## Project structure

- Routes, shared layouts, and components are in `src/pages/`, `src/layouts/`, and `src/components/`.
- People, research pages, talks, and legal copy are Astro content collections defined in `src/content.config.ts`.
- Group settings and structured records are in `src/data/`. Astro bundles styles and browser scripts from `src/styles/` and `src/scripts/`.
- `src/assets/` holds source images that Astro processes. `public/` holds fixed-URL images, posters, PDFs, fonts, the talk map, and the standalone Creative Signals course.

## Editing site content

| Content | Edit |
| --- | --- |
| Site identity, homepage introduction, social links, and director | `src/data/site.yml` |
| Header navigation | `src/data/navigation.yml` |
| News archive and latest five homepage items | `src/data/news.yml` |
| People and directory settings | One Markdown file per person in `src/content/people/` |
| Research-line pages | `src/content/research/<slug>.md` |
| Publications, authors without profiles, and topics | `src/data/publications.yml`, `src/data/publication_authors.yml`, and `src/data/research_topics.yml` |
| Featured papers and poster gallery | `src/data/home_publications.yml` and `src/data/posters.yml` |
| Projects, teaching, and open positions | `src/data/projects.yml`, `src/data/teaching.yml`, and `src/data/positions.yml` |
| Filling the Gaps | `src/data/activities.yml`, served at `/filling-the-gaps/` and linked from the `/activities/` alias |
| Legal notice and optional talks | `src/content/pages/terms.md` and `src/content/talks/` |

### People and shared IDs

Use one profile for the biography, contact details, portrait, and directory placement. The filename supplies the profile slug unless `person_slug` is set. Use `group` to place the profile in the directory, optional `order` to rank it within that group, and `listed: false` to keep its direct URL while omitting its directory card. The director identified by `director_slug` appears first in their group, followed by ordered profiles and then alphabetical profiles. Use `research_keywords` for the interests shown above the biography.

Keep profile slugs stable. Projects use them in `professor`, courses in `instructors`, and activities in `profile_url` such as `/people/<slug>/`. Publication entries use the profile slug in `authors_tags` by default. Set `author_key` in the person's Markdown only when the catalogue uses a different key. Add `author_label` for a searchable abbreviated name. Reserve `publication_authors.yml` for authors without a profile. Carousel and poster records refer to the publication's stable `id` through `publication_id`.

### News and activities

Add a quoted `YYYY-MM-DD` date and Markdown `content` to a news item. Use an optional `label` and `linkedin.url` for the original post. The News page shows the whole archive newest first. The homepage shows five.

Filling the Gaps entries live in `sessions` and use quoted `YYYY-MM-DD` dates. The site groups entries into academic years from September through August. When using an optimized GAPS portrait for an activity, put its source path in `image`.

### Research pages and images

Add a Markdown file in `src/content/research/` using a unique filename. Astro generates a route from that filename, and the frontmatter `title` supplies the main heading and browser title. Use `src/assets/research/` for illustrations and `src/assets/people/` for portraits. For a profile portrait, set `photo` to a source path such as `/src/assets/people/example.jpg`. Set `illustration.src` relative to the research Markdown file and provide `illustration.alt`, or use a relative Markdown image link in the body.

Logos and legacy fixed-URL images live in `public/images/`.

### Posters

Save the original poster image and any PDF under `public/assets/posters/`. In `src/data/posters.yml`, set `image` and optional `pdf` to their `/assets/posters/...` URLs. Set `thumbnail` to a unique `/assets/posters/thumbnails/<filename>.webp` URL and use `publication_id` to link the poster to its publication.

`npm run build` generates missing or changed thumbnails and reuses cached previews for unchanged images. The build writes the previews directly to the published output. When editing with `npm run dev`, the gallery uses the original images so new posters appear immediately. Use `npm run preview` after building to check the generated previews.

## Reviewing new Scholar publications

The optional maintenance tools live in the local root `scripts/` folder, which is excluded from Git. If you have those tools, use the Scholar importer to collect proposals separately from the reviewed website catalogue.

```sh
python3 scripts/publicaciones/scholar_from_profiles.py --year 2026
```

The launcher builds a temporary author list from the profiles for the original importer. Install the Python dependencies with `python3 -m pip install -r scripts/publicaciones/requirements.txt`. When running the importer from a separate tools checkout, pass `--site-root /path/to/gaps-upm.github.io` to each command. Install the site's Node dependencies with `npm ci` in the website checkout. Use `--review-file` if you keep the review JSON in a different location.

Review `reviews/scholar-2026.md`, organised by researcher, and update the matching records in `reviews/scholar-2026.json`:

- Keep `status: "pending"` if uncertain.
- Set `status: "rejected"` for a namesake, unwanted record, or existing work under a different title. Rejections persist across later collections.
- Set `status: "approved"` after checking the article. This also accepts `candidate_author_tags`. Optionally set `confirmed_author_tags` to override or complete them with the author keys defined above, for example `["camara", "blanco"]`.
- Correct a candidate's title, authors, venue, or URL if needed. Scholar can truncate author lists, so check the source before approving.

Preview and then import approved records:

```sh
python3 scripts/publicaciones/scholar_from_profiles.py --year 2026 --apply --dry-run
python3 scripts/publicaciones/scholar_from_profiles.py --year 2026 --apply
```

Collection does not edit `src/data/publications.yml`. Import adds approved entries from the requested year, preserves existing records, validates YAML, creates a `.bak`, and marks approvals as `imported`; repeating the import does not add them again. Review files are outside the website's content directories.

Use `--author "Mateo"` to collect only one researcher; decisions for other researchers remain saved. Collection failures are listed separately from results, and similar titles are flagged for review rather than discarded automatically. The importer does not yet resolve DOI identifiers or verify authorship automatically.

## Publication topics

`src/data/research_topics.yml` defines topic labels, colours, and title-matching patterns. The publications page uses these topics for search and filtering. The optional research map files and restoration instructions live in the local `scripts/publication-map/` folder.

To override suggestions for a paper in `src/data/publications.yml`, add an explicit topic list. The first topic determines the paper's main cluster when using the optional map. All listed topics are available to the publication list filters.

```yaml
topics: [vision, ml]
```

Use only topic IDs defined in `research_topics.yml`. Unknown or empty explicit lists fail the build. Existing publication links open the list and expand the relevant year.

The 2026 papers have individually assigned `topics` and `research` metadata. See `reviews/publication-topics-2026.md` for classification criteria, sources, and open questions. `research.area` is a broad topic ID. `tasks` and `methods` are readable English labels that can be searched in the publication list. Reuse existing spellings. `basis` records whether the classification used an abstract, only a title, or needs a source. `source` and `note` preserve editorial reasoning. Unverified methods stay empty. Older papers use the initial title rules.

## Contributions

Make changes on a feature branch and open a pull request for review.
