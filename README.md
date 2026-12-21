# Staniewski

A bilingual static site for [staniewski.com](https://staniewski.com/). The build uses Node.js 22+, YAML for the two editions and Markdown for the journal. Visitors receive HTML and CSS with local fonts and images. No JavaScript runs on the site.

| Homepage preview | Desktop | Mobile |
| --- | --- | --- |
| English | [1440 px](docs/preview/en-desktop.webp) | [390 px](docs/preview/en-mobile.webp) |
| Polski | [1440 px](docs/preview/pl-desktop.webp) | [390 px](docs/preview/pl-mobile.webp) |

## Local preview

```sh
npm ci
npm run dev
```

Open [English](http://127.0.0.1:4321/) or [Polish](http://127.0.0.1:4321/pl/). Save a change and refresh the browser. Run `npm test` to check links, article handling and metadata. `npm run build` replaces `dist/` with the publishable site.

## Edit the site

- Change the address, domain, author or area order in [src/site.js](src/site.js). Check that the mailbox receives mail before going live. The site opens the visitor’s email app.
- Edit page copy, navigation labels, descriptions, URL slugs, image descriptions and email subjects in [content/en.yaml](content/en.yaml) and [content/pl.yaml](content/pl.yaml). Keep the same keys in both files. The homepage headline uses a line break and `*italics*`.
- Edit the list of planned titles under `journal.ideas` in each language. These are plain text. Remove a plan when you publish its article. Use `ideas: []` to clear the list.
- Edit styling in [public/style.css](public/style.css). Files under `public/` are copied as-is. See [image and font notes](docs/assets.md).

## Write an article

Create `content/articles/en/wardrobe.md` or `content/articles/pl/wardrobe.md`. Start with this front matter, then write the article below the second `---`. The template supplies the title, so start any subheadings with `##`.

```yaml
---
title: "Your title"
description: "A short summary for the journal and search results."
date: 2026-12-21
area: style
slug: wardrobe
published: false
---
```

Use `style`, `together`, `career` or `essay`. Omitting `area` gives you a personal essay. Use lowercase letters, digits and hyphens for the slug. Without it, the filename supplies the slug.

- **To add a translation**, use the same filename in the other folder. The Polish version can have its own title, body, date and slug, such as `szafa` for `/pl/dziennik/szafa/`. A single-language piece is listed separately in the other journal. Its language switcher leads there.
- **To publish**, set `published: true` when the body is ready. This publishes on the next build regardless of date. The newest pieces appear automatically on the homepage and relevant area page. Use `false` to withdraw a piece.
- **Keep private drafts outside a public repository.** Drafts are excluded from the build. Anyone with repository access can still read committed drafts.

## Publish

Upload the contents of `dist/` to a static host at the domain root. The build supplies `sitemap.xml`, `robots.txt` and a bilingual `404.html`.

For this GitHub Pages repository, use the [manual workflow](.github/workflows/pages.yml).

1. In **Settings → Pages**, choose [GitHub Actions as the publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) before replacing the old branch-served page.
2. Push the site source to the default branch. Under **Actions → Publish Staniewski**, select **Run workflow**. Only `dist/` is deployed. Run it again for each release.
3. [Verify and configure the custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) in Pages before pointing DNS at GitHub. Enable HTTPS when available. Preserve existing email DNS records.
