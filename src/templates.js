import { marked } from 'marked'
import { site } from './site.js'
import { arrow, copy, escape, layout } from './layout.js'

const number = key => String(site.areas.indexOf(key) + 1).padStart(2, '0')
const mail = subject => `mailto:${site.email}` + (subject ? '?subject=' + encodeURIComponent(subject) : '')
const link = (path, label) => `<a class="action" href="${path}">${label} ${arrow()}</a>`
const category = (area, t) => area === 'essay' ? t.essay : t[area].name

function photo(key, alt) {
  return `<img class="photo" src="/images/${key}.webp"
    srcset="/images/${key}-small.webp 672w, /images/${key}.webp 1120w"
    sizes="(max-width: 760px) 90vw, (max-width: 1200px) 41vw, 490px"
    width="1120" height="747" alt="${escape(alt)}" fetchpriority="high">`
}

function email(subject) {
  return `<a class="email" href="${mail(subject)}"><span>${site.email}</span> ${arrow('out')}</a>`
}

function invitation({ t, lang, page }) {
  return `<section class="section split invitation">
    <h2>${t.contact.heading}.</h2>
    <div>
      <p>${copy(page.invitation ?? t.contact.intro, lang)}</p>
      ${email(page.subject)}
    </div>
  </section>`
}

function areaRows({ t, pages, lang }, contact = false) {
  return `<section id="areas">
    <h2 class="label section-label">${contact ? t.contact.topics : t.areasLabel}</h2>
    <ol class="rows">
      ${site.areas.map(key => {
        const area = pages[key]
        return `<li class="area-row">
        <span class="number" aria-hidden="true">${number(key)}</span>
        <h3 id="${key}-title">${area.name}.</h3>
        <p>${copy(area.summary, lang)}</p>
        <a class="action" href="${contact ? mail(area.subject) : area.path}" aria-labelledby="${key}-title ${key}-action">
          <span id="${key}-action">${contact ? t.contact.action : t.areaLink}</span> ${arrow(contact ? 'out' : 'right')}
        </a>
      </li>`
      }).join('\n      ')}
    </ol>
  </section>`
}

function home(ctx) {
  const { t, lang, page, pages, articles } = ctx
  const listing = articles.length ? entries(ctx, articles.slice(0, 3)) : ideas(ctx, 3)
  return `<div class="hero">
    <div>
      <p class="label eyebrow">${copy(page.eyebrow, lang)}</p>
      <h1>${marked.parseInline(page.headline, { breaks: true })}</h1>
      <p class="lead">${copy(page.intro, lang)}</p>
    </div>
    <picture class="inlet">
      <source type="image/avif" srcset="/images/inlet-small.avif 540w, /images/inlet-medium.avif 672w, /images/inlet.avif 960w" sizes="(max-width: 760px) 90vw, (max-width: 1240px) 36vw, 443px">
      <img class="photo" src="/images/inlet.webp" width="960" height="720"
        srcset="/images/inlet-small.webp 540w, /images/inlet.webp 960w"
        sizes="(max-width: 760px) 90vw, (max-width: 1240px) 36vw, 443px"
        alt="${escape(page.imageAlt)}" fetchpriority="high">
    </picture>
  </div>
  ${areaRows(ctx)}
  ${listing}
  <section class="section split">
    <h2>${t.about.name}.</h2>
    <div>
      <p>${copy(t.about.intro, lang)}</p>
      ${link(pages.about.path, t.moreAbout)}
    </div>
  </section>
  ${invitation(ctx)}`
}

function area(ctx) {
  const { t, lang, page, pages, articles } = ctx
  const related = articles.filter(post => post.area === page.key)
  return `<div class="hero area-hero">
    <div>
      <a class="action back" href="${pages.home.path}#areas">${arrow('left')} ${t.allAreas}</a>
      <h1>${page.name}.</h1>
      <p class="lead">${copy(page.intro, lang)}</p>
    </div>
    ${photo(page.key, page.imageAlt)}
  </div>
  <section>
    <h2 class="label section-label">${t.areaExamples}</h2>
    <div class="rows">
      ${page.examples.map(item => `<div class="split example">
        <h3>${copy(item.title, lang)}</h3>
        <p>${copy(item.text, lang)}</p>
      </div>`).join('\n      ')}
    </div>
  </section>
  ${invitation(ctx)}${entries(ctx, related.slice(0, 3))}`
}

function about(ctx) {
  const { t, page, lang } = ctx
  return `<div class="page-intro split">
    <h1>${page.name}.</h1>
    <div class="biography">
      <p class="standfirst">${copy(page.intro, lang)}</p>
      ${page.paragraphs.map(text => `<p>${copy(text, lang)}</p>`).join('\n      ')}
      <nav class="social" aria-label="${t.elsewhere}">
        <a class="inline" href="https://github.com/exihuatl">GitHub ${arrow('out')}</a>
        <a class="inline" href="https://www.instagram.com/patryk.staniewski/">Instagram ${arrow('out')}</a>
      </nav>
    </div>
  </div>
  ${invitation(ctx)}`
}

function contact(ctx) {
  const { page, lang } = ctx
  return `<div class="page-intro split">
    <h1>${page.name}.</h1>
    <div>
      <p class="standfirst">${copy(page.intro, lang)}</p>
      <p>${copy(page.details, lang)}</p>
      ${email()}
      <p class="small">${copy(page.language, lang)}</p>
    </div>
  </div>
  ${areaRows(ctx, true)}`
}

function dateLabel(date, locale) {
  const label = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
  return `<time datetime="${date}">${label}</time>`
}

function listHeading({ page, pages, t }, title) {
  return page.key === 'journal' ? `<h2 class="label section-label">${title}</h2>` :
    `<div class="section-heading">
      <h2>${t.journal.name}.</h2>
      ${link(pages.journal.path, t.journal.view)}
    </div>
    <p class="label section-label">${title}</p>`
}

function ideas(ctx, count) {
  const { t, lang } = ctx
  const planned = t.journal.ideas.slice(0, count)
  if (!planned.length) return ''
  return `<section class="section">
    ${listHeading(ctx, t.journal.planned)}
    <ul class="rows">
      ${planned.map(item => `<li class="entry">
        <span class="label">${category(item.area, t)}</span>
        <h3>${copy(item.title, lang)}</h3>
      </li>`).join('\n      ')}
    </ul>
  </section>`
}

function entries(ctx, articles, foreign = false) {
  const { t, lang, other } = ctx
  if (!articles.length) return ''
  const language = foreign ? other.lang : lang
  return `<section class="section">
    ${listHeading(ctx, foreign ? t.journal.otherLanguage : t.journal.published)}
    <ul class="rows">
      ${articles.map(item => `<li>
        <a class="entry" href="${item.path}" hreflang="${language}">
          <span class="label">${category(item.area, t)}</span>
          <div lang="${language}">
            <h3>${copy(item.name, language)}</h3>
            <p>${copy(item.description, language)}</p>
          </div>
          ${dateLabel(item.date, t.locale)}
          ${arrow()}
        </a>
      </li>`).join('\n      ')}
    </ul>
  </section>`
}

function journal(ctx) {
  const { page, pages, articles, lang, other } = ctx
  const untranslated = other.articles.filter(item => !pages[item.key])
  return `<div class="page-intro">
    <h1>${page.name}.</h1>
    <p class="lead">${copy(page.intro, lang)}</p>
  </div>${entries(ctx, articles)}${entries(ctx, untranslated, true)}${ideas(ctx)}`
}

function article({ lang, t, page, pages, other }) {
  const topic = pages[page.area]
  return `<article class="article">
    <header>
      <a class="action back" href="${pages.journal.path}">${arrow('left')} ${t.journal.back}</a>
      <h1>${copy(page.name, lang)}</h1>
      <p class="byline">
        ${topic ? `<a class="inline" href="${topic.path}">${topic.name}</a>` : t.essay}
        <a href="${pages.about.path}">${site.author}</a>
        ${dateLabel(page.date, t.locale)}
      </p>${other.pages[page.key] ? '' : `<p class="small">${t.journal.untranslated} <a class="inline" href="${other.pages.journal.path}" hreflang="${other.lang}">${t.journal.fallback}</a></p>`}
    </header>
    <div class="prose">${page.html}</div>
    <footer>${link(pages.journal.path, t.journal.back)} <a class="inline" href="${mail(page.name)}">${t.write} ${arrow('out')}</a></footer>
  </article>`
}

export function render(ctx) {
  const templates = { home, about, journal, contact }
  const template = ctx.page.date ? article : templates[ctx.page.key] ?? area
  return layout(ctx, template(ctx))
}
