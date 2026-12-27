import {createHash} from 'node:crypto'
// Generate the bilingual static site: English at the root, Spanish under /es/, and the blog in both languages.
// Run from the project root: node tools/build.mjs   GitHub Pages serves the result from the repository root.
// Copy lives in tools/content/en.mjs and es.mjs. Blog articles live in content/blog/<lang>/<id>.md.
import { writeFileSync, mkdirSync, readFileSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { dirname } from 'node:path'
import en from './content/en.mjs'
import es from './content/es.mjs'
import { posts, categories } from './blog/posts.mjs'
import { parseArticle, slugify } from './markdown.mjs'
import { shop, markets, unitPrice, fromPrice, money } from './content/shop.mjs'

const domain = 'https://www.tapnoir.com/'
// Supabase: the quote form and the store use the publishable key (meant for browsers).
const supabaseUrl = 'https://ejhkjyofrazyxtxkohfo.supabase.co'
const supabaseKey = 'sb_publishable_ribBhkoG7aMUFCYPdTz31A_771e34uJ'
const brand = 'images/TapNoir-logo-fondo-blanco.png'
const favicon = 'images/TapNoir-icono-512.png'
// Local calendar date (the build machine's time zone), not UTC.
const today = new Date().toLocaleDateString('en-CA')
// Last-modified dates for the sitemap and dateModified. Each page (and each article's Markdown source) is stored
// with a content hash; the date only moves forward when that content actually changes. Commit tools/lastmod.json.
const LASTMOD_FILE = 'tools/lastmod.json'
const lastmodStore = existsSync(LASTMOD_FILE) ? JSON.parse(readFileSync(LASTMOD_FILE,'utf8')) : {}
const lastmodSeen = new Set()
function stamp(id, content, seed = today) {
  const hash = createHash('sha1').update(content).digest('hex').slice(0,16)
  const prev = lastmodStore[id]
  lastmodSeen.add(id)
  if (prev && prev.hash === hash) return prev.date
  const date = prev ? today : seed
  lastmodStore[id] = {hash, date}
  return date
}
const later = (a,b) => (a > b ? a : b)
const LANGS = {en, es}
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const plain = s => String(s).replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&nbsp;',' ')

const paths = {
  signal: '<path d="M4 10a3 3 0 0 1 0 4M8 7.5a7 7 0 0 1 0 9M12 5a11 11 0 0 1 0 14M16 2.5a15 15 0 0 1 0 19"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  play: '<circle cx="12" cy="12" r="10"/><path d="m10 8.5 5.5 3.5-5.5 3.5z" fill="currentColor" stroke-width="1"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  apple: '<path fill="currentColor" stroke="none" d="M17.3 1c.1 1.3-.5 2.7-1.3 3.6-.9 1-2.2 1.8-3.6 1.7-.2-1.3.5-2.7 1.3-3.5.9-1 2.4-1.8 3.6-1.8Zm3.9 15.9c0 .1-.6 2.2-2 4.1-1 1.4-1.9 2.3-3.4 2.3-1.4 0-1.9-.9-3.7-.9-1.9 0-2.5.9-3.8.9-1.4 0-2.4-1.2-3.4-2.5-2.6-3.7-4.4-10.2-.6-13.1a5.7 5.7 0 0 1 5.5-1c1 .3 1.9.8 2.6.8.9 0 2.6-1.2 4.4-1.1 2 .2 3.2.9 4.1 2.2-2.8 1.9-3.7 6.1.3 8.3Z"/>',
  android: '<path d="m7.6 8.7-2-3.6m10.8 3.6 2-3.6" stroke-width="1.3"/><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M.8 17.8a11.25 11.25 0 0 1 22.4 0H.8Zm6.4-5.4a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm9.6 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z"/>',
  phone: '<rect x="3" y="3" width="11" height="18" rx="2.1"/><path d="M8 18h1m8-10a6 6 0 0 1 0 8m2.8-11a10 10 0 0 1 0 14"/>',
  lead: '<circle cx="9" cy="7" r="4"/><path d="M1.5 21v-1.7c0-3.4 3.5-5.2 7.5-5.2s7.5 1.8 7.5 5.2V21M19 7v7m-3.5-3.5h7"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h17M8 16v-5m5 5V5m5 11V8"/>',
  leaf: '<path d="M5.2 18.9c-4.9-6.3-1-12.5 5.5-13.3C15 5 18 4.4 21 2c.1 6.3.6 13.5-4.2 17.1-3 2.3-7.7 2-10 .8M2 22l12-12"/>',
  team: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2c0-3 3-4.5 7-4.5s7 1.5 7 4.5v2M16 3.5a4 4 0 0 1 0 7.3m2 4.2q4 1 4 5.6"/>',
  card: '<rect x="1.5" y="5" width="21" height="14" rx="2"/><path d="M5 9h5m5 6h4"/>',
  edit: '<path d="M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M10 11l9-9 3 3-9 9-4 1z"/>',
  qr: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h2v3h-2v4M21 14v2m-3 5h3v-2"/>',
  star: '<path d="m12 2 3.1 6.6 7.1.9-5.3 5 1.4 7.2L12 18l-6.3 3.7 1.4-7.2-5.3-5 7.1-.9z"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  bag: '<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  truck: '<path d="M1.5 5h12v10.5h-12zM13.5 8.5h4l3.5 4v3h-7.5"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  starFill: '<path fill="currentColor" stroke="none" d="m12 2 3.1 6.6 7.1.9-5.3 5 1.4 7.2L12 18l-6.3 3.7 1.4-7.2-5.3-5 7.1-.9z"/>',
  x: '<path fill="currentColor" stroke="none" d="M17.8 2.5h3.2l-7 8 8.2 11h-6.4l-5-6.6-5.8 6.6H1.8l7.5-8.6L1.4 2.5H8l4.6 6zm-1.1 17h1.8L7.4 4.4H5.5z"/>',
  linkedin: '<path fill="currentColor" stroke="none" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zm7 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/>',
  facebook: '<path fill="currentColor" stroke="none" d="M14 8.5V6.6c0-.8.2-1.3 1.4-1.3H17V2.2c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.5v3.4h2.8V22H14v-10.1h2.8l.4-3.4z"/>'
}
const icon = name => `<svg class="icon i-${name}" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${paths[name]}</svg>`

// Ratings come from TapNoir's own review records. Update rating and reviews here when the numbers change.
const cardBase = [
  {id:'classic',img:'product1pvc',rating:'5.0',reviews:820},
  {id:'metal',img:'product1metal',rating:'4.9',reviews:1839},
  {id:'google',img:'google-nfc',rating:'4.9',reviews:515}
]
const totalReviews = cardBase.reduce((s,c)=>s+c.reviews,0)
const averageRating = (cardBase.reduce((s,c)=>s+Number(c.rating)*c.reviews,0)/totalReviews).toFixed(1)
const credits = existsSync('images/blog/credits.json') ? JSON.parse(readFileSync('images/blog/credits.json','utf8')) : {}

// Built pages: key -> {lang -> {path, url, images}}. Used for hreflang links and the sitemap.
const registry = new Map()
const postPath = (L,p) => L.paths.postDir + p.slug[L.lang] + '.html'
const catPath = (L,cat) => L.paths.postDir + (L.lang==='es'?'categoria/':'category/') + slugify(categories[cat][L.lang]) + '.html'
const urlOf = path => domain + path.replace(/(^|\/)index\.html$/,'$1')

// Per-language helpers. Everything a template needs comes from here.
function kit(L) {
  const lang = L.lang
  const count = n => n.toLocaleString(L.numberLocale)
  const P = key => L.paths[key]
  // Spanish versions of product images live in an es/ folder next to the original.
  const loc = p => {
    if (lang !== 'es') return p
    const alt = p.replace(/\/([^/]+)$/,'/es/$1')
    return existsSync(alt) ? alt : p
  }
  const src = name => loc(name.startsWith('assets/') || name.startsWith('images/') ? name : 'images/productos/' + name + '.webp')
  const cards = cardBase.map(c=>({...c, ...L.cards[c.id], img:src(c.img), file:P(c.id)}))
  const stars = r => `<span class="stars" role="img" aria-label="${L.ui.rated(r)}">${icon('starFill').repeat(5)}</span>`
  const rating = (c,cls='rating') => `<p class="${cls}">${stars(c.rating)}<b>${c.rating}</b><span>${count(c.reviews)} ${L.ui.reviews}</span></p>`
  const btn = (label=L.ui.quote,type='',cls='') => `<button class="button ${cls}" type="button" data-quote="${type}">${label}</button>`
  const link = (href,label,cls='text-link') => `<a class="${cls}" href="${href}">${label}</a>`
  const tour = `<button class="play-button" data-tour type="button">${icon('play')}${L.ui.tour}</button>`
  const devices = `<p class="devices">${icon('apple')}${icon('android')}<span>${L.ui.devices}</span></p>`
  // Store: prices for this language's market (mx for Spanish, us for English).
  const market = L.market
  const price = n => money(n, market)
  const cur = markets[market].currency
  return {L, lang, count, P, loc, src, cards, stars, rating, btn, link, tour, devices, market, price, cur}
}

const dims = url => url.includes('google-nfc2') ? [1800,1800]
  : url.includes('google-nfc') ? [1200,1200]
  : url.includes('digitalprof') ? [825,1375]
  : url.includes('paso1') ? [1122,1402]
  : url.includes('images/blog/') ? [1200,675]
  : url.startsWith('assets/') ? [1448,1086] : [1300,1000]
function photo(url,alt,cls='',eager=false) {
  const [width,height] = dims(url)
  return `<img src="${url}" alt="${esc(alt)}" width="${width}" height="${height}"${cls?` class="${cls}"`:''} ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`
}

// ---------- Shared chrome ----------
function header(k, key, alt) {
  const {L, cards, stars} = k
  const nav = (pkey,label) => `<a href="${k.P(pkey)}"${key===pkey||(pkey==='blog'&&String(key).startsWith('blog'))?' aria-current="page"':''}>${label}</a>`
  const other = k.lang==='en' ? 'es' : 'en'
  return `<a href="#main" class="skip">${L.ui.skip}</a>
  <p class="announce">${icon('truck')}<span>${L.ui.announce}</span><b aria-hidden="true">·</b><span class="hide-sm">${L.ui.announce2}</span></p>
  <header class="top">
    <div class="wrap nav">
      <a href="${k.P('home')}" class="logo" aria-label="${L.ui.homeLabel}"><img src="${brand}" width="3664" height="884" alt="TapNoir"></a>
      <nav id="navigation" aria-label="${L.ui.mainNav}">
        <div class="products-nav">
          <button aria-expanded="false" aria-controls="products-menu">${L.ui.products} ${icon('chevron')}</button>
          <div id="products-menu" hidden>
            <div class="menu-grid">${cards.map(c=>`
              <a class="menu-item" href="${c.file}"${key===c.id?' aria-current="page"':''}>
                <span class="menu-img"><img src="${c.img}" alt="" width="1300" height="1000" loading="lazy" decoding="async"></span>
                <span class="menu-text"><b>${c.name}</b><small>${c.menu}</small>${stars(c.rating)}</span>
                <span class="menu-go" aria-hidden="true">${icon('arrow')}</span>
              </a>`).join('')}
            </div>
            <a class="menu-all" href="${k.P('catalog')}"${key==='catalog'?' aria-current="page"':''}>${L.ui.exploreAll}${icon('arrow')}</a>
          </div>
        </div>
        ${['how','platform','teams','reviews','blog'].map(p=>nav(p,L.ui.nav[p])).join('\n        ')}
        <a class="lang-mobile" href="${alt}" hreflang="${LANGS[other].hreflang}" lang="${other}">${icon('globe')}${L.ui.switchLang}</a>
      </nav>
      <a class="lang-switch" href="${alt}" hreflang="${LANGS[other].hreflang}" lang="${other}" title="${L.ui.switchLabel}" aria-label="${L.ui.switchLabel}">${icon('globe')}<span>${other.toUpperCase()}</span></a>
      <button class="cart-button" type="button" data-cart-open aria-label="${L.shop.openCart}">${icon('bag')}<span class="cart-count" data-cart-count hidden>0</span></button>
      <button class="menu-toggle" aria-label="${L.ui.openNav}" data-open="${L.ui.openNav}" data-close="${L.ui.closeNav}" aria-controls="navigation" aria-expanded="false">${icon('menu')}${icon('close')}</button>
    </div>
  </header>`
}
function footer(k, alt) {
  const {L, cards, link} = k
  const other = k.lang==='en' ? 'es' : 'en'
  return `<footer><div class="wrap">
    <div class="footer-nav">
      <div><a href="${k.P('home')}" class="logo" aria-label="${L.ui.homeLabel}"><img src="${brand}" width="3664" height="884" alt="TapNoir" loading="lazy"></a><p>${L.ui.footerTag}</p>
        <a class="footer-lang" href="${alt}" hreflang="${LANGS[other].hreflang}" lang="${other}">${icon('globe')}${L.ui.switchLang}</a></div>
      <div><h3>${L.ui.footerProducts}</h3>${cards.map(c=>link(c.file,c.name,'')).join('')}${link(k.P('catalog'),L.ui.compareCards,'')}</div>
      <div><h3>${L.ui.solutions}</h3>${['how','platform','teams','reviews'].map(p=>link(k.P(p),L.ui.nav[p],'')).join('')}</div>
      <div><h3>${L.ui.resources}</h3>${k.btn(L.ui.quote,'','plain')}${link(k.P('blog'),L.ui.nav.blog,'')}${link(k.P('faq'),L.ui.faqs,'')}${link(k.P('how')+'#setup',L.ui.cardSetup,'')}</div>
    </div>
    <div class="bottom"><span>${L.ui.rights}</span><a href="#main">${L.ui.backTop}</a></div>
  </div></footer>`
}
function dialogs(k) {
  const {L, cards, stars, count} = k
  const close = `<button class="close" aria-label="${L.ui.close}" type="button" data-close>${icon('close')}</button>`
  const opt = `<small>${L.ui.qOptional}</small>`
  return `<dialog class="quote" aria-labelledby="quote-title">
    ${close}
    <h2 id="quote-title">${L.ui.qTitle}</h2>
    <div class="quote-product" hidden>
      <img src="${cards[0].img}" alt="" width="1300" height="1000" loading="lazy">
      <div><b></b><p class="rating">${stars('5.0')}<span></span></p></div>
    </div>
    <form id="quote-form">
      <p>${L.ui.qIntro}</p>
      <div class="fields">
        <label>${L.ui.qProduct}<select name="product" required>
          <option value="">${L.ui.qSelect}</option>${cards.map(c=>`<option value="${c.id}" data-img="${c.img}" data-rating="${c.rating}" data-reviews="${count(c.reviews)}">${c.name}</option>`).join('')}
          <option value="mix">${L.ui.qMix}</option><option value="unsure">${L.ui.qUnsure}</option>
        </select>${icon('chevron')}</label>
        <label>${L.ui.qQty}<input name="quantity" type="number" inputmode="numeric" min="1" max="999999" step="1" value="1" required></label>
        <label>${L.ui.qName}<input name="name" autocomplete="name" required maxlength="100" pattern=".*\\S.*"></label>
        <label>${L.ui.qEmail}<input type="email" name="email" autocomplete="email" required maxlength="180"></label>
        <label>${L.ui.qPhone} ${opt}<input type="tel" name="phone" autocomplete="tel" inputmode="tel" maxlength="30" placeholder="${L.ui.qPhonePh}"></label>
        <label>${L.ui.qZip} ${opt}<input name="zip" autocomplete="postal-code" inputmode="numeric" maxlength="10" pattern="\\d{5}(-\\d{4})?" placeholder="${L.ui.qZipPh}"></label>
        <label class="wide">${L.ui.qCompany} ${opt}<input name="company" autocomplete="organization" maxlength="130"></label>
        <label class="wide">${L.ui.qDetails} ${opt}<textarea name="details" rows="3" maxlength="1500" placeholder="${L.ui.qDetailsPh}"></textarea></label>
        <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      </div>
      <button type="submit" class="button">${L.ui.qReview}</button>
    </form>
    <div id="review" hidden>
      <span class="sent-icon" aria-hidden="true" hidden>${icon('check')}</span>
      <p id="review-note"></p>
      <textarea aria-label="${L.ui.qSummary}" readonly rows="8"></textarea>
      <div class="actions"><button class="button" id="submit-request" type="button">${L.ui.qCopy}</button>
      <button class="button plain" type="button" id="edit-request">${L.ui.qEdit}</button></div>
      <p role="status"></p>
    </div>
  </dialog>
  <dialog class="tour" aria-labelledby="tour-title">
    ${close}
    <h2 id="tour-title">${L.ui.tourTitle}</h2>
    <div class="slides" aria-live="polite">
      ${L.ui.tourSteps.map(([title,desc,url,alt],i)=>`<div class="slide"${i?' hidden':''}>
        ${photo(k.loc(url),alt)}<h3>${title}</h3><p>${desc}</p>
      </div>`).join('\n      ')}
    </div>
    <div class="tour-footer">
      <button type="button" class="previous">${L.ui.back}</button>
      <div class="progress">${L.ui.tourSteps.map(([t],i)=>`<button type="button" aria-label="${L.ui.step(i+1,t)}"></button>`).join('')}</div>
      <button type="button" class="button next">${L.ui.next}</button>
    </div>
  </dialog>
  ${cartDrawer(k)}`
}

// Cart drawer and the store data app.js needs (prices here are for display; the server decides the charge).
function cartDrawer(k) {
  const {L, cards, market} = k
  const S = L.shop
  const data = {
    market, currency: markets[market].currency, locale: markets[market].locale, cents: markets[market].cents,
    api: supabaseUrl + '/functions/v1/checkout-tapnoir', key: supabaseKey,
    catalog: '/' + k.P('catalog'),
    products: Object.fromEntries(cards.map(c => [c.id, {product: shop[c.id].product, name: c.name, img: '/' + c.img, page: '/' + c.file,
      max: shop[c.id].max, compare: shop[c.id].compare[market], tiers: shop[c.id].tiers[market]}])),
    t: S.js
  }
  return `<dialog class="cart-drawer" aria-labelledby="cart-title">
    <div class="cart-head">
      <h2 id="cart-title">${S.cart}</h2>
      <button class="close" type="button" data-close aria-label="${S.closeCart}">${icon('close')}</button>
    </div>
    <div class="cart-body" data-cart-body>
      <div class="cart-empty" data-cart-empty>${icon('bag')}<p>${S.empty}</p><a class="button" href="${k.P('catalog')}">${S.browse}</a></div>
      <ul class="cart-lines" data-cart-lines></ul>
    </div>
    <div class="cart-foot" data-cart-foot hidden>
      <div class="cart-row"><span>${S.subtotal}</span><b data-cart-subtotal></b></div>
      <div class="cart-row cart-save" data-cart-save-row hidden><span>${S.saved}</span><b data-cart-save></b></div>
      <div class="cart-row"><span>${S.shipping}</span><b>${S.shippingValue}</b></div>
      <div class="cart-row cart-total"><span>${S.total}</span><b data-cart-total></b></div>
      <p class="cart-notice" data-cart-notice role="alert" hidden></p>
      <button class="button cart-pay" type="button" data-checkout>${icon('lock')}<span>${S.pay}</span></button>
      <p class="cart-fine">${S.fine}</p>
    </div>
  </dialog>
  <script type="application/json" id="shop-data">${JSON.stringify(data).replaceAll('</','<\\/')}</script>`
}

// ---------- Page writer ----------
let pageQuestions = []
// Each page is registered under a key shared by both languages, so hreflang alternates always point to the same content.
function alternatesFor(key, lang) {
  const entry = registry.get(key)
  return entry || {}
}
function page(k, key, {path, name, title, desc, content, image, schema=[], crumbs=null, pageType='WebPage', ogType='website', preload='', imageAlt='', after='', images=[], altPath, published='', modified='', noindex=false}) {
  const {L} = k
  const url = urlOf(path)
  const imageUrl = /^https?:/.test(image) ? image : domain + image
  const org = {'@type':'Organization','@id':domain+'#organization',name:'TapNoir',url:domain,logo:{'@type':'ImageObject',url:domain+brand,width:3664,height:884},description:L.org.description,areaServed:['US','MX']}
  const site = {'@type':'WebSite','@id':domain+'#website',url:domain,name:'TapNoir',publisher:{'@id':org['@id']},inLanguage:['en-US','es']}
  const crumbList = crumbs || [[L.ui.home,urlOf(L.paths.home)],[name,url]]
  const webpage = {'@type':pageType,'@id':url+'#webpage',name:title,description:desc,url,inLanguage:L.htmlLang,isPartOf:{'@id':site['@id']},
    primaryImageOfPage:{'@type':'ImageObject',url:imageUrl},...(key==='home'?{about:{'@id':org['@id']}}:{breadcrumb:{'@id':url+'#breadcrumb'}}),
    ...(published?{datePublished:published,dateModified:modified||published}:{})}
  const breadcrumb = {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:crumbList.map(([n,item],i)=>({'@type':'ListItem',position:i+1,name:plain(n),item}))}
  const faqData = pageQuestions.length ? [{'@type':'FAQPage','@id':url+'#faq',mainEntity:pageQuestions.map(([q,a])=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}))}] : []
  pageQuestions = []
  const graph = [org,site,webpage,...(key==='home'?[]:[breadcrumb]),...schema,...faqData]
  // hreflang: this page plus its counterpart in the other language, with English as x-default.
  const altLang = k.lang==='en'?'es':'en'
  const pair = {[k.lang]:url}
  if (altPath) pair[altLang] = urlOf(altPath)
  const hreflangs = Object.entries(pair).map(([lg,u])=>`<link rel="alternate" hreflang="${LANGS[lg].hreflang}" href="${u}">`).join('\n  ')
  const xdefault = pair.en || url
  const ogAlt = altPath ? `\n  <meta property="og:locale:alternate" content="${LANGS[altLang].ogLocale}">` : ''
  const switchHref = altPath || L.paths.home.replace(k.lang==='en'?'index.html':'es/index.html', altLang==='es'?'es/index.html':'index.html')
  let html = `<!doctype html>
<html lang="${L.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="robots" content="${noindex?'noindex,follow':'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'}">
  <meta name="author" content="TapNoir">
  <meta name="geo.region" content="${L.geo}">
  <link rel="preload" href="assets/inter.woff2" as="font" type="font/woff2" crossorigin>
  <meta name="theme-color" content="#0b0b0c">
  <link rel="canonical" href="${url}">
  ${hreflangs}
  <link rel="alternate" hreflang="x-default" href="${xdefault}">${preload?`
  <link rel="preload" as="image" href="${preload}" fetchpriority="high">`:''}
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="alternate" type="application/rss+xml" title="TapNoir Blog${k.lang==='es'?' (español)':''}" href="${urlOf(L.paths.postDir+'feed.xml')}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="TapNoir">
  <meta property="og:locale" content="${L.ogLocale}">${ogAlt}
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:image:secure_url" content="${imageUrl}">
  <meta property="og:image:type" content="image/${image.split('.').pop()==='png'?'png':image.split('.').pop()==='jpg'?'jpeg':'webp'}">
  <meta property="og:image:width" content="${dims(image)[0]}">
  <meta property="og:image:height" content="${dims(image)[1]}">
  <meta property="og:image:alt" content="${esc(imageAlt||name)}">${published?`
  <meta property="article:published_time" content="${published}">
  <meta property="article:modified_time" content="${modified||published}">`:''}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${imageUrl}">
  <meta name="twitter:image:alt" content="${esc(imageAlt||name)}">
  <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('</','<\\/')}</script>
  <link rel="stylesheet" href="style.css">
  <script defer src="app.js"></script>
</head>
<body data-page="${String(key).split(':')[0]}">
  ${header(k,key,switchHref)}
  <main id="main">
  ${content}
  </main>
  ${footer(k,switchHref)}
  ${after}
  ${dialogs(k)}
</body>
</html>\n`
  // Internal links written as "@key" (in guides and articles) resolve to this language's page.
  html = html.replace(/href="@([\w-]+)(?::([\w-]+))?(#[\w-]*)?"/g,(m,a,b,hash='')=>`href="${resolveKey(k,a,b)}${hash}"`)
  // Paths are written from the site root; prefix ../ for pages inside folders.
  const depth = path.split('/').length - 1
  if (depth) html = html.replace(/(\s(?:href|src|data-img)=")(?!https?:|#|\/|mailto:|tel:|data:)([^"]+)"/g,(m,a,b)=>`${a}${'../'.repeat(depth)}${b}"`)
  mkdirSync(dirname(path),{recursive:true})
  writeFileSync(path,html)
  // Sitemap data: content images found in <main> (header, footer and dialogs are shared site chrome) plus the
  // page's social image, the last-modified date, and the section the URL belongs to.
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'))
  const found = [...main.matchAll(/(?:src|data-img)="(?:\.\.\/)*((?:images|assets)\/[^"#?]+\.(?:webp|png|jpe?g))"/g)].map(m=>m[1])
  // Blog thumbnails belong to their own article, so listings and site pages do not repeat them.
  const section = key.startsWith('post:') || key.startsWith('blog') ? 'blog' : 'pages'
  const ownImages = section === 'blog' ? [] : found.filter(i=>!i.startsWith('images/blog/'))
  const listing = section === 'blog' && !key.startsWith('post:')
  const pageImages = [...new Set([image,...(listing?[]:images),...ownImages].filter(i=>i && !/^https?:/.test(i) && !/logo|icono|favicon/i.test(i)))]
  const lastmod = modified || stamp(`page:${path}`, html)
  const entry = registry.get(key) || {}
  entry[k.lang] = {path,url,images:pageImages,lastmod,section,key,noindex}
  registry.set(key,entry)
}
function resolveKey(k, a, b) {
  if (a === 'post') { const p = posts.find(x=>x.id===b); if (!p) throw new Error('Unknown post link @post:'+b); return postPath(k.L,p) }
  if (a === 'category') return catPath(k.L,b)
  if (!k.L.paths[a]) throw new Error('Unknown page link @'+a)
  return k.L.paths[a]
}

// ---------- Building blocks ----------
const sectionHead = (title,desc='')=>`<div class="section-title">
    <h2>${title}</h2>${desc?`<p class="lead">${desc}</p>`:''}
  </div>`
const closing = (k,title,copy,type='')=>`<section class="wrap closing reveal">
    <h2>${title||k.L.ui.closingTitle}</h2><p>${copy||k.L.ui.closingCopy}</p>${k.btn(k.L.ui.quote,type)}
  </section>`
const benefits = (k) => `<section class="benefits wrap" aria-label="${k.L.ui.keyBenefits}">${k.L.ui.benefits.map(([i,title,desc])=>`
    <div>${icon(i)}<div><h2>${title}</h2><p>${desc}</p></div></div>`).join('')}
  </section>`
const productCard = (k,c,h=3,eager=false) => `<article class="pcard">
        <a class="pcard-media" href="${c.file}" tabindex="-1" aria-hidden="true">
          <span class="badge">${icon('truck')}${k.L.ui.freeShipping}</span>
          ${photo(c.img,c.alt,'',eager)}
        </a>
        <div class="pcard-body">
          <h${h}><a href="${c.file}">${c.name}</a></h${h}>
          ${k.rating(c)}
          <p class="pcard-price"><span>${k.L.shop.from}</span> <b>${k.price(fromPrice(c.id,k.market))}</b> <small>${k.cur}</small> <s aria-label="${k.L.shop.regular}">${k.price(shop[c.id].compare[k.market])}</s></p>
          <p>${c.card}</p>
          <a class="button pill" href="${c.file}" aria-label="${esc(k.L.ui.viewProductLabel(c.name))}">${k.L.ui.viewProduct}${icon('arrow')}</a>
        </div>
      </article>`
const collection = (k,catalog=false)=>`<section class="wrap collection ${catalog?'in-catalog':'block reveal'}" aria-label="${k.L.ui.collection}">
    ${catalog?'':sectionHead(k.L.ui.findCard,k.L.ui.findCardLead)}
    <div class="collection-grid">${k.cards.map(c=>productCard(k,c,catalog?2:3)).join('')}
    </div>
    ${catalog?'':`<div class="center">${k.link(k.P('catalog')+'#compare',k.L.ui.compareAll,'button outline')}</div>`}
  </section>`
const ratingBand = k => `<section class="rating-band reveal" aria-labelledby="ratings-title">
    <div class="wrap">
      <div class="rating-total">
        <h2 id="ratings-title"><span>${averageRating}</span> ${k.L.ui.outOf5}</h2>
        ${k.stars(averageRating)}
        <p>${k.L.ui.avgRating(k.count(totalReviews))}</p>
      </div>
      <ul class="rating-list">${k.cards.map(c=>`
        <li><a href="${c.file}#reviews"><img src="${c.img}" alt="" width="1300" height="1000" loading="lazy" decoding="async"><span><b>${c.name}</b>${k.rating(c,'rating light')}</span>${icon('right')}</a></li>`).join('')}
      </ul>
    </div>
  </section>`
function platform(k,full=false) {
  const {L} = k
  return `<section class="wrap split block ruled reveal platform" id="tour">
    <div>
      ${sectionHead(full?L.ui.closerLook:L.ui.afterTap)}
      <div class="feature-list">${L.features.map(([name,desc],i)=>`
        <div><button type="button" aria-expanded="${!i}" aria-controls="feature-${i}">${name}<span></span></button>
          <p id="feature-${i}"${i?' hidden':''}>${desc}</p>
        </div>`).join('')}
      </div>
      ${full?k.btn():k.link(k.P('platform'),L.ui.explorePlatform)}
    </div>
    <div class="screens">${L.features.map(([, ,file,alt],i)=>`<div${i?' hidden':''}>${photo(k.loc('images/'+file+'-platform.webp'),alt)}</div>`).join('')}</div>
  </section>`
}
const story = ({title,copy,img,alt,action='',flip=false,cls='',id=''})=>`<section${id?` id="${id}"`:''} class="wrap split block ruled reveal story ${flip?'flip':''} ${cls}">
    <div>${sectionHead(title)}<p>${copy}</p>${action}</div>
    <div class="story-img">${photo(img,alt)}</div>
  </section>`
const teamsStory = k => story({title:k.L.ui.teamsTitle,copy:k.L.ui.teamsCopy,img:'assets/team.webp',alt:k.L.ui.teamsAlt,flip:true,action:k.link(k.P('teams'),k.L.ui.exploreTeams)})
const calculator = k => `<section class="wrap split block ruled reveal paper">
    <div>${sectionHead(k.L.ui.calcTitle)}
      <p>${k.L.ui.calcCopy}</p>
    </div>
    <form class="calculator" data-people="${esc(k.L.ui.calcPeopleText('{n}'))}" data-cards="${esc(k.L.ui.calcCardsText('{n}'))}">
      <label class="slider"><span>${k.L.ui.calcPeople} <output name="peopleOut" aria-hidden="true">25</output></span>
        <input type="range" name="people" min="1" max="500" step="1" value="25" aria-valuetext="${esc(k.L.ui.calcPeopleText(25))}"></label>
      <label class="slider"><span>${k.L.ui.calcCards} <output name="cardsOut" aria-hidden="true">200</output></span>
        <input type="range" name="cards" min="50" max="1000" step="25" value="200" aria-valuetext="${esc(k.L.ui.calcCardsText(200))}"></label>
      <div><output name="total" aria-live="polite">${k.count(5000)}</output><span>${k.L.ui.calcResult}</span></div>
      <p>${k.L.ui.calcNote}</p>
    </form>
  </section>`
const faq = (k,keys,full=false,title='')=>{
  const qs = keys.map(key=>k.L.questions[key])
  pageQuestions.push(...qs)
  return `<section class="wrap block ruled faq reveal" id="faq">
    <div>${full?sectionHead(k.L.ui.support):sectionHead(title||k.L.ui.commonQuestions)}${full?'':k.link(k.P('faq'),k.L.ui.seeAllFaqs)}</div>
    <div>${qs.map(([q,a])=>`<details><summary>${q}<span></span></summary><p>${a}</p></details>`).join('\n      ')}</div>
  </section>`
}
const guide = (g)=>`<section class="wrap block ruled guide reveal" id="guide">
    <div class="guide-head">${sectionHead(g.title)}<p class="lead">${g.lead}</p></div>
    <div class="guide-grid">${g.items.map(([h,p])=>`<article><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
  </section>`
const intro = (title,copy,actions='',media='')=>`<section class="wrap intro ${media?'split':'centered'}">
    <div><h1>${title}</h1><p class="lead">${copy}</p>${actions?`<div class="actions">${actions}</div>`:''}</div>
    ${media}
  </section>`
const visual=(img,alt,cls='')=>`<div class="intro-art ${cls}">${photo(img,alt,'',true)}</div>`
const steps = (title,items,id='setup')=>`<section id="${id}" class="wrap block ruled reveal">
    ${sectionHead(title)}
    <div class="steps">${items.map(([i,h,p])=>`<div>${icon(i)}<h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
  </section>`
const crumbsNav = (k,items) => `<nav class="crumbs wrap" aria-label="${k.L.ui.breadcrumb}"><ol>
    ${items.map(([label,href],i)=>i===items.length-1?`<li aria-current="page">${label}</li>`:`<li><a href="${href}">${label}</a></li>`).join('')}
  </ol></nav>`

// ---------- Site pages ----------
// Purchase box on product pages. app.js reads data-buy and keeps price, tier and total in sync.
function buyBox(k, card) {
  const {L, market, price, cur} = k
  const S = L.shop, item = shop[card.id], tiers = item.tiers[market], compare = item.compare[market]
  const pct = p => Math.round((1 - p / compare) * 100)
  const ranges = tiers.map(([min, p], i) => ({min, p, max: tiers[i + 1] ? tiers[i + 1][0] - 1 : null}))
  const team = item.quoteFrom <= 10
  return `<div class="buybox" data-buy="${card.id}">
        <div class="price-row">
          <b class="price" data-price>${price(ranges[0].p)}</b><span class="price-note" data-price-note>${cur}</span>
          <s class="price-compare" aria-label="${S.regular}">${price(compare)}</s><span class="price-save" data-save>${S.save(pct(ranges[0].p))}</span>
        </div>
        <fieldset class="tiers">
          <legend>${S.choosePack}</legend>
          <div class="tier-grid${team ? '' : ' four'}">${ranges.map((r, i) => `
            <label class="tier${r.min === 2 ? ' rec' : ''}">
              <input type="radio" name="tier-${card.id}" value="${r.min}"${i ? '' : ' checked'}>
              ${r.min === 2 ? `<span class="tag">${S.recommended}</span>` : ''}
              <span class="tier-name">${S.tier(r.min, r.max)}</span>
              <span class="tier-price"><b>${price(r.p)}</b>${r.min > 1 ? ` ${S.each}` : ''}</span>
              ${r.p < compare ? `<span class="tier-save">${S.save(pct(r.p))}</span>` : ''}
            </label>`).join('')}${team ? `
            <button class="tier team" type="button" data-quote="${card.id}" data-qty="10">
              <span class="tier-name">${S.teamTier}</span>
              <span class="tier-price">${S.teamNote}</span>
              <span class="tier-save">${L.ui.quote}${icon('arrow')}</span>
            </button>` : ''}
          </div>
          ${team ? '' : `<button class="link big-quote" type="button" data-quote="${card.id}" data-qty="${item.quoteFrom}">${S.bigQuote(item.quoteFrom - 1)}</button>`}
        </fieldset>
        <div class="qty-row">
          <span class="qty-label" id="qty-${card.id}">${S.qty}</span>
          <div class="stepper">
            <button type="button" data-step="-1" aria-label="−1" disabled>−</button>
            <input type="number" inputmode="numeric" min="1" max="${item.max}" value="1" data-qty aria-labelledby="qty-${card.id}">
            <button type="button" data-step="1" aria-label="+1">+</button>
          </div>
          <p class="qty-total">${S.total} <b data-total>${price(ranges[0].p)}</b> <small>${cur}</small></p>
        </div>
        <div class="upload">
          <label class="upload-pick">
            <input type="file" data-logo accept=".png,.jpg,.jpeg,.webp,.gif,.svg,.pdf,.ai,.eps,image/png,image/jpeg,image/webp,image/gif,image/svg+xml,application/pdf,application/postscript">
            ${icon('upload')}<span class="upload-text"><b data-logo-name>${S.uploadTitle}</b><small>${S.uploadHint}</small></span>
          </label>
          <button class="link upload-clear" type="button" data-logo-clear hidden>${S.uploadRemove}</button>
        </div>${card.id === 'google' ? `
        <label class="review-field"><span>${S.reviewLabel} <small>${S.optional}</small></span>
          <input type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://g.page/r/…" data-review>
          <small>${S.reviewHint}</small>
        </label>` : ''}
        <p class="buy-error" data-buy-error role="alert" hidden></p>
        <button class="button buy-button" type="button" data-add>${icon('bag')}${S.addToCart}</button>
        <p class="buy-secure">${icon('lock')}${S.secure} <span aria-hidden="true">·</span> ${S.shipLine}</p>
      </div>`
}

// Product offers for Google: price range, currency, stock and free shipping to this market's country.
function productOffers(k, card, url) {
  const m = markets[k.market], prices = shop[card.id].tiers[k.market].map(([, p]) => p)
  return {'@type':'AggregateOffer', url, priceCurrency:m.currency, lowPrice:Math.min(...prices).toFixed(2), highPrice:Math.max(...prices).toFixed(2),
    offerCount:prices.length, availability:'https://schema.org/InStock', itemCondition:'https://schema.org/NewCondition', seller:{'@id':domain+'#organization'},
    shippingDetails:{'@type':'OfferShippingDetails', shippingRate:{'@type':'MonetaryAmount', value:0, currency:m.currency},
      shippingDestination:{'@type':'DefinedRegion', addressCountry:m.country}}}
}

// Order confirmation page (Stripe returns here). Not indexed and not in the sitemap.
function successPage(k, other) {
  const {L} = k
  const S = L.shop.success
  const content = `<section class="wrap order-done" data-order-success>
    <div class="order-card">
      <span class="order-icon" aria-hidden="true">${icon('check')}</span>
      <div data-state="paid"><h1>${S.paidTitle}</h1><p class="lead">${S.paidCopy}</p></div>
      <div data-state="pending" hidden><h1>${S.pendingTitle}</h1><p class="lead">${S.pendingCopy}</p></div>
      <div data-state="open" hidden><h1>${S.openTitle}</h1><p class="lead">${S.openCopy}</p><p><button class="button" type="button" data-cart-open>${S.backToCart}</button></p></div>
      <p class="order-number" data-order-line hidden>${S.order}: <b data-order-number></b></p>
      <div class="order-next" data-state-group="done">
        <h2>${S.next}</h2>
        <ol>${S.steps.map(([t, p]) => `<li><b>${t}</b><span>${p}</span></li>`).join('')}</ol>
      </div>
      <div class="actions">${k.link(k.P('home'), S.keep, 'button outline')}${k.btn(L.ui.quote, '', 'plain')}</div>
    </div>
  </section>`
  page(k, 'success', {path: L.shop.successPath, altPath: other.shop.successPath, name: S.name, title: S.title, desc: S.meta, content,
    image: k.cards[0].img, noindex: true})
}

function buildSite(L) {
  const k = kit(L)
  const other = L.lang==='en' ? es : en
  const alt = key => other.paths[key]
  const {cards, count, P} = k
  const scene = `<div class="art" role="img" aria-label="${L.ui.sceneAlt}">
      <div class="composition"><span class="face white">${photo('assets/nfccard.webp','','',true)}</span><span class="face black">${photo('assets/nfccard.webp','','',true)}</span><span class="device">${photo(k.loc('images/digitalprof.webp'),'','',true)}</span></div>
    </div>`
  const home = `<section class="wrap hero">
    <div class="hero-copy">
      <h1>${L.ui.heroTitle}</h1>
      <p class="lead">${L.ui.heroLead}</p>
      <div class="actions">${k.link(P('catalog'),L.ui.exploreCards,'button')}${k.tour}</div>
      ${k.devices}
      <a class="rating hero-rating" href="#ratings-title">${k.stars(averageRating)}<b>${averageRating}</b><span>${L.ui.fromReviews(count(totalReviews))}</span></a>
    </div>
    ${scene}
  </section>
  ${benefits(k)}`
  const itemList = name => ({'@type':'ItemList',name,itemListElement:cards.map((c,i)=>({'@type':'ListItem',position:i+1,url:urlOf(c.file),name:c.name}))})
  const pg = L.pages

  page(k,'home',{path:P('home'),altPath:alt('home'),name:pg.home.name,title:pg.home.title,desc:pg.home.meta(averageRating,count(totalReviews)),
    content:home+collection(k)+ratingBand(k)+guide(L.guides.home)+platform(k)+teamsStory(k)+calculator(k)+faq(k,['nfc','digital','iphone','app','battery','monthly','teams','cost'],false,pg.home.faqTitle)+latestPosts(k)+closing(k),
    image:cards[0].img,schema:[itemList(pg.home.listName)],preload:'assets/nfccard.webp',imageAlt:pg.home.imageAlt})

  const compare = `<section class="wrap block ruled compare reveal" id="compare">
    ${sectionHead(L.ui.compareTitle)}
    <table aria-label="${L.ui.compareLabel}">
      <thead><tr><th scope="col">${L.ui.feature}</th>${cards.map(c=>`<th scope="col"><a href="${c.file}">${c.short.charAt(0).toUpperCase()+c.short.slice(1)}</a></th>`).join('')}</tr></thead>
      <tbody>${[[L.ui.customerRating,...cards.map(c=>`${c.rating} ★ <small>(${count(c.reviews)})</small>`)],...L.ui.compareRows]
        .map(([n,...v])=>`<tr><th scope="row">${n}</th>${v.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
  </section>`
  page(k,'catalog',{path:P('catalog'),altPath:alt('catalog'),name:pg.catalog.name,title:pg.catalog.title,desc:pg.catalog.meta(averageRating),
    content:intro(pg.catalog.h1,pg.catalog.lead)+collection(k,true)+ratingBand(k)+compare+faq(k,['metal','metalnfc','google','design','monthly','shipping','cost'],false,pg.catalog.faqTitle)+closing(k,pg.catalog.closingTitle,pg.catalog.closingCopy,'unsure'),
    image:cards[0].img,schema:[itemList(pg.catalog.listName)],pageType:'CollectionPage',preload:cards[0].img})

  // Product pages
  const keysFor = {classic:['iphone','app','update','battery','design','monthly','shipping','metal'],metal:['metalnfc','metal','iphone','update','design','monthly','shipping','teams'],google:['allowed','google','login','location','iphone','battery','shipping']}
  const otherCard = {classic:'metal',metal:'classic',google:'classic'}
  for (const card of cards) {
    const d = L.product[card.id]
    const shots = d.gallery.map(([n,a])=>[k.src(n),a])
    const isGoogle = card.id==='google'
    const multi = shots.length>1
    const gallery = `<div class="gallery" data-gallery>
      <div class="stage">
        <span class="badge">${icon('truck')}${L.ui.freeShipping}</span>
        <div class="track" tabindex="0" role="region" aria-label="${esc(card.name)} ${L.ui.images}${multi?L.ui.swipe:''}">${shots.map(([url,a],i)=>`
          <figure class="shot">${photo(url,a,'',!i)}</figure>`).join('')}
        </div>${multi?`
        <button class="g-arrow g-prev" type="button" aria-label="${L.ui.prevImage}">${icon('left')}</button>
        <button class="g-arrow g-next" type="button" aria-label="${L.ui.nextImage}">${icon('right')}</button>
        <span class="g-count" aria-hidden="true"><b>1</b> / ${shots.length}</span>`:''}
      </div>${multi?`
      <div class="thumbs" role="group" aria-label="${L.ui.chooseImage}">${shots.map(([url,a],i)=>`
        <button type="button" aria-label="${esc(L.ui.imageOf(i+1,shots.length,a))}"${i?'':' aria-current="true"'}><img src="${url}" alt="" width="1300" height="1000" loading="lazy" decoding="async"></button>`).join('')}
      </div>`:''}
    </div>`
    const oc = cards.find(c=>c.id===otherCard[card.id])
    const hero = `${crumbsNav(k,[[L.ui.home,P('home')],[L.ui.productsCrumb,P('catalog')],[card.name]])}
  <section class="wrap product-hero">
    ${gallery}
    <div class="buy">
      <p class="ship-line">${icon('truck')}${L.ui.freeShippingUS}</p>
      <h1>${d.h1}</h1>
      <a class="rating big" href="#reviews">${k.stars(card.rating)}<b>${card.rating}/5</b><span>· ${count(card.reviews)} ${L.ui.customerReviews}</span></a>
      <p class="lead">${d.lead}</p>
      ${buyBox(k,card)}
      <div class="buy-actions">${k.tour}</div>
      <ul class="checks">${d.highlights.map(([a,b])=>`<li>${icon('check')}<span>${a} <b>${b}</b></span></li>`).join('')}</ul>
      <ul class="trust">
        <li>${icon('truck')}${L.ui.freeShippingUS}</li>
        <li>${icon('bolt')}${L.ui.setupReady}</li>
        <li>${icon('shield')}${L.ui.noApps}</li>
      </ul>
      <div class="ideal">
        <h2>${L.ui.idealFor}</h2>
        <ul>${d.ideal.map(x=>`<li>${x}</li>`).join('')}</ul>
        ${k.link(oc.file,d.other+icon('arrow'),'arrow-link')}
      </div>
      <div class="accordion">
        <details open><summary><h2>${L.ui.included}</h2><span></span></summary>
          <div class="acc-body">
            <ul class="included">${d.included.map(([t,p])=>`<li>${icon('check')}<div><b>${t}</b><p>${p}</p></div></li>`).join('')}</ul>
            ${d.notes.map(n=>`<p class="note">${n}</p>`).join('')}
          </div>
        </details>
        <details><summary><h2>${L.ui.shipping}</h2><span></span></summary>
          <div class="acc-body"><p>${L.product.shippingText}</p></div>
        </details>
        <details><summary><h2>${L.ui.personalization}</h2><span></span></summary>
          <div class="acc-body"><p>${d.personalize||L.product.personalizeText}</p>
            <ol class="timeline">${L.product.timeline.map(([t,p])=>`<li><b>${t}</b><small>${p}</small></li>`).join('')}</ol>
          </div>
        </details>
      </div>
      ${k.devices}
    </div>
  </section>`
    const reviewBand = `<section class="rating-band product-reviews reveal" id="reviews" aria-labelledby="reviews-title">
    <div class="wrap">
      <div class="rating-total">
        <h2 id="reviews-title"><span>${card.rating}</span> ${L.ui.outOf5}</h2>
        ${k.stars(card.rating)}
        <p>${L.ui.basedOn(count(card.reviews),card.name)}</p>
      </div>
      <div class="review-cta">
        <h3>${L.ui.joinTitle(count(card.reviews))}</h3>
        <p>${L.ui.joinCopy}</p>
        ${k.btn(L.ui.quote,card.id,'light')}
      </div>
    </div>
  </section>`
    const related = `<section class="wrap block related reveal" aria-labelledby="related-title">
    ${sectionHead(`<span id="related-title">${L.ui.alsoLike}</span>`)}
    <div class="related-grid">${cards.filter(c=>c!==card).map(c=>productCard(k,c,3)).join('')}</div>
  </section>`
    const buyBar = `<div class="buy-bar" role="region" aria-label="${L.shop.addToCart}" inert>
    <img src="${card.img}" alt="" width="1300" height="1000" loading="lazy" decoding="async">
    <div><b>${card.name}</b><p class="buy-bar-price"><span>${L.shop.from}</span> <b>${k.price(fromPrice(card.id,k.market))}</b> <small>${k.cur}</small></p></div>
    <button class="button" type="button" data-buy-add="${card.id}">${icon('bag')}${L.shop.addToCart}</button>
  </div>`
    const faqTitle = L.ui.faqTitle(isGoogle,card.short)
    const gs = pg.googleSteps
    const content = isGoogle
      ? steps(gs.title,gs.steps)+guide(L.guides.google)+reviewBand+related+faq(k,keysFor.google,false,faqTitle)+relatedPosts(k,'google')+closing(k,gs.closingTitle,gs.closingCopy,'google')
      : story({title:d.heading,copy:d.text,img:card.id==='metal'?k.src('product6metal'):'assets/tap.webp',alt:L.ui.sharingAlt(card.material),action:k.tour})+
        guide(L.guides[card.id])+platform(k)+reviewBand+related+faq(k,keysFor[card.id],false,faqTitle)+relatedPosts(k,card.id)+closing(k,L.ui.makeIt,L.ui.makeItCopy,card.id)
    const url = urlOf(card.file)
    const product = {'@type':'Product','@id':url+'#product',name:d.h1,alternateName:card.name,description:d.meta,
      image:shots.map(([u])=>domain+u),brand:{'@type':'Brand',name:'TapNoir'},manufacturer:{'@id':domain+'#organization'},
      sku:'TN-'+card.id.toUpperCase(),category:isGoogle?L.org.reviewCategory:L.org.productCategory,url,inLanguage:L.htmlLang,
      ...(isGoogle?{}:{material:card.material}),...(card.id==='metal'?{color:L.org.color}:{}),
      aggregateRating:{'@type':'AggregateRating',ratingValue:card.rating,reviewCount:card.reviews,bestRating:'5',worstRating:'1'},
      offers:productOffers(k,card,url),
      additionalProperty:L.org.props.map(([n,v])=>({'@type':'PropertyValue',name:n,value:v}))}
    page(k,card.id,{path:card.file,altPath:alt(card.id),name:card.name,title:d.title,desc:d.meta,content:hero+content,image:shots[0][0],
      crumbs:[[L.ui.home,urlOf(P('home'))],[L.ui.productsCrumb,urlOf(P('catalog'))],[card.name,url]],
      schema:[product],ogType:'product',preload:shots[0][0],imageAlt:shots[0][1],after:buyBar,images:shots.map(([u])=>u)})
  }

  const h = pg.how
  page(k,'how',{path:P('how'),altPath:alt('how'),name:h.name,title:h.title,desc:h.meta,image:'assets/paso4.webp',imageAlt:h.visualAlt,
    content:intro(h.h1,h.lead,k.tour+k.link(P('catalog'),L.ui.exploreCards),visual('assets/paso4.webp',h.visualAlt))+steps(h.stepsTitle,h.steps,'sharing')+
      story({id:'setup',title:h.storyTitle,copy:h.storyCopy,img:'assets/paso3.webp',alt:h.storyAlt,flip:true,action:k.btn(),cls:'setup'})+
      faq(k,['nfc','iphone','app','scan','battery','secure','capture'],false,h.faqTitle)+relatedPosts(k,'how')+closing(k)})

  const pf = pg.platform
  page(k,'platform',{path:P('platform'),altPath:alt('platform'),name:pf.name,title:pf.title,desc:pf.meta,image:k.loc('images/analytics-platform.webp'),imageAlt:pf.visualAlt,
    content:intro(pf.h1,pf.lead,k.link('#tour',pf.explore,'button')+k.link(P('teams'),L.ui.nav.teams),visual(k.loc('images/analytics-platform.webp'),pf.visualAlt))+platform(k,true)+
      story({title:pf.storyTitle,copy:pf.storyCopy,img:k.loc('images/leads-platform.webp'),alt:pf.storyAlt,flip:true,action:k.tour})+
      faq(k,['stats','capture','update','secure','monthly','teams'],false,pf.faqTitle)+relatedPosts(k,'platform')+closing(k,pf.closingTitle,pf.closingCopy)})

  const t = pg.teams
  page(k,'teams',{path:P('teams'),altPath:alt('teams'),name:t.name,title:t.title,desc:t.meta,image:'assets/team2.webp',imageAlt:t.visualAlt,
    content:intro(t.h1,t.lead,k.btn(L.ui.teamQuote)+k.link(P('platform'),t.seePlatform),visual('assets/team2.webp',t.visualAlt))+steps(t.stepsTitle,t.steps)+teamsStory(k)+calculator(k)+
      faq(k,['teams','design','update','monthly','shipping','cost'],false,t.faqTitle)+relatedPosts(k,'teams')+closing(k,t.closingTitle,t.closingCopy)})

  const r = pg.reviews
  const gimg = k.src('google-nfc2')
  page(k,'reviews',{path:P('reviews'),altPath:alt('reviews'),name:r.name,title:r.title,desc:r.meta,image:gimg,imageAlt:r.visualAlt,
    content:intro(r.h1,r.lead,k.link(P('google'),r.viewCard,'button')+k.btn(L.ui.quote,'google','plain'),visual(gimg,r.visualAlt,'review-art'))+steps(r.stepsTitle,r.steps)+
      `<section class="wrap block ruled review-script reveal">
    <blockquote>${r.script}</blockquote>
    <p>${r.scriptNote}</p>
  </section>`+faq(k,['allowed','login','location','google','iphone'],false,r.faqTitle)+relatedPosts(k,'reviews')+closing(k,pg.googleSteps.closingTitle,pg.googleSteps.closingCopy,'google')})

  const f = pg.faq
  page(k,'faq',{path:P('faq'),altPath:alt('faq'),name:f.name,title:f.title,desc:f.meta,image:cards[0].img,
    content:intro(f.h1,f.lead)+faq(k,Object.keys(L.questions),true)+closing(k)})

  successPage(k, other)
  buildBlog(k)
}

// ---------- Blog ----------
const articleCache = {}
function loadArticles(k) {
  if (articleCache[k.lang]) return articleCache[k.lang]
  const list = []
  for (const p of posts) {
    const file = `content/blog/${k.lang}/${p.id}.md`
    if (!existsSync(file)) continue
    let ctaKeys = []
    const source = readFileSync(file,'utf8')
    const parsed = parseArticle(source,{
      resolve:key=>{ const [a,b] = key.split(':'); return resolveKey(k,a,b) },
      cta:prod=>{ ctaKeys.push(prod||p.product); return `@@CTA:${prod||p.product}@@` }
    })
    if (!parsed.meta.title || !parsed.meta.description) throw new Error(`${file}: title and description are required`)
    const words = parsed.words
    const published = p.date
    const declared = parsed.meta.updated || published
    // An edited article gets today's date automatically; front matter "updated:" can set it explicitly.
    const modified = later(declared, stamp(`src:${file}`, source, declared))
    list.push({...p, ...parsed, file, words, modified, minutes:Math.max(3,Math.round(words/220)),
      img:existsSync(`images/blog/${p.id}.webp`)?k.loc(`images/blog/${p.id}.webp`):k.cards.find(c=>c.id===(p.product==='google'?'google':p.product==='metal'?'metal':'classic')).img,
      path:postPath(k.L,p)})
  }
  articleCache[k.lang] = list
  return list
}
const fmtDate = (k,d) => new Intl.DateTimeFormat(k.L.numberLocale,{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'))
const postCard = (k,a,h=3,big=false) => `<article class="post-card${big?' featured':''}" data-cat="${a.cat}" data-text="${esc((plain(a.meta.title)+' '+plain(a.meta.description)).toLowerCase())}">
      <a class="post-media" href="${a.path}" tabindex="-1" aria-hidden="true">${photo(a.img,'','',big)}</a>
      <div class="post-body">
        <p class="post-meta"><a class="post-cat" href="${catPath(k.L,a.cat)}">${categories[a.cat][k.lang]}</a><span>${icon('clock')}${k.L.blog.minRead(a.minutes)}</span></p>
        <h${h}><a href="${a.path}">${a.meta.title}</a></h${h}>
        <p>${a.meta.description}</p>
        ${big?`<a class="button pill" href="${a.path}">${k.L.blog.readMore}${icon('arrow')}</a>`:`<time datetime="${a.date}">${fmtDate(k,a.date)}</time>`}
      </div>
    </article>`
// Pages that link to related reading, chosen by product or topic.
const topicFor = {classic:['cards','nfc'],metal:['cards','debates'],google:['reviews'],how:['nfc'],platform:['networking'],teams:['networking','eco'],reviews:['reviews','debates']}
function relatedPosts(k, topic) {
  const list = loadArticles(k)
  if (!list.length) return ''
  const cats = topicFor[topic]||[]
  const picks = list.filter(a=>a.product===topic || (topic==='google'&&a.cat==='reviews')).concat(list.filter(a=>cats.includes(a.cat))).filter((a,i,arr)=>arr.indexOf(a)===i).slice(0,3)
  if (!picks.length) return ''
  return `<section class="wrap block ruled post-strip reveal" aria-labelledby="reading-${topic}">
    <div class="strip-head">${sectionHead(`<span id="reading-${topic}">${k.L.blog.related}</span>`)}${k.link(k.P('blog'),k.L.blog.back)}</div>
    <div class="post-grid">${picks.map(a=>postCard(k,a,3)).join('')}</div>
  </section>`
}
function latestPosts(k) {
  const list = loadArticles(k)
  if (!list.length) return ''
  const picks = [...list].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3)
  return `<section class="wrap block ruled post-strip reveal" aria-labelledby="latest-posts">
    <div class="strip-head">${sectionHead(`<span id="latest-posts">${k.L.blog.h1}</span>`)}${k.link(k.P('blog'),k.L.blog.back)}</div>
    <div class="post-grid">${picks.map(a=>postCard(k,a,3)).join('')}</div>
  </section>`
}
function ctaBlock(k, prod, variant='inline') {
  const B = k.L.blog
  const [name,copy] = B.ctaCopy[prod]
  const target = prod==='teams'?k.P('teams'):prod==='platform'?k.P('platform'):k.P(prod)
  const card = k.cards.find(c=>c.id===prod)
  const img = card ? card.img : prod==='teams' ? 'assets/team.webp' : k.loc('images/analytics-platform.webp')
  return `<aside class="post-cta ${variant}">
      <a class="post-cta-img" href="${target}" tabindex="-1" aria-hidden="true">${photo(img,'')}</a>
      <div>
        <p class="post-cta-kicker">${B.ctaKicker}</p>
        <p class="post-cta-name">${name}</p>
        ${card?k.rating(card):''}
        <p>${copy}</p>
        <a class="button" href="${target}">${B.ctaButton[prod]}${icon('arrow')}</a>
      </div>
    </aside>`
}
function buildBlog(k) {
  const {L} = k
  const B = L.blog
  const otherL = k.lang==='en' ? es : en
  const list = loadArticles(k)
  if (!list.length) return
  const sorted = [...list].sort((a,b)=>b.date.localeCompare(a.date))
  const blogUrl = urlOf(k.P('blog'))
  const blogCrumbs = [[L.ui.home,urlOf(k.P('home'))],[B.blogCrumb,blogUrl]]
  const chips = cat => `<div class="chips" role="group" aria-label="${B.categoryLabel}">
      <a class="chip" href="${k.P('blog')}"${cat?'':' aria-current="page"'} data-filter="">${B.all}</a>
      ${Object.keys(categories).map(c=>`<a class="chip" href="${catPath(L,c)}" data-filter="${c}"${cat===c?' aria-current="page"':''}>${categories[c][k.lang]}</a>`).join('\n      ')}
    </div>`
  const listing = (items,cat='') => `<section class="wrap blog-head">
    <h1>${cat?categories[cat][k.lang]:B.h1}</h1>
    <p class="lead">${cat?categories[cat].desc[k.lang]:B.lead}</p>
    <div class="blog-tools">
      <label class="search">${icon('search')}<span class="sr-only">${B.search}</span><input type="search" placeholder="${B.searchPh}" data-blog-search autocomplete="off"></label>
      ${chips(cat)}
    </div>
  </section>
  <section class="wrap blog-list" aria-live="polite">
    ${cat?'':postCard(k,items[0],2,true)}
    <p class="result-count" data-count="${esc(B.results('{n}'))}">${B.results(items.length)}</p>
    <div class="post-grid">${(cat?items:items.slice(1)).map(a=>postCard(k,a,2)).join('')}</div>
    <p class="no-results" hidden>${B.noResults}</p>
  </section>
  ${closing(k)}`
  const itemList = items => ({'@type':'ItemList',name:B.listName,itemListElement:items.map((a,i)=>({'@type':'ListItem',position:i+1,url:urlOf(a.path),name:plain(a.meta.title)}))})
  const blogSchema = {'@type':'Blog','@id':blogUrl+'#blog',name:B.h1,description:B.meta,url:blogUrl,inLanguage:L.htmlLang,publisher:{'@id':domain+'#organization'}}
  page(k,'blog',{path:k.P('blog'),altPath:otherL.paths.blog,name:B.name,title:B.title,desc:B.meta,content:listing(sorted),image:sorted[0].img,
    crumbs:blogCrumbs,pageType:'CollectionPage',schema:[blogSchema,itemList(sorted)],images:sorted.map(a=>a.img)})
  for (const cat of Object.keys(categories)) {
    const items = sorted.filter(a=>a.cat===cat)
    if (!items.length) continue
    const path = catPath(L,cat)
    const name = categories[cat][k.lang]
    page(k,'blog:cat:'+cat,{path,altPath:catPath(otherL,cat),name,title:`${name} | ${B.name} TapNoir`,desc:categories[cat].desc[k.lang],content:listing(items,cat),image:items[0].img,
      crumbs:[...blogCrumbs,[name,urlOf(path)]],pageType:'CollectionPage',schema:[itemList(items)]})
  }
  const otherArticles = loadArticles(kit(otherL))
  for (const a of list) {
    const url = urlOf(a.path)
    const counterpart = otherArticles.find(x=>x.id===a.id)
    const credit = credits[a.id]
    const related = sorted.filter(x=>x.cat===a.cat && x!==a).concat(sorted.filter(x=>x.cat!==a.cat)).slice(0,3)
    const body = a.html.replace(/@@CTA:(\w+)@@/g,(m,prod)=>ctaBlock(k,prod))
    if (a.faq.length) pageQuestions.push(...a.faq.map(f=>[f.q,f.a]))
    const shareText = encodeURIComponent(plain(a.meta.title))
    const shareUrl = encodeURIComponent(url)
    const content = `${crumbsNav(k,[[L.ui.home,k.P('home')],[B.blogCrumb,k.P('blog')],[categories[a.cat][k.lang],catPath(L,a.cat)],[a.meta.title]])}
  <article class="post" itemscope itemtype="https://schema.org/BlogPosting">
    <header class="wrap post-header">
      <a class="post-cat" href="${catPath(L,a.cat)}">${categories[a.cat][k.lang]}</a>
      <h1 itemprop="headline">${a.meta.title}</h1>
      <p class="lead" itemprop="description">${a.meta.description}</p>
      <p class="post-byline"><span>${B.by} <b itemprop="author">${B.author}</b></span><span>${B.published} <time datetime="${a.date}" itemprop="datePublished">${fmtDate(k,a.date)}</time></span><span>${icon('clock')}${B.minRead(a.minutes)}</span></p>
    </header>
    <figure class="wrap post-hero">
      ${photo(a.img,a.meta.imageAlt||a.meta.title,'',true)}
      ${credit?`<figcaption>${B.photo}: <a href="${esc(credit.landing)}" rel="noopener nofollow" target="_blank">${esc(credit.title||'Untitled')}</a>${credit.creator?` · ${esc(credit.creator)}`:''} · <a href="${esc(credit.license_url)}" rel="noopener nofollow license" target="_blank">${esc(credit.license_label)}</a>${credit.provider?` ${B.via} ${esc(credit.provider)}`:''}</figcaption>`:''}
    </figure>
    <div class="wrap post-layout">
      <aside class="post-aside">
        ${a.toc.length?`<nav class="toc" aria-label="${B.toc}"><p>${B.toc}</p><ol>${a.toc.map(t=>`<li><a href="#${t.id}">${t.text}</a></li>`).join('')}</ol></nav>`:''}
        ${ctaBlock(k,a.product,'side')}
      </aside>
      <div class="post-content" itemprop="articleBody">
        ${body}
        ${a.faq.length?`<section class="post-faq" id="faq"><h2>${B.faqTitle}</h2>${a.faq.map(f=>`<details><summary>${f.q}<span></span></summary><p>${f.a}</p></details>`).join('')}</section>`:''}
        ${ctaBlock(k,a.product,'end')}
        <div class="share">
          <p>${B.share}</p>
          <a href="https://x.com/intent/post?text=${shareText}&amp;url=${shareUrl}" rel="noopener nofollow" target="_blank" aria-label="X">${icon('x')}</a>
          <a href="https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}" rel="noopener nofollow" target="_blank" aria-label="LinkedIn">${icon('linkedin')}</a>
          <a href="https://www.facebook.com/sharer/sharer.php?u=${shareUrl}" rel="noopener nofollow" target="_blank" aria-label="Facebook">${icon('facebook')}</a>
          <a href="mailto:?subject=${shareText}&amp;body=${shareUrl}" aria-label="Email">${icon('mail')}</a>
          <button type="button" data-copy="${url}" data-done="${B.copied}">${icon('link')}<span>${B.copyLink}</span></button>
        </div>
        <div class="author-box"><img src="${favicon}" alt="" width="512" height="512" loading="lazy"><div><p><b>${B.author}</b></p><p>${B.authorBio}</p></div></div>
      </div>
    </div>
  </article>
  <section class="wrap block ruled post-strip reveal" aria-labelledby="related-posts">
    <div class="strip-head">${sectionHead(`<span id="related-posts">${B.related}</span>`)}${k.link(k.P('blog'),B.back)}</div>
    <div class="post-grid">${related.map(r=>postCard(k,r,3)).join('')}</div>
  </section>
  ${closing(k)}`
    const posting = {'@type':'BlogPosting','@id':url+'#article',headline:plain(a.meta.title),description:plain(a.meta.meta||a.meta.description),image:{'@type':'ImageObject',url:domain+a.img,width:dims(a.img)[0],height:dims(a.img)[1]},
      datePublished:a.date,dateModified:a.modified,author:{'@type':'Organization',name:B.author,url:domain},publisher:{'@id':domain+'#organization'},
      mainEntityOfPage:{'@id':url+'#webpage'},isPartOf:{'@id':blogUrl+'#blog'},inLanguage:L.htmlLang,articleSection:categories[a.cat][k.lang],wordCount:a.words,
      ...(a.meta.keywords?{keywords:a.meta.keywords}:{}),...(counterpart?{translationOfWork:undefined}:{})}
    page(k,'post:'+a.id,{path:a.path,altPath:counterpart?counterpart.path:undefined,name:plain(a.meta.title),title:`${a.meta.seoTitle||plain(a.meta.title)} | TapNoir`,desc:plain(a.meta.meta||a.meta.description),
      content,image:a.img,imageAlt:a.meta.imageAlt||plain(a.meta.title),ogType:'article',preload:a.img,published:a.date,modified:a.modified,
      crumbs:[...blogCrumbs,[categories[a.cat][k.lang],urlOf(catPath(L,a.cat))],[plain(a.meta.title),url]],schema:[posting]})
  }
  // RSS feed for each language
  writeFileSync(k.L.paths.postDir+'feed.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(B.h1)}</title>
  <link>${blogUrl}</link>
  <description>${esc(B.meta)}</description>
  <language>${L.htmlLang}</language>
  <atom:link href="${urlOf(k.L.paths.postDir+'feed.xml')}" rel="self" type="application/rss+xml"/>
${sorted.slice(0,30).map(a=>`  <item><title>${esc(plain(a.meta.title))}</title><link>${urlOf(a.path)}</link><guid>${urlOf(a.path)}</guid><pubDate>${new Date(a.date+'T12:00:00Z').toUTCString()}</pubDate><description>${esc(plain(a.meta.description))}</description></item>`).join('\n')}
</channel>
</rss>\n`)
}

// Remove generated blog and Spanish folders first so renamed or deleted pages do not linger.
for (const dir of ['blog','es']) if (existsSync(dir)) rmSync(dir,{recursive:true,force:true})
buildSite(en)
buildSite(es)

// ---------- Sitemaps ----------
// sitemap.xml is an index of four child sitemaps (site pages and blog, per language) so Search Console reports
// indexing for each section separately. Every URL lists its hreflang alternates, its content images and a lastmod
// date that only changes when the page changes.
const entries = [...registry.values()]
const xml = v => String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;')
const imgUrl = img => domain + img.split('/').map(encodeURIComponent).join('/')
const pageOrder = ['home','catalog','classic','metal','google','how','platform','teams','reviews','faq']
const blogWeight = v => v.key==='blog' ? 0 : v.key.startsWith('blog:cat') ? 1 : 2
const rank = e => { const i = pageOrder.indexOf(e.key); return i < 0 ? pageOrder.length : i }
const urlBlock = (entry, v) => `  <url>
    <loc>${xml(v.url)}</loc>
    <lastmod>${v.lastmod}</lastmod>
${Object.entries(entry).map(([l2,alt])=>`    <xhtml:link rel="alternate" hreflang="${LANGS[l2].hreflang}" href="${xml(alt.url)}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${xml((entry.en||v).url)}"/>
${v.images.slice(0,1000).map(img=>`    <image:image><image:loc>${xml(imgUrl(img))}</image:loc></image:image>`).join('\n')}
  </url>`.replace(/\n\n/g,'\n')
const sitemapFiles = []
for (const lang of Object.keys(LANGS)) for (const section of ['pages','blog']) {
  const rows = entries.filter(e=>e[lang]?.section===section && !e[lang].noindex).map(e=>({entry:e,v:e[lang]}))
  if (!rows.length) continue
  rows.sort((a,b)=> section==='pages' ? rank(a.v)-rank(b.v)
    : blogWeight(a.v)-blogWeight(b.v) || b.v.lastmod.localeCompare(a.v.lastmod) || a.v.url.localeCompare(b.v.url))
  const file = `sitemap-${section}-${lang}.xml`
  writeFileSync(file,`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.map(r=>urlBlock(r.entry,r.v)).join('\n')}
</urlset>\n`)
  sitemapFiles.push({file, lastmod:rows.reduce((m,r)=>later(m,r.v.lastmod),''), count:rows.length})
}
writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapFiles.map(f=>`  <sitemap>
    <loc>${domain}${f.file}</loc>
    <lastmod>${f.lastmod}</lastmod>
  </sitemap>`).join('\n')}
</sitemapindex>\n`)
// Drop stored dates for pages that no longer exist, then save.
for (const id of Object.keys(lastmodStore)) if (!lastmodSeen.has(id)) delete lastmodStore[id]
writeFileSync(LASTMOD_FILE, JSON.stringify(Object.fromEntries(Object.entries(lastmodStore).sort()), null, 1)+'\n')
writeFileSync('site.webmanifest',JSON.stringify({name:'TapNoir',short_name:'TapNoir',description:'NFC digital business cards and Google review cards.',start_url:'/',display:'standalone',background_color:'#ffffff',theme_color:'#0b0b0c',icons:[{src:'/favicon-192x192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/'+favicon,sizes:'512x512',type:'image/png',purpose:'any'},{src:'/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,2)+'\n')
writeFileSync('robots.txt',`User-agent: *
Allow: /

Sitemap: ${domain}sitemap.xml\n`)
console.log('Built', entries.reduce((n,e)=>n+Object.keys(e).length,0), 'pages;', sitemapFiles.map(f=>`${f.file} (${f.count})`).join(', '))
