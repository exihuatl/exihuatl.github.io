import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { site } from './site.js'
import { readEdition } from './content.js'
import { render } from './templates.js'
import { notFound } from './layout.js'

export function build(contentDir = 'content', output = 'dist') {
  const editions = site.languages.map(lang => readEdition(lang, contentDir))
  const files = new Map()

  for (const edition of editions) {
    const other = editions.find(item => item !== edition)
    for (const page of Object.values(edition.pages)) {
      if (files.has(page.path)) throw new Error(`Duplicate URL: ${page.path}`)
      files.set(page.path, render({ ...edition, page, other }))
    }
  }

  // Rebuild from scratch so withdrawn posts leave no old public files.
  rmSync(output, { recursive: true, force: true })
  cpSync('public', output, { recursive: true })
  for (const [path, html] of files) {
    mkdirSync(join(output, path), { recursive: true })
    writeFileSync(join(output, path, 'index.html'), html)
  }

  const urls = [...files.keys()].map(path => `  <url><loc>${site.url}${path}</loc></url>`)
  writeFileSync(join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`)
  writeFileSync(join(output, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`)
  writeFileSync(join(output, '404.html'), notFound(editions))
  console.log(`Built ${files.size} pages in ${output}`)
}

if (process.argv[1] === import.meta.filename) build()
