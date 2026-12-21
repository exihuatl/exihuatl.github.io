import { site } from './site.js'

export function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

// Keep single-letter Polish words with the word that follows.
export function copy(text, lang) {
  return escape(lang === 'pl' ? text.replace(/(^|\s)([aiouwz]) /gi, '$1$2\u00a0') : text)
}

export function arrow(direction = 'right') {
  return `<svg aria-hidden="true" class="arrow ${direction}" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>`
}

function head({ lang, page, t, other }) {
  const title = page.key === 'home' ? `${site.name} — ${page.name}` : `${page.name} — ${site.name}`
  const alternate = other.pages[page.key]
  const url = site.url + page.path
  const english = lang === 'en' ? page : alternate
  return `<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(page.description)}">
  <meta name="author" content="${site.author}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="${lang}" href="${url}">${alternate ? `
  <link rel="alternate" hreflang="${other.lang}" href="${site.url + alternate.path}">` : ''}
  <link rel="alternate" hreflang="x-default" href="${site.url + (english ?? page).path}">
  <meta property="og:site_name" content="${site.name}">
  <meta property="og:type" content="${page.date ? 'article' : 'website'}">${page.date ? `
  <meta property="article:published_time" content="${page.date}">` : ''}
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(page.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:locale" content="${t.locale.replace('-', '_')}">${alternate ? `
  <meta property="og:locale:alternate" content="${other.t.locale.replace('-', '_')}">` : ''}
  <meta property="og:image" content="${site.url}/images/inlet-share.jpg">
  <meta property="og:image:alt" content="${escape(t.home.imageAlt)}">
  <meta property="og:image:width" content="960">
  <meta property="og:image:height" content="504">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/newsreader-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/dm-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css">`
}

function header({ lang, t, page, pages, other }) {
  const languages = site.languages.map(code => {
    const current = lang === code
    const target = current ? page : other.pages[page.key]
    const name = current ? t.language : other.t.language
    const label = code.toUpperCase()
    return `<a href="${(target ?? other.pages.journal).path}" hreflang="${code}" lang="${target ? code : lang}" aria-label="${label} — ${target ? name : t.journal.fallback}"${current ? ' aria-current="true"' : ''}>${label}</a>`
  })
  const navigation = site.navigation.map(key => {
    const active = page.key === key ? 'page' : page.date && key === 'journal' ? 'location' : ''
    return `<a href="${pages[key].path}"${active ? ` aria-current="${active}"` : ''}>${pages[key].name}</a>`
  })
  return `<a class="skip" href="#main">${t.skip}</a>
  <header class="masthead">
    <div class="wrap bar">
      <a class="brand" href="${pages.home.path}" aria-label="${site.name} — ${t.homeLink}">${site.name}<span>.</span></a>
      <nav class="navigation" aria-label="${t.navigation}">${navigation.join('')}</nav>
      <nav class="languages" aria-label="${t.switcher}">${languages.join('<span aria-hidden="true">/</span>')}</nav>
    </div>
  </header>`
}

function footer({ t, pages, page }) {
  return `<footer class="wrap footer">
    <span>© ${new Date().getUTCFullYear()} ${site.author}</span>
    <nav aria-label="${t.allAreas}">
      ${site.areas.map(key => `<a href="${pages[key].path}"${key === page.key ? ' aria-current="page"' : ''}>${pages[key].name}</a>`).join('')}
    </nav>
    <a class="action" href="#top">${t.backToTop} ${arrow('up')}</a>
  </footer>`
}

export function layout(context, body) {
  return `<!DOCTYPE html>
<html lang="${context.lang}">
<head>
  ${head(context)}
</head>
<body id="top">
  ${header(context)}
  <main class="wrap" id="main" tabindex="-1">
    ${body}
  </main>
  ${footer(context)}
</body>
</html>
`
}

// GitHub Pages serves the same error document for every unknown path.
export function notFound(editions) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>404 — ${site.name}</title>
  <link rel="stylesheet" href="/style.css">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
</head>
<body>
  <main class="wrap error">
    <h1>404</h1>
    ${editions.map(({ lang, t, pages }) => `<p lang="${lang}">${t.notFound} <a class="inline" href="${pages.home.path}">${site.name} — ${t.homeLink}</a></p>`).join('\n    ')}
  </main>
</body>
</html>
`
}
