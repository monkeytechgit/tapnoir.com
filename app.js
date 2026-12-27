// Quote requests are saved in the shared Supabase table public.quote_requests (also used by TapLoop),
// tagged platform = 'tapnoir'. The publishable key is meant to be public: row level security only lets it
// insert TapNoir requests (see supabase/migrations/20261227000000_platform_tapnoir.sql). Set quoteEndpoint to '' to turn
// sending off; visitors can then copy their request instead.
const quoteEndpoint = 'https://ejhkjyofrazyxtxkohfo.supabase.co/rest/v1/quote_requests'
const quoteKey = 'sb_publishable_ribBhkoG7aMUFCYPdTz31A_771e34uJ'
// Each request is also emailed to the TapNoir team with EmailJS (template "Nueva solicitud de cotización").
// The EmailJS public key is meant to be public. Set emailjs.publicKey to '' to stop the emails.
const emailjs = {service: 'service_gshjpyg', template: 'template_y4y0gl8', publicKey: '5vTFdcXJ0G3y7ZaPs'}
// Form product values → solution_type, using the same product ids as TapLoop orders.
const solutionTypes = {classic: 'pvc', metal: 'metal', google: 'google', mix: 'mix', unsure: 'unsure'}

// Interface text in the page's language (English unless the page is Spanish).
const es = document.documentElement.lang.startsWith('es')
const T = es ? {
  intro:'Cuéntanos sobre tu pedido para preparar una solicitud personalizada.', rated:r=>'Calificación de '+r+' de 5', reviews:'reseñas',
  labels:['Nombre','Correo','Teléfono','Código postal','Empresa','Producto','Cantidad','Detalles del proyecto'], heading:'Solicitud de cotización TapNoir',
  noteSend:'Revisa tus datos antes de enviar tu solicitud a TapNoir.', noteCopy:'El envío en línea aún no está disponible. Copia tu solicitud para guardarla. Tus datos no se han enviado.',
  send:'Enviar solicitud', copy:'Copiar solicitud', copied:'Solicitud copiada. No se envió ninguna información.', copyHelp:'Usa el comando Copiar de tu dispositivo para guardar el texto seleccionado.',
  sending:'Enviando…', sent:'Gracias. Tu solicitud se envió a TapNoir.', failed:'No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo de nuevo.',
  done:'Listo', next:'Siguiente', locale:'es-MX'
} : {
  intro:'Tell us about your order to prepare a personalized request.', rated:r=>'Rated '+r+' out of 5', reviews:'reviews',
  labels:['Name','Email','Phone','ZIP code','Company','Product','Quantity','Project details'], heading:'TapNoir quote request',
  noteSend:'Review your details before sending your request to TapNoir.', noteCopy:'Online submission is not available yet. Copy your request to keep it for later. Your details have not been sent.',
  send:'Send request', copy:'Copy request', copied:'Request copied. No information was sent.', copyHelp:'Use your device’s Copy command to save the selected text.',
  sending:'Sending…', sent:'Thank you. Your request has been sent to TapNoir.', failed:'We couldn’t send your request. Check your connection and try again.',
  done:'Done', next:'Next', locale:'en-US'
}

const one = (selector, root = document) => root.querySelector(selector)
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector))
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const topBar = one('.top')
const menu = one('.menu-toggle')
const dropdown = one('.products-nav > button')
const products = one('#products-menu')
const expanded = button => button.getAttribute('aria-expanded') === 'true'

function openProducts(show) {
  dropdown.setAttribute('aria-expanded', String(show))
  products.hidden = !show
}

function openNavigation(show) {
  openProducts(false)
  menu.setAttribute('aria-expanded', String(show))
  menu.setAttribute('aria-label', show ? menu.dataset.close : menu.dataset.open)
  topBar.classList.toggle('open', show)
  if (show) dropdown.focus()
}

menu.onclick = () => openNavigation(!expanded(menu))
dropdown.onclick = () => openProducts(!expanded(dropdown))
// On desktop with a mouse, hovering Products opens the menu; a short delay keeps it open while the pointer moves into it.
const hoverNav = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1021px)')
const productsNav = one('.products-nav')
let closeTimer
productsNav.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse' || !hoverNav.matches) return
  clearTimeout(closeTimer)
  openProducts(true)
})
productsNav.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse' || !hoverNav.matches) return
  closeTimer = setTimeout(() => openProducts(false), 180)
})
document.addEventListener('click', event => {
  if (!event.target.closest('.products-nav')) openProducts(false)
  if (!event.target.closest('.nav') || event.target.closest('a, [data-quote]')) openNavigation(false)
})
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  if (expanded(dropdown)) {
    openProducts(false)
    dropdown.focus()
  } else if (expanded(menu)) {
    openNavigation(false)
    menu.focus()
  }
})
document.addEventListener('focusin', event => {
  if (!topBar.contains(event.target)) openNavigation(false)
  else if (!event.target.closest('.products-nav')) openProducts(false)
})
matchMedia('(max-width: 1020px)').addEventListener('change', () => openNavigation(false))
window.addEventListener('pageshow', () => openNavigation(false))

for (const dialog of all('dialog')) {
  one('[data-close]', dialog).onclick = () => dialog.close()
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close()
  })
}

// Preserve form entries while the visitor reviews their configuration.
const quote = one('.quote')
const form = one('#quote-form')
const review = one('#review')
const summary = one('textarea', review)
const statusText = one('[role="status"]', review)
const send = one('#submit-request')
const edit = one('#edit-request')
const sentIcon = one('.sent-icon', review)
if (quoteEndpoint) one('p', form).textContent = T.intro, send.textContent = T.send
else form.querySelector('[type="submit"]').textContent = es ? 'Revisar solicitud' : 'Review request'
// Product pages preselect their own card in the quote form.
const presets = {classic: 'classic', metal: 'metal', google: 'google', reviews: 'google'}

function showReview(show) {
  review.hidden = !show
  form.hidden = show
  statusText.textContent = ''
  quote.scrollTop = 0
  if (quote.open) (show ? send : form.elements.name).focus({preventScroll: true})
}

const preview = one('.quote-product')
function showProduct() {
  const option = form.elements.product.selectedOptions[0]
  preview.hidden = !option?.dataset.img
  if (preview.hidden) return
  one('img', preview).src = option.dataset.img
  one('b', preview).textContent = option.textContent
  one('.stars', preview).setAttribute('aria-label', T.rated(option.dataset.rating))
  one('.rating > span:last-child', preview).textContent = option.dataset.rating + ' · ' + option.dataset.reviews + ' ' + T.reviews
}
form.elements.product.addEventListener('change', showProduct)

// Any [data-quote] button opens the quote form, also buttons added later (cart notices).
// data-quote presets the product; data-qty presets the quantity (team quotes for 10 or more).
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-quote]')
  if (!trigger) return
  event.preventDefault()
  for (const open of all('dialog[open]')) if (open !== quote) open.close()
  const product = trigger.dataset.quote || presets[document.body.dataset.page]
  if (product) form.elements.product.value = product
  if (trigger.dataset.qty) form.elements.quantity.value = trigger.dataset.qty
  showProduct()
  if (!send.disabled) {
    send.hidden = edit.hidden = summary.hidden = false
    sentIcon.hidden = true
    review.classList.remove('sent')
    showReview(false)
  }
  quote.showModal()
})

form.addEventListener('submit', event => {
  event.preventDefault()
  const fields = form.elements
  const entries = [
    fields.name.value, fields.email.value, fields.phone.value, fields.zip.value, fields.company.value,
    fields.product.selectedOptions[0].textContent, fields.quantity.value, fields.details.value
  ].map((value, i) => [T.labels[i], value])
  summary.value = T.heading + '\n\n' + entries.filter(([, value]) => value.trim())
    .map(([label, value]) => label + ': ' + value.trim()).join('\n')
  // With online sending on, the request goes out right away (no review step).
  if (quoteEndpoint) {
    if (submitting) return
    submitting = true
    form.querySelector('[type="submit"]').textContent = T.sending
    sendRequest().finally(() => {
      submitting = false
      form.querySelector('[type="submit"]').textContent = T.send
    })
    return
  }
  one('#review-note').textContent = T.noteCopy
  send.textContent = T.copy
  showReview(true)
})
let submitting = false

edit.onclick = () => showReview(false)
send.onclick = () => sendRequest()
async function sendRequest() {
  if (!quoteEndpoint) {
    try {
      await navigator.clipboard.writeText(summary.value)
      statusText.textContent = T.copied
    } catch {
      summary.focus()
      summary.select()
      statusText.textContent = T.copyHelp
    }
    return
  }
  const fields = form.elements
  const finish = () => {
    one('#review-note').textContent = T.sent
    // Sent: only the thank-you remains (no copy, retry or edit buttons, no summary).
    send.hidden = edit.hidden = summary.hidden = true
    sentIcon.hidden = false
    review.classList.add('sent')
    showReview(true)
    statusText.textContent = ''
    form.reset()
    showProduct()
  }
  // Bots fill the hidden "website" field; they get the normal thank-you and nothing is saved.
  if (fields.website.value) return finish()
  const text = field => fields[field].value.trim() || null
  const record = {
    platform: 'tapnoir',
    solution_type: solutionTypes[fields.product.value] || 'unsure',
    approximate_quantity: Math.min(999999, Math.max(1, parseInt(fields.quantity.value, 10) || 1)),
    full_name: text('name'),
    email: text('email'),
    phone: text('phone'),
    company: text('company'),
    postal_code: text('zip'),
    message: text('details'),
    locale: es ? 'es-MX' : 'en-US',
    source_page: location.pathname
  }
  // Email fields, named as in the EmailJS template. The template is in Spanish for both sites.
  const email = {
    title: 'TapNoir | Nueva solicitud de cotización de ' + record.full_name + (es ? ' (sitio en español, México)' : ' (sitio en inglés, EE. UU.)'),
    nombre: record.full_name,
    empresa: record.company || 'Sin empresa',
    correo: record.email,
    telefono: record.phone || 'No indicado',
    producto: fields.product.selectedOptions[0].textContent.trim(),
    cantidad: String(record.approximate_quantity),
    entrega: record.postal_code ? 'C.P. ' + record.postal_code : 'No indicada',
    descripcion: record.message || 'Sin descripción',
    reply_to: record.email,
    plataforma: 'TapNoir',
    pagina: location.origin + location.pathname
  }
  edit.disabled = send.disabled = true
  send.textContent = T.sending
  try {
    // The database and the email go out together; the request counts as sent if either one arrives.
    const saved = fetch(quoteEndpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', apikey: quoteKey, Prefer: 'return=minimal'},
      body: JSON.stringify(record),
      signal: AbortSignal.timeout(15000)
    }).then(response => { if (!response.ok) throw new Error('Database ' + response.status) })
    const mailed = !emailjs.publicKey ? Promise.reject(new Error('Email off')) : fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({service_id: emailjs.service, template_id: emailjs.template, user_id: emailjs.publicKey, template_params: email}),
      signal: AbortSignal.timeout(15000)
    }).then(response => { if (!response.ok) throw new Error('EmailJS ' + response.status) })
    const results = await Promise.allSettled([saved, mailed])
    for (const result of results) if (result.status === 'rejected' && result.reason?.message !== 'Email off') console.warn('Quote request:', result.reason)
    if (results.every(result => result.status === 'rejected')) throw new Error('Unable to send')
    finish()
  } catch {
    // Show the request with Retry and Edit, so nothing typed is lost.
    one('#review-note').textContent = T.failed
    send.textContent = T.send
    send.hidden = edit.hidden = false
    summary.hidden = true
    sentIcon.hidden = true
    review.classList.remove('sent')
    showReview(true)
  } finally {
    send.textContent = T.send
    edit.disabled = send.disabled = false
  }
}
// Guided product demonstration. Visitors control the pace of each screen.
const tour = one('.tour')
const slides = all('.slide', tour)
const markers = all('.progress button', tour)
const next = one('.next', tour)
const previous = one('.previous', tour)
let current = 0

function stepTo(index) {
  current = index
  slides.forEach((slide, i) => {
    slide.hidden = i !== index
    markers[i].setAttribute('aria-current', i === index ? 'step' : 'false')
  })
  previous.disabled = current === 0
  next.textContent = current === slides.length - 1 ? T.done : T.next
}
markers.forEach((marker, i) => marker.onclick = () => stepTo(i))
for (const trigger of all('[data-tour]')) {
  trigger.onclick = () => {
    stepTo(0)
    all('img', tour).forEach(img => { img.loading = 'eager' })
    tour.showModal()
  }
}
next.onclick = () => current === slides.length - 1 ? tour.close() : stepTo(current + 1)
previous.onclick = () => stepTo(current - 1)
tour.onkeydown = event => {
  if (event.key === 'ArrowLeft' && current) stepTo(current - 1)
  if (event.key === 'ArrowRight' && current < slides.length - 1) stepTo(current + 1)
}

for (const platform of all('.platform')) {
  const buttons = all('.feature-list button', platform)
  const screens = all('.screens > div', platform)
  buttons.forEach((button, i) => {
    button.onclick = () => {
      buttons.forEach((other, j) => {
        other.setAttribute('aria-expanded', String(i === j))
        other.nextElementSibling.hidden = i !== j
        screens[j].hidden = i !== j
      })
    }
  })
}
// Product gallery: a swipeable scroll-snap track with thumbnails, arrows, and arrow keys.
for (const gallery of all('[data-gallery]')) {
  const track = one('.track', gallery)
  const shots = all('.shot', gallery)
  const thumbs = all('.thumbs button', gallery)
  const prev = one('.g-prev', gallery)
  const next = one('.g-next', gallery)
  const counter = one('.g-count b', gallery)
  if (shots.length < 2) continue
  let index = 0
  const behavior = () => reducedMotion.matches ? 'auto' : 'smooth'
  const go = i => {
    i = Math.max(0, Math.min(shots.length - 1, i))
    track.scrollTo({left: i * track.clientWidth, behavior: behavior()})
  }
  const mark = i => {
    if (i === index && thumbs[i].getAttribute('aria-current') === 'true') return
    index = i
    thumbs.forEach((thumb, j) => thumb.setAttribute('aria-current', String(i === j)))
    prev.disabled = i === 0
    next.disabled = i === shots.length - 1
    counter.textContent = i + 1
    const strip = thumbs[i].parentElement
    if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({left: thumbs[i].offsetLeft - strip.clientWidth / 2 + thumbs[i].offsetWidth / 2, behavior: behavior()})
  }
  thumbs.forEach((thumb, i) => thumb.onclick = () => go(i))
  prev.onclick = () => go(index - 1)
  next.onclick = () => go(index + 1)
  track.addEventListener('scroll', () => mark(Math.round(track.scrollLeft / track.clientWidth)), {passive: true})
  track.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(index - 1) }
    if (event.key === 'ArrowRight') { event.preventDefault(); go(index + 1) }
  })
  addEventListener('resize', () => track.scrollTo({left: index * track.clientWidth}))
  thumbs.forEach(thumb => thumb.setAttribute('aria-current', 'false'))
  index = -1
  mark(0)
}

// Mobile quick-quote bar appears once the main call to action scrolls out of view.
const buyBar = one('.buy-bar')
const buyActions = one('[data-buy] [data-add]') || one('#buy-actions')
if (buyBar && buyActions && 'IntersectionObserver' in window) {
  const footerEl = one('footer')
  let pastActions = false
  let atFooter = false
  const update = () => {
    const show = pastActions && !atFooter
    buyBar.classList.toggle('show', show)
    buyBar.inert = !show
  }
  new IntersectionObserver(([entry]) => {
    pastActions = !entry.isIntersecting && entry.boundingClientRect.top < 0
    update()
  }).observe(buyActions)
  new IntersectionObserver(([entry]) => {
    atFooter = entry.isIntersecting
    update()
  }).observe(footerEl)
}

// Paper-savings sliders: show each value, fill the track up to the thumb, and update the total.
for (const calc of all('.calculator')) {
  calc.onsubmit = event => event.preventDefault()
  const {people, cards, peopleOut, cardsOut, total} = calc.elements
  const fill = range => range.style.setProperty('--fill', (range.value - range.min) / (range.max - range.min) * 100 + '%')
  calc.oninput = () => {
    peopleOut.value = Number(people.value).toLocaleString(T.locale)
    cardsOut.value = Number(cards.value).toLocaleString(T.locale)
    people.setAttribute('aria-valuetext', calc.dataset.people.replace('{n}', peopleOut.value))
    cards.setAttribute('aria-valuetext', calc.dataset.cards.replace('{n}', cardsOut.value))
    fill(people)
    fill(cards)
    total.value = (people.valueAsNumber * cards.valueAsNumber).toLocaleString(T.locale)
  }
  calc.oninput()
}

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('appeared')
      observer.unobserve(entry.target)
    }
  }, {rootMargin:'0px 0px -28px'})
  all('.reveal').forEach(section => observer.observe(section))
  const art = one('.art')
  if (art && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const scene = one('.composition', art)
    art.onpointermove = event => {
      const box = art.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - .5
      const y = (event.clientY - box.top) / box.height - .5
      scene.style.transform = `perspective(1100px) rotateY(${x*9}deg) rotateX(${-y*8}deg)`
    }
    art.onpointerleave = () => { scene.style.transform = '' }
  }
}

// Blog: filter the article list by search text and category without leaving the page.
const blogSearch = one('[data-blog-search]')
if (blogSearch) {
  const cardsList = all('.blog-list .post-card')
  const featured = one('.blog-list .post-card.featured')
  const count = one('.result-count')
  const empty = one('.no-results')
  const chips = all('.chip[data-filter]')
  const onCategoryPage = chips.some(chip => chip.getAttribute('aria-current') === 'page' && chip.dataset.filter)
  let category = ''
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const apply = () => {
    const words = normalize(blogSearch.value.trim()).split(/\s+/).filter(Boolean)
    const filtering = words.length > 0 || category !== ''
    let shown = 0
    for (const card of cardsList) {
      const match = words.every(word => normalize(card.dataset.text).includes(word)) && (!category || card.dataset.cat === category)
      // The featured article stays on top until a filter is applied; then it is treated like any other result.
      card.hidden = card === featured && !filtering ? false : !match
      if (!card.hidden) shown++
    }
    count.textContent = count.dataset.count.replace('{n}', shown)
    empty.hidden = shown > 0
  }
  blogSearch.addEventListener('input', apply)
  // On the main blog page, chips filter in place; on category pages they stay normal links.
  if (!onCategoryPage) for (const chip of chips) {
    chip.addEventListener('click', event => {
      event.preventDefault()
      category = chip.dataset.filter
      chips.forEach(c => c.setAttribute('aria-current', c === chip ? 'page' : 'false'))
      apply()
    })
  }
}

// Article share: copy the page link.
for (const button of all('[data-copy]')) {
  button.onclick = async () => {
    const label = one('span', button)
    const original = label.textContent
    try { await navigator.clipboard.writeText(button.dataset.copy) } catch { return }
    label.textContent = button.dataset.done
    setTimeout(() => { label.textContent = original }, 2000)
  }
}

// Article table of contents: mark the section currently being read.
const tocLinks = all('.toc a')
if (tocLinks.length && 'IntersectionObserver' in window) {
  const byId = new Map(tocLinks.map(link => [decodeURIComponent(link.hash.slice(1)), link]))
  const spy = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      tocLinks.forEach(link => link.removeAttribute('aria-current'))
      byId.get(entry.target.id)?.setAttribute('aria-current', 'true')
    }
  }, {rootMargin: '-20% 0px -70% 0px'})
  byId.forEach((link, id) => { const target = document.getElementById(id); if (target) spy.observe(target) })
}

// ---------------------------------------------------------------------------
// Store: cart, Stripe Checkout and the order confirmation page.
// Prices come from #shop-data (built from tools/content/shop.mjs) and are only shown here:
// the checkout-tapnoir function recalculates every amount before creating the Stripe session.
const shopData = (() => { try { return JSON.parse(one('#shop-data')?.textContent || 'null') } catch { return null } })()
if (shopData) {
  const S = shopData
  const P = S.products
  const t = (key, vars = {}) => (S.t[key] || '').replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '')
  const fmt = n => new Intl.NumberFormat(S.locale, {style: 'currency', currency: S.currency, currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: S.cents ? 2 : 0, maximumFractionDigits: S.cents ? 2 : 0}).format(n)
  const round = n => Math.round(n * 100) / 100
  const tierFor = (id, qty) => P[id].tiers.reduce((found, tier) => qty >= tier[0] ? tier : found, P[id].tiers[0])
  const unit = (id, qty) => tierFor(id, qty)[1]
  const nextTier = (id, qty) => P[id].tiers.find(([min]) => min > qty && min <= P[id].max)
  const storeKey = 'tapnoirCart_' + S.market

  const extrasKey = 'tapnoirCartExtras_' + S.market

  // Logos and designs the customer picks: the files stay in this browser (IndexedDB) until checkout,
  // where they are uploaded to the order-files bucket through signed URLs from checkout-tapnoir.
  const MAX_FILE = 10 * 1024 * 1024
  const FILE_TYPES = {png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
    svg: 'image/svg+xml', pdf: 'application/pdf', ai: 'application/postscript', eps: 'application/postscript'}
  const fileType = name => FILE_TYPES[String(name || '').split('.').pop().toLowerCase()] || null
  const fileProblem = file => !file ? '' : !fileType(file.name) ? t('fileType') : file.size > MAX_FILE ? t('fileSize') : ''
  let dbPromise
  const db = () => dbPromise ||= new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('No IndexedDB'))
    const request = indexedDB.open('tapnoirCartFiles', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('files')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  const fileStore = async (mode, fn) => {
    const database = await db()
    return new Promise((resolve, reject) => {
      const tx = database.transaction('files', mode)
      const request = fn(tx.objectStore('files'))
      tx.oncomplete = () => resolve(request && request.result)
      tx.onerror = () => reject(tx.error)
    })
  }
  const fileKey = id => S.market + ':' + id
  const saveFile = (id, file) => fileStore('readwrite', s => s.put(file, fileKey(id))).then(() => true, () => false)
  const loadFile = id => fileStore('readonly', s => s.get(fileKey(id))).catch(() => null)
  const dropFile = id => fileStore('readwrite', s => s.delete(fileKey(id))).catch(() => null)

  // Cart: {productId: qty}; extras: {productId: {logo: {name, size}, review}}. Saved per market,
  // so the U.S. and Mexico carts never mix.
  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || '{}')
      return Object.fromEntries(Object.entries(saved).filter(([id, q]) => P[id] && Number.isInteger(q) && q > 0))
    } catch { return {} }
  }
  const loadExtras = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(extrasKey) || '{}')
      return saved && typeof saved === 'object' ? saved : {}
    } catch { return {} }
  }
  let cart = load()
  let extras = loadExtras()
  const save = () => {
    for (const id of Object.keys(extras)) if (!cart[id]) delete extras[id]
    try { localStorage.setItem(storeKey, JSON.stringify(cart)); localStorage.setItem(extrasKey, JSON.stringify(extras)) } catch {}
  }
  const extra = id => extras[id] ||= {}
  const setQty = (id, qty) => {
    qty = Math.max(0, Math.floor(Number(qty) || 0))
    if (qty) cart[id] = qty
    else { delete cart[id]; if (extras[id]?.logo) dropFile(id); delete extras[id] }
    save()
    render()
  }
  const setLogo = async (id, file) => {
    if (!file) { dropFile(id); delete extra(id).logo; save(); render(); return true }
    const stored = await saveFile(id, file)
    if (stored) extra(id).logo = {name: file.name, size: file.size}
    else delete extra(id).logo // The browser cannot keep the file: it is requested after payment.
    save()
    render()
    return stored
  }
  const clearCart = () => {
    for (const id of Object.keys(cart)) dropFile(id)
    cart = {}
    extras = {}
    save()
    render()
  }
  window.addEventListener('storage', event => {
    if (event.key === storeKey || event.key === extrasKey) { cart = load(); extras = loadExtras(); render() }
  })

  const drawer = one('.cart-drawer')
  const lines = one('[data-cart-lines]', drawer)
  const emptyBox = one('[data-cart-empty]', drawer)
  const foot = one('[data-cart-foot]', drawer)
  const notice = one('[data-cart-notice]', drawer)
  const payButton = one('[data-checkout]', drawer)
  const payLabel = one('span', payButton)
  const payText = payLabel.textContent
  let busy = false

  const showNotice = (html, tone = 'info') => {
    notice.innerHTML = html
    notice.dataset.tone = tone
    notice.hidden = !html
  }
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c])

  const lineExtras = id => {
    const x = extras[id] || {}
    const accept = '.png,.jpg,.jpeg,.webp,.gif,.svg,.pdf,.ai,.eps'
    const logo = x.logo
      ? `<p class="cart-file">${escapeHtml(t('logo', {name: x.logo.name}))}
          <label class="link">${escapeHtml(t('changeLogo'))}<input type="file" accept="${accept}" data-line-file hidden></label>
          <button class="link" type="button" data-line-file-remove>${escapeHtml(t('removeLogo'))}</button></p>`
      : `<p class="cart-file muted">${escapeHtml(t('logoLater'))}
          <label class="link">${escapeHtml(t('addLogo'))}<input type="file" accept="${accept}" data-line-file hidden></label></p>`
    return logo + (x.review ? `<p class="cart-file">${escapeHtml(t('review'))}</p>` : '')
  }

  function render() {
    const ids = Object.keys(cart)
    const pieces = ids.reduce((n, id) => n + cart[id], 0)
    for (const badge of all('[data-cart-count]')) { badge.textContent = pieces > 99 ? '99+' : pieces; badge.hidden = !pieces }
    for (const button of all('.cart-button')) button.setAttribute('aria-label', pieces ? (pieces === 1 ? t('openCart1') : t('openCartN', {n: pieces})) : t('openCart'))
    emptyBox.hidden = ids.length > 0
    foot.hidden = !ids.length
    let subtotal = 0, regular = 0, overMax = null
    lines.innerHTML = ids.map(id => {
      const p = P[id], qty = cart[id], price = unit(id, qty), next = nextTier(id, qty)
      const line = round(price * qty)
      subtotal += line
      regular += p.compare * qty
      if (qty > p.max) overMax = id
      const label = escapeHtml(p.name)
      return `<li class="cart-line" data-line="${id}">
        <a class="cart-thumb" href="${p.page}"><img src="${p.img}" alt="" width="1300" height="1000" loading="lazy" decoding="async"></a>
        <div class="cart-info">
          <a class="cart-name" href="${p.page}">${label}</a>
          <p class="cart-unit">${fmt(price)} ${qty > 1 ? t('each') : ''} <s>${fmt(p.compare)}</s></p>
          <div class="stepper small">
            <button type="button" data-line-step="-1" aria-label="${escapeHtml(t('less'))}">−</button>
            <input type="number" inputmode="numeric" min="1" max="${p.max}" value="${qty}" data-line-qty aria-label="${escapeHtml(t('qtyOf', {name: p.name}))}">
            <button type="button" data-line-step="1" aria-label="${escapeHtml(t('more'))}"${qty >= p.max ? ' disabled' : ''}>+</button>
          </div>
          ${lineExtras(id)}
          ${next && qty <= p.max ? `<p class="cart-tip">${escapeHtml(t('tip', {n: next[0] - qty, price: fmt(next[1])}))}</p>` : ''}
        </div>
        <div class="cart-side">
          <b class="cart-line-total">${fmt(line)}</b>
          <button class="link cart-remove" type="button" data-line-remove>${escapeHtml(t('remove'))}</button>
        </div>
      </li>`
    }).join('')
    subtotal = round(subtotal)
    const saved = round(regular - subtotal)
    one('[data-cart-subtotal]', drawer).textContent = fmt(subtotal) + ' ' + S.currency
    one('[data-cart-total]', drawer).textContent = fmt(subtotal) + ' ' + S.currency
    one('[data-cart-save-row]', drawer).hidden = saved <= 0
    one('[data-cart-save]', drawer).textContent = fmt(saved)
    if (overMax) {
      showNotice(`${escapeHtml(t('overMax', {max: P[overMax].max, name: P[overMax].name}))} <button class="link" type="button" data-quote="${overMax}" data-qty="${cart[overMax]}">${escapeHtml(t('requestQuote'))}</button>`, 'warn')
    } else if (notice.dataset.tone === 'warn') showNotice('')
    payButton.disabled = busy || !ids.length || !!overMax
    syncBoxes()
  }

  // Drawer controls (event delegation, the lines are re-rendered).
  drawer.addEventListener('click', event => {
    const line = event.target.closest('[data-line]')
    if (!line) return
    const id = line.dataset.line
    const step = event.target.closest('[data-line-step]')
    if (step) setQty(id, Math.min(P[id].max, cart[id] + Number(step.dataset.lineStep)) || 0)
    else if (event.target.closest('[data-line-remove]')) setQty(id, 0)
    else if (event.target.closest('[data-line-file-remove]')) setLogo(id, null)
  })
  drawer.addEventListener('change', event => {
    const picker = event.target.closest('[data-line-file]')
    if (picker) {
      const id = picker.closest('[data-line]').dataset.line
      const file = picker.files[0]
      const problem = fileProblem(file)
      if (problem) showNotice(escapeHtml(problem), 'error')
      else if (file) { if (notice.dataset.tone === 'error') showNotice(''); setLogo(id, file) }
      return
    }
    const input = event.target.closest('[data-line-qty]')
    if (!input) return
    const id = input.closest('[data-line]').dataset.line
    const qty = Math.floor(Number(input.value))
    setQty(id, qty > 0 ? qty : cart[id])
  })

  const openCart = () => {
    for (const open of all('dialog[open]')) if (open !== drawer) open.close()
    openNavigation(false)
    render()
    if (!drawer.open) drawer.showModal()
  }
  document.addEventListener('click', event => {
    if (event.target.closest('[data-cart-open]')) { event.preventDefault(); openCart() }
  })

  // Checkout: create the order and the Stripe session in the checkout-tapnoir function, then go to Stripe.
  payButton.addEventListener('click', async () => {
    if (busy || payButton.disabled) return
    busy = true
    payButton.disabled = true
    payButton.setAttribute('aria-busy', 'true')
    payLabel.textContent = t('preparing')
    showNotice('')
    const params = new URLSearchParams(location.search)
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].filter(k => params.get(k)).map(k => [k, params.get(k)]))
    try {
      const ids = Object.keys(cart)
      const files = await Promise.all(ids.map(id => extras[id]?.logo ? loadFile(id) : null))
      const response = await fetch(S.api, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', apikey: S.key, Authorization: 'Bearer ' + S.key},
        body: JSON.stringify({market: S.market,
          items: ids.map((id, n) => ({
            product: P[id].product,
            qty: cart[id],
            file: files[n] && fileType(extras[id].logo.name) ? {name: extras[id].logo.name, size: files[n].size, type: fileType(extras[id].logo.name)} : null,
            reviewLink: extras[id]?.review || null
          })),
          context: {page: location.href.split('#')[0], referrer: document.referrer || null, utm}})
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok || !result.checkoutUrl) throw Object.assign(new Error(result.error || response.status), {shown: result.error})
      // Upload each logo to its signed URL (order-files bucket). Three tries; if it still fails the order
      // keeps "logo pending" (the webhook checks Storage) and the customer goes on to pay.
      if (result.uploads?.length) {
        payLabel.textContent = t('uploading')
        const results = await Promise.all(result.uploads.map(async upload => {
          const file = files[upload.position - 1]
          if (!file) return true
          const type = fileType(extras[ids[upload.position - 1]].logo.name)
          for (let attempt = 0; attempt < 3; attempt++) {
            try {
              const r = await fetch(upload.signedUrl, {method: 'PUT', headers: {'Content-Type': type, 'x-upsert': 'true'}, body: file})
              if (r.ok) return true
              if (r.status < 500 && r.status !== 408 && r.status !== 429) return false
            } catch {}
            await new Promise(resolve => setTimeout(resolve, 700 * (attempt + 1)))
          }
          return false
        }))
        if (results.includes(false)) console.warn(t('uploadFailed'))
      }
      payLabel.textContent = t('opening')
      location.assign(result.checkoutUrl)
      // Leave the button busy: the page is navigating to Stripe.
      setTimeout(() => { busy = false; payButton.removeAttribute('aria-busy'); payLabel.textContent = payText; render() }, 8000)
    } catch (error) {
      console.error('Checkout error', error)
      busy = false
      payButton.removeAttribute('aria-busy')
      payLabel.textContent = payText
      showNotice(`<b>${escapeHtml(error.shown || t('failed'))}</b> ${escapeHtml(t('retry'))} <button class="link" type="button" data-quote>${escapeHtml(t('leave'))}</button> ${escapeHtml(t('help'))}`, 'error')
      render()
    }
  })

  // Buy box on product pages: pack, quantity, price and add to cart.
  const boxes = all('[data-buy]')
  function syncBoxes() {
    for (const box of boxes) box.refresh?.()
  }
  for (const box of boxes) {
    const id = box.dataset.buy, p = P[id]
    if (!p) continue
    const input = one('input[data-qty]', box)
    const radios = all('input[type="radio"]', box)
    const [minus, plus] = all('[data-step]', box)
    const addButton = one('[data-add]', box)
    const addText = addButton.innerHTML
    const logoInput = one('[data-logo]', box)
    const logoName = one('[data-logo-name]', box)
    const logoTitle = logoName?.textContent
    const logoClear = one('[data-logo-clear]', box)
    const reviewInput = one('[data-review]', box)
    const boxError = one('[data-buy-error]', box)
    const showError = message => { boxError.textContent = message; boxError.hidden = !message }
    const resetLogo = () => {
      if (!logoInput) return
      logoInput.value = ''
      logoName.textContent = logoTitle
      logoClear.hidden = true
      box.classList.remove('has-file')
    }
    if (logoInput) {
      logoInput.addEventListener('change', () => {
        const file = logoInput.files[0]
        const problem = fileProblem(file)
        showError(problem)
        if (problem || !file) return resetLogo()
        logoName.textContent = t('chosen', {name: file.name})
        logoClear.hidden = false
        box.classList.add('has-file')
      })
      logoClear.onclick = () => { resetLogo(); showError('') }
    }
    const reviewValue = () => {
      const value = reviewInput?.value.trim() || ''
      if (!value) return ''
      try {
        const url = new URL(/^https?:\/\//i.test(value) ? value : 'https://' + value)
        return url.hostname.includes('.') ? url.toString() : null
      } catch { return null }
    }
    const show = () => {
      const qty = Math.min(p.max, Math.max(1, Math.floor(Number(input.value)) || 1))
      input.value = qty
      const price = unit(id, qty)
      one('[data-price]', box).textContent = fmt(price)
      one('[data-price-note]', box).textContent = qty > 1 ? t('perPiece') : t('single')
      one('[data-save]', box).textContent = t('save', {p: Math.round((1 - price / p.compare) * 100)})
      one('[data-total]', box).textContent = fmt(round(price * qty))
      const tier = tierFor(id, qty)[0]
      for (const radio of radios) radio.checked = Number(radio.value) === tier
      minus.disabled = qty <= 1
      plus.disabled = qty >= p.max
    }
    box.refresh = show
    for (const radio of radios) radio.addEventListener('change', () => { input.value = radio.value; show() })
    minus.onclick = () => { input.value = Number(input.value) - 1; show() }
    plus.onclick = () => { input.value = Number(input.value) + 1; show() }
    input.addEventListener('input', () => { if (input.value !== '') show() })
    input.addEventListener('change', show)
    addButton.onclick = async () => {
      show()
      const review = reviewValue()
      if (review === null) { showError(t('badUrl')); reviewInput.focus(); return }
      const file = logoInput?.files[0]
      if (fileProblem(file)) { showError(fileProblem(file)); return }
      showError('')
      const qty = Number(input.value)
      const total = Math.min(p.max, (cart[id] || 0) + qty)
      if (review) extra(id).review = review
      setQty(id, total)
      if (file) { await setLogo(id, file); resetLogo() }
      addButton.classList.add('added')
      setTimeout(() => { addButton.classList.remove('added'); addButton.innerHTML = addText }, 1200)
      openCart()
    }
    show()
  }
  for (const button of all('[data-buy-add]')) {
    button.onclick = () => {
      const box = one(`[data-buy="${button.dataset.buyAdd}"]`)
      if (box) one('[data-add]', box).click()
      else { setQty(button.dataset.buyAdd, (cart[button.dataset.buyAdd] || 0) + 1); openCart() }
    }
  }

  // Returning from Stripe without paying: reopen the saved cart.
  const query = new URLSearchParams(location.search)
  if (query.get('checkout') === 'cancelled') {
    history.replaceState(null, '', location.pathname + location.hash)
    if (Object.keys(cart).length) { openCart(); showNotice(escapeHtml(t('cancelled')), 'info') }
  }

  // Order confirmation page: ask the function for the real payment status.
  const done = one('[data-order-success]')
  if (done) {
    const sessionId = query.get('session_id')
    const order = query.get('order')
    const setState = (state, name) => {
      for (const block of all('[data-state]', done)) block.hidden = block.dataset.state !== state
      for (const group of all('[data-state-group]', done)) group.hidden = state === 'open'
      for (const slot of all('[data-name]', done)) slot.textContent = name ? ', ' + name.split(' ')[0] : ''
      done.dataset.status = state
    }
    const showOrder = number => {
      if (!number) return
      one('[data-order-number]', done).textContent = number
      one('[data-order-line]', done).hidden = false
    }
    showOrder(order && /^[\w-]{1,40}$/.test(order) ? order : '')
    if (sessionId && /^cs_[\w]+$/.test(sessionId)) {
      fetch(S.api + '?session_id=' + encodeURIComponent(sessionId), {headers: {apikey: S.key, Authorization: 'Bearer ' + S.key}})
        .then(r => r.ok ? r.json() : Promise.reject(r.status))
        .then(result => {
          const state = ['paid', 'pending', 'open'].includes(result.status) ? result.status : result.status === 'expired' ? 'open' : 'paid'
          setState(state, result.name)
          showOrder(result.orderNumber)
          if (state !== 'open') clearCart()
        })
        .catch(() => { clearCart() /* Keep the default thank-you message: Stripe only redirects here after checkout. */ })
    }
  }

  render()
}
