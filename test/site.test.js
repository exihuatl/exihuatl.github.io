import test from 'node:test'
import assert from 'node:assert/strict'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from '../src/build.js'
import { readEdition } from '../src/content.js'
import { site } from '../src/site.js'

function workspace(t) {
  const temp = mkdtempSync(join(tmpdir(), 'staniewski-test-'))
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  const output = join(temp, 'dist')
  for (const lang of site.languages) {
    mkdirSync(join(temp, 'articles', lang), { recursive: true })
    copyFileSync(`content/${lang}.yaml`, join(temp, lang + '.yaml'))
  }
  return {
    output,
    run: () => build(temp, output),
    read: path => readFileSync(join(output, path), 'utf8'),
    article(lang, id, fields, body = 'Test **body**.') {
      const data = { title: 'Test', description: 'Test description', date: '2026-03-02', published: true, ...fields }
      writeFileSync(join(temp, 'articles', lang, id + '.md'), `---\n${JSON.stringify(data)}\n---\n${body}`)
    },
  }
}

test('every page has local assets, reachable internal links and consistent metadata', t => {
  const { output, read } = workspace(t)
  build('content', output)
  const sitemap = read('sitemap.xml')
  const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url)
  const pages = new Set(locations.map(url => new URL(url).pathname))
  assert.equal(pages.size, locations.length)
  assert.ok(read('robots.txt').includes(site.url + '/sitemap.xml'))
  for (const path of pages) {
    const html = read(path + 'index.html')
    const url = site.url + path
    assert.ok(html.includes(`rel="canonical" href="${url}"`), path)
    assert.ok(html.includes(`property="og:url" content="${url}"`), path)
    assert.match(html, /<meta name="description" content="[^"]+">/)
    const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
    assert.ok(image && existsSync(join(output, new URL(image).pathname)), path)
    for (const [, candidates] of html.matchAll(/srcset="([^"]+)"/g)) {
      for (const candidate of candidates.split(',')) {
        const [file] = candidate.trim().split(/\s+/)
        if (file.startsWith('/')) assert.ok(existsSync(join(output, file)), file)
      }
    }
    assert.equal(html.match(/<h1\b/g)?.length, 1, path)
    for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
      const target = new URL(href, url)
      assert.ok(existsSync(join(output, decodeURIComponent(target.pathname))), `${path} → ${href}`)
      if (target.hash) {
        const linked = read(target.pathname + 'index.html')
        assert.ok(linked.includes(`id="${target.hash.slice(1)}"`), `${path} → ${href}`)
      }
    }
    for (const [, alternate] of html.matchAll(/rel="alternate" hreflang="\w+" href="([^"]+)"/g)) {
      assert.ok(locations.includes(alternate))
      const translation = read(new URL(alternate).pathname + 'index.html')
      const lang = html.match(/<html lang="([^"]+)"/)[1]
      assert.ok(translation.includes(`hreflang="${lang}" href="${url}"`))
    }
  }
  for (const lang of site.languages) {
    const { pages } = readEdition(lang)
    for (const key of site.areas) {
      const mail = `mailto:${site.email}?subject=${encodeURIComponent(pages[key].subject)}`
      assert.ok(read(pages[key].path + 'index.html').includes(mail))
      assert.ok(read(pages.contact.path + 'index.html').includes(mail))
    }
  }
})

test('localized articles pair by filename, order by date and fall back to the other journal', t => {
  const { article, run, read, output } = workspace(t)
  const area = site.areas[0]
  const enPages = readEdition('en').pages
  const enJournal = enPages.journal.path
  const plJournal = readEdition('pl').pages.journal.path
  article('en', 'example', { title: 'A & B', area, slug: 'example-en' })
  article('pl', 'example', { title: 'A i B', area, slug: 'przyklad', date: '2026-03-03' })
  article('pl', 'solo', { title: 'Solo', date: '2026-03-04' })
  article('en', 'solo', { title: 'Unfinished', published: false }, '')
  run()
  const en = read(enJournal + 'example-en/index.html')
  const pl = read(plJournal + 'przyklad/index.html')
  const solo = read(plJournal + 'solo/index.html')
  assert.ok(en.includes(`<title>A &amp; B — ${site.name}</title>`))
  assert.match(en, /<strong>body<\/strong>/)
  assert.match(en, /2 March 2026/)
  assert.match(pl, /3 marca 2026/)
  assert.ok(en.includes(`href="${plJournal}przyklad/" hreflang="pl"`))
  assert.ok(pl.includes(`href="${enJournal}example-en/" hreflang="en"`))
  assert.ok(read(enPages[area].path + 'index.html').includes(`href="${enJournal}example-en/"`))
  assert.ok(read(enJournal + 'index.html').includes(`href="${plJournal}solo/"`))
  const journal = read(plJournal + 'index.html')
  const newest = journal.indexOf(`href="${plJournal}solo/"`)
  assert.ok(newest >= 0 && newest < journal.indexOf(`href="${plJournal}przyklad/"`))
  assert.ok(solo.includes(`href="${enJournal}" hreflang="en"`))
  assert.doesNotMatch(solo, /rel="alternate" hreflang="en"/)
  assert.ok(!existsSync(join(output, enJournal, 'solo')))
  assert.ok(!read('sitemap.xml').includes(site.url + enJournal + 'solo/'))

  article('pl', 'example', { published: false })
  run()
  assert.ok(!existsSync(join(output, plJournal, 'przyklad')))
  assert.ok(read(enJournal + 'example-en/index.html').includes(`href="${plJournal}" hreflang="pl"`))
})

test('reject empty published pages, bad dates, unsafe slugs and duplicate routes', t => {
  const { article, run } = workspace(t)
  for (const empty of ['   ', '<!-- note -->', '[link]: /']) {
    article('en', 'example', {}, empty)
    assert.throws(run, /body/)
  }
  article('en', 'example', { date: '2026-02-31' })
  assert.throws(run, /date/)
  article('en', 'example', { slug: '../style' })
  assert.throws(run, /slug/)
  article('en', 'example', { slug: 'taken' })
  article('en', 'other', { slug: 'taken' })
  assert.throws(run, /Duplicate URL/)
})
