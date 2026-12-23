// Set this to the HTTPS endpoint that will accept quote requests as JSON.
// With no endpoint, the request stays in this tab and can be copied by the visitor.
const quoteEndpoint = ''

// Interface text in the page's language (English unless the page is Spanish).
const es = document.documentElement.lang.startsWith('es')
const T = es ? {
  intro:'Cuéntanos sobre tu pedido para preparar una solicitud personalizada.', rated:r=>'Calificación de '+r+' de 5', reviews:'reseñas',
  labels:['Nombre','Correo','Teléfono','Código postal','Empresa','Producto','Cantidad','Detalles del proyecto'], heading:'Solicitud de cotización TapNoir',
  noteSend:'Revisa tus datos antes de enviar tu solicitud a TapNoir.', noteCopy:'El envío en línea aún no está disponible. Copia tu solicitud para guardarla. Tus datos no se han enviado.',
  send:'Enviar solicitud', copy:'Copiar solicitud', copied:'Solicitud copiada. No se envió ninguna información.', copyHelp:'Usa el comando Copiar de tu dispositivo para guardar el texto seleccionado.',
  sending:'Enviando…', sent:'Gracias. Tu solicitud se envió a TapNoir.', failed:'No pudimos confirmar el envío. Inténtalo de nuevo o copia tu solicitud.',
  done:'Listo', next:'Siguiente', locale:'es-MX'
} : {
  intro:'Tell us about your order to prepare a personalized request.', rated:r=>'Rated '+r+' out of 5', reviews:'reviews',
  labels:['Name','Email','Phone','ZIP code','Company','Product','Quantity','Project details'], heading:'TapNoir quote request',
  noteSend:'Review your details before sending your request to TapNoir.', noteCopy:'Online submission is not available yet. Copy your request to keep it for later. Your details have not been sent.',
  send:'Send request', copy:'Copy request', copied:'Request copied. No information was sent.', copyHelp:'Use your device’s Copy command to save the selected text.',
  sending:'Sending…', sent:'Thank you. Your request has been sent to TapNoir.', failed:'We couldn’t confirm delivery. Please try again or copy your request.',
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
if (quoteEndpoint) one('p', form).textContent = T.intro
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

for (const trigger of all('[data-quote]')) {
  trigger.onclick = () => {
    const product = trigger.dataset.quote || presets[document.body.dataset.page]
    if (product) form.elements.product.value = product
    showProduct()
    if (!send.disabled) {
      send.hidden = edit.hidden = false
      showReview(false)
    }
    quote.showModal()
  }
}

form.addEventListener('submit', event => {
  event.preventDefault()
  const fields = form.elements
  const entries = [
    fields.name.value, fields.email.value, fields.phone.value, fields.zip.value, fields.company.value,
    fields.product.selectedOptions[0].textContent, fields.quantity.value, fields.details.value
  ].map((value, i) => [T.labels[i], value])
  summary.value = T.heading + '\n\n' + entries.filter(([, value]) => value.trim())
    .map(([label, value]) => label + ': ' + value.trim()).join('\n')
  one('#review-note').textContent = quoteEndpoint
    ? T.noteSend
    : T.noteCopy
  send.textContent = quoteEndpoint ? T.send : T.copy
  showReview(true)
})

edit.onclick = () => showReview(false)
send.onclick = async () => {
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
  edit.disabled = send.disabled = true
  send.textContent = T.sending
  try {
    const response = await fetch(quoteEndpoint, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(15000)
    })
    if (!response.ok) throw new Error('Unable to send')
    one('#review-note').textContent = T.sent
    form.reset()
    send.hidden = edit.hidden = true
  } catch {
    statusText.textContent = T.failed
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
const buyActions = one('#buy-actions')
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
