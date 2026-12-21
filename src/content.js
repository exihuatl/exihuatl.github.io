import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { marked } from 'marked'
import { site } from './site.js'

const read = path => readFileSync(path, 'utf8')

function slug(value, source) {
  if (typeof value !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new Error(`Invalid or missing slug in ${source}`)
  }
  return value
}

function readArticles(dir, journalPath) {
  if (!existsSync(dir)) return []

  const articles = []
  for (const file of readdirSync(dir).filter(name => name.endsWith('.md'))) {
    const source = join(dir, file)
    const parts = read(source).match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/)
    if (!parts) throw new Error(`Missing YAML front matter in ${source}`)
    const data = parse(parts[1])
    if (data?.published !== true) continue

    const { title, description, date, area = 'essay' } = data
    const html = marked.parse(parts[2].trim())
    const visibleBody = html.replace(/<!--[\s\S]*?-->/g, '').trim()
    if (![title, description, visibleBody].every(value => typeof value === 'string' && value.trim())) {
      throw new Error(`Published article needs a title, description and body in ${source}`)
    }
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || isNaN(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date) {
      throw new Error(`Use a valid YYYY-MM-DD date in ${source}`)
    }
    if (area !== 'essay' && !site.areas.includes(area)) {
      throw new Error(`Unknown area in ${source}`)
    }

    // A common filename links translations, even when their URLs differ.
    const id = file.slice(0, -3)
    articles.push({
      key: `article/${id}`,
      path: journalPath + slug(data.slug ?? id, source) + '/',
      name: title, description, area, date, html,
    })
  }
  return articles.sort((a, b) => b.date.localeCompare(a.date))
}

export function readEdition(lang, dir = 'content') {
  const t = parse(read(join(dir, lang + '.yaml')))
  const root = lang === site.languages[0] ? '/' : `/${lang}/`
  const pages = {}
  for (const key of ['home', ...site.areas, ...site.navigation]) {
    const path = key === 'home' ? root : root + slug(t[key].slug, key) + '/'
    pages[key] = { ...t[key], key, path }
  }
  const articles = readArticles(join(dir, 'articles', lang), pages.journal.path)
  for (const article of articles) pages[article.key] = article
  return { lang, t, pages, articles }
}
