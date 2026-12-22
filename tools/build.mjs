// Generate independent, readable HTML documents with shared navigation and metadata.
// From the project root run node tools/build.mjs after editing the page content.
import { writeFileSync } from 'node:fs'

const domain = 'https://tapnoir.com/'
const brand = 'images/TapNoir-logo-fondo-blanco.png'
const favicon = 'images/TapNoir-icono-512.png'
const src = name => 'images/productos/' + name + '.webp'
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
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
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v1"/>',
  truck: '<path d="M1.5 5h12v10.5h-12zM13.5 8.5h4l3.5 4v3h-7.5"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3 8 3a2.5 2.5 0 0 0 0 5M12 8s1.5-5 4-5a2.5 2.5 0 0 1 0 5"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  starFill: '<path fill="currentColor" stroke="none" d="m12 2 3.1 6.6 7.1.9-5.3 5 1.4 7.2L12 18l-6.3 3.7 1.4-7.2-5.3-5 7.1-.9z"/>'
}
const icon = name => `<svg class="icon i-${name}" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${paths[name]}</svg>`
// Ratings come from TapNoir's own review records. Update rating and reviews here when the numbers change.
const cards = [
  {id:'classic',file:'nfc-business-card',name:'PVC NFC Business Card',short:'PVC',img:src('product1pvc'),material:'PVC',menu:'Full-color card for everyday networking',rating:'5.0',reviews:820,
   desc:'A lightweight, full-color card for everyday introductions, events, and sales teams.',
   card:'Custom NFC business card with a <b>digital profile included.</b>'},
  {id:'metal',file:'metal-business-card',name:'Metal NFC Business Card',short:'Metal',img:src('product1metal'),material:'Metal',menu:'Matte black with metallic engraving',rating:'4.9',reviews:1839,
   desc:'A weightier, engraved finish for client meetings and executive introductions.',
   card:'Matte black metal with metallic engraving and a <b>digital profile included.</b>'},
  {id:'google',file:'google-review-card',name:'Google Review Card',short:'Google Review',img:src('google-nfc'),material:'NFC + QR',menu:'Get more Google reviews with a tap',rating:'4.9',reviews:515,
   desc:'A direct link to your Google review form, ready at the counter or on the go.',
   card:'Customers tap or scan to open your <b>Google review form</b> instantly.'}
]
const totalReviews = cards.reduce((sum,c)=>sum+c.reviews,0)
const averageRating = (cards.reduce((sum,c)=>sum+Number(c.rating)*c.reviews,0)/totalReviews).toFixed(1)
const count = n => n.toLocaleString('en-US')
const stars = (rating) => `<span class="stars" role="img" aria-label="Rated ${rating} out of 5">${icon('starFill').repeat(5)}</span>`
const rating = (c,cls='rating') => `<p class="${cls}">${stars(c.rating)}<b>${c.rating}</b><span>${count(c.reviews)} reviews</span></p>`
const menu = [['how-it-works','How it works'],['platform','Platform'],['teams','For teams'],['reviews','Google reviews']]
const logo = `<a href="index.html" class="logo" aria-label="TapNoir home"><img src="${brand}" width="3664" height="884" alt="TapNoir"></a>`
const btn = (label='Request a quote',type='',cls='') => `<button class="button ${cls}" type="button" data-quote="${type}">${label}</button>`
const link = (file,label,cls='text-link') => `<a class="${cls}" href="${file}">${label}</a>`
const tour = `<button class="play-button" data-tour type="button">${icon('play')}See how it works</button>`
const devices = `<p class="devices">${icon('apple')}${icon('android')}<span>iPhone &amp; Android <b>·</b> No app required</span></p>`
const header = slug => {
  const nav = (file,label) => `<a href="${file}.html"${slug===file?' aria-current="page"':''}>${label}</a>`
  return `<a href="#main" class="skip">Skip to content</a>
  <p class="announce">${icon('truck')}<span>Free shipping across the U.S.</span><b aria-hidden="true">·</b><span class="hide-sm">Free custom design proof with every order</span></p>
  <header class="top">
    <div class="wrap nav">
      ${logo}
      <nav id="navigation" aria-label="Main">
        <div class="products-nav">
          <button aria-expanded="false" aria-controls="products-menu">Products ${icon('chevron')}</button>
          <div id="products-menu" hidden>
            <div class="menu-grid">${cards.map(c=>`
              <a class="menu-item" href="${c.file}.html"${slug===c.file?' aria-current="page"':''}>
                <span class="menu-img"><img src="${c.img}" alt="" width="1300" height="1000" loading="lazy" decoding="async"></span>
                <span class="menu-text"><b>${c.name}</b><small>${c.menu}</small>${stars(c.rating)}</span>
                <span class="menu-go" aria-hidden="true">${icon('arrow')}</span>
              </a>`).join('')}
            </div>
            <a class="menu-all" href="catalog.html"${slug==='catalog'?' aria-current="page"':''}>Explore all cards${icon('arrow')}</a>
          </div>
        </div>
        ${menu.map(item=>nav(...item)).join('\n        ')}
      </nav>
      ${btn('Request a quote','','nav-quote')}
      <button class="menu-toggle" aria-label="Open navigation" aria-controls="navigation" aria-expanded="false">${icon('menu')}${icon('close')}</button>
    </div>
  </header>`
}
const footer = `<footer><div class="wrap">
    <div class="footer-nav">
      <div>${logo}<p>Digital business cards for<br>people who meet people.</p></div>
      <div><h3>Products</h3>${cards.map(c=>link(c.file+'.html',c.name,'')).join('')}${link('catalog.html','Compare cards','')}</div>
      <div><h3>Solutions</h3>${menu.map(([file,label])=>link(file+'.html',label,'')).join('')}</div>
      <div><h3>Get started</h3>${btn('Request a quote','','plain')}${link('faq.html','FAQs','')}${link('how-it-works.html#setup','Card setup','')}</div>
    </div>
    <div class="bottom"><span>© 2026 TapNoir. All rights reserved.</span><a href="#main">Back to top</a></div>
  </div></footer>`
// Section labels were removed from the design; calls stay so a label can be restored in one place.
const eyebrow = () => ''
const dims = url => url.includes('google-nfc2') ? [1800,1800]
    : url.includes('google-nfc') ? [1200,1200]
    : url.includes('digitalprof') ? [825,1375]
    : url.includes('paso1') ? [1122,1402]
    : url.startsWith('assets/') ? [1448,1086] : [1300,1000]
function photo(url,alt,cls='',eager=false) {
  const [width,height] = dims(url)
  return `<img src="${url}" alt="${esc(alt)}" width="${width}" height="${height}" class="${cls}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`
}
const benefits = (list) => `<section class="benefits wrap" aria-label="Key benefits">${list.map(([i,title,desc])=>`
    <div>${icon(i)}<div><h2>${title}</h2><p>${desc}</p></div></div>`).join('')}
  </section>`
const face = (color,priority=false) => `<span class="face ${color}">${photo('assets/nfccard.webp','', '',priority)}</span>`
const phone = (priority=false) => `<span class="device">${photo('images/digitalprof.webp','', '',priority)}</span>`
const scene = `<div class="art" role="img" aria-label="White and black TapNoir NFC cards beside a phone displaying a digital business profile">
      <div class="composition">${face('white',true)}${face('black',true)}${phone(true)}</div>
    </div>`
const home = `<section class="wrap hero">
    <div class="hero-copy">
      <h1>One tap.<br>Lasting impact.</h1>
      <p class="lead">Share your contact info, capture leads, and track engagement with one reusable NFC digital business card.</p>
      <div class="actions">${link('catalog.html','Explore cards','button')}${tour}</div>
      ${devices}
      <a class="rating hero-rating" href="#ratings-title">${stars(averageRating)}<b>${averageRating}</b><span>from ${count(totalReviews)} customer reviews</span></a>
    </div>
    ${scene}
  </section>
  ${benefits([['phone','Instant sharing','One tap or QR scan.'],['lead','Lead capture','Collect contact details.'],['chart','Built-in analytics','Track views and clicks.'],['leaf','Less paper waste','Update without reprints.']])}`

const pages = new Map()
// faq() records the questions shown on the page being assembled, so page() can describe them as FAQPage data.
let pageQuestions = []
const plain = s => s.replace(/<[^>]+>/g,'').replaceAll('&amp;','&')
function page(slug, name, title, desc, content, image=cards[1].img, schema=[], opts={}) {
  const url = domain + (slug==='index'?'':slug+'.html')
  const business = {'@type':'Organization','@id':domain+'#organization',name:'TapNoir',url:domain,logo:{'@type':'ImageObject',url:domain+brand,width:3664,height:884},
    description:'Custom NFC digital business cards, metal business cards, and Google review cards with an editable digital profile.',areaServed:'US'}
  const site = {'@type':'WebSite','@id':domain+'#website',url:domain,name:'TapNoir',publisher:{'@id':business['@id']},inLanguage:'en-US'}
  const webpage = {'@type':opts.pageType||'WebPage','@id':url+'#webpage',name:title,description:desc,url,inLanguage:'en-US',isPartOf:{'@id':site['@id']},
    primaryImageOfPage:{'@type':'ImageObject',url:domain+image},...(slug==='index'?{about:{'@id':business['@id']}}:{breadcrumb:{'@id':url+'#breadcrumb'}})}
  const crumbs = {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[['Home',domain],...(cards.some(c=>c.file===slug)?[['Products',domain+'catalog.html']]:[]),[name,url]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}
  const faqData = pageQuestions.length ? [{'@type':'FAQPage','@id':url+'#faq',mainEntity:pageQuestions.map(key=>({'@type':'Question',name:plain(questions[key][0]),acceptedAnswer:{'@type':'Answer',text:plain(questions[key][1])}}))}] : []
  pageQuestions = []
  const graph = [business,site,webpage,...(slug==='index'?[]:[crumbs]),...schema,...faqData]
  const html = `<!doctype html>
<html lang="en-US">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
  <meta name="author" content="TapNoir">
  <meta name="geo.region" content="US">
  <link rel="preload" href="assets/inter.woff2" as="font" type="font/woff2" crossorigin>
  <meta name="theme-color" content="#0b0b0c">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en-US" href="${url}">
  <link rel="alternate" hreflang="x-default" href="${url}">${opts.preload?`
  <link rel="preload" as="image" href="${opts.preload}" fetchpriority="high">`:''}
  <link rel="icon" type="image/png" sizes="512x512" href="${favicon}">
  <link rel="apple-touch-icon" href="${favicon}">
  <link rel="manifest" href="site.webmanifest">
  <meta property="og:type" content="${opts.ogType||'website'}">
  <meta property="og:site_name" content="TapNoir">
  <meta property="og:locale" content="en_US">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${domain+image}">
  <meta property="og:image:secure_url" content="${domain+image}">
  <meta property="og:image:type" content="image/${image.split('.').pop()==='png'?'png':'webp'}">
  <meta property="og:image:width" content="${dims(image)[0]}">
  <meta property="og:image:height" content="${dims(image)[1]}">
  <meta property="og:image:alt" content="${esc(opts.imageAlt||name+' by TapNoir')}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${domain+image}">
  <meta name="twitter:image:alt" content="${esc(opts.imageAlt||name+' by TapNoir')}">
  <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>
  <link rel="stylesheet" href="style.css">
  <script defer src="app.js"></script>
</head>
<body data-page="${slug}">
  ${header(slug)}
  <main id="main">
  ${content}
  </main>
  ${footer}
  ${opts.after||''}
  ${dialogs}
</body>
</html>\n`
  writeFileSync(slug+'.html',html)
  pages.set(slug,{url,images:[...new Set([image,...(opts.images||[])])]})
}

const close = `<button class="close" aria-label="Close" type="button" data-close>${icon('close')}</button>`
const tourSteps = [
  ['Tap or scan.','Hold the card near an unlocked NFC phone and open the notification. The camera can also scan the QR code.','assets/paso4.webp','A business card next to a smartphone'],
  ['Share your profile.','Your profile opens in the browser. Your new contact can save your details, visit your website, or book a meeting.','images/digitalprof.webp','A sample digital business card with a Save Contact button'],
  ['Make it a two-way exchange.','Your new contact can share their own details through your profile form. Their submission goes to your lead inbox.','images/leads-platform.webp','Lead inbox on the TapNoir web platform'],
  ['See what happens next.','Review profile views and link clicks. Use the details your leads shared to follow up after the meeting.','images/analytics-platform.webp','TapNoir dashboard showing activity over time']
]
const dialogs = `<dialog class="quote" aria-labelledby="quote-title">
    ${close}
    <h2 id="quote-title">Request a quote</h2>
    <div class="quote-product" hidden>
      <img src="" alt="" width="1300" height="1000">
      <div><b></b><p class="rating">${stars('5.0')}<span></span></p></div>
    </div>
    <form id="quote-form">
      <p>Prepare a request to review and copy. Online submission is not available yet.</p>
      <div class="fields">
        <label>Product<select name="product" required>
          <option value="">Select a card</option>${cards.map(c=>`<option value="${c.id}" data-img="${c.img}" data-rating="${c.rating}" data-reviews="${count(c.reviews)}">${c.name}</option>`).join('')}
          <option value="mix">Multiple products</option><option value="unsure">Help me choose</option>
        </select>${icon('chevron')}</label>
        <label>Quantity<input name="quantity" type="number" inputmode="numeric" min="1" max="999999" step="1" value="1" required></label>
        <label>Full name<input name="name" autocomplete="name" required maxlength="100" pattern=".*\\S.*"></label>
        <label>Work email<input type="email" name="email" autocomplete="email" required maxlength="180"></label>
        <label>Phone <small>(optional)</small><input type="tel" name="phone" autocomplete="tel" inputmode="tel" maxlength="30" placeholder="(555) 123-4567"></label>
        <label>ZIP code <small>(optional)</small><input name="zip" autocomplete="postal-code" inputmode="numeric" maxlength="10" pattern="\\d{5}(-\\d{4})?" placeholder="10001"></label>
        <label class="wide">Company <small>(optional)</small><input name="company" autocomplete="organization" maxlength="130"></label>
        <label class="wide">Project details <small>(optional)</small><textarea name="details" rows="3" maxlength="1500" placeholder="Logo, brand colors, event date, or anything we should know"></textarea></label>
      </div>
      <button type="submit" class="button">Review request</button>
    </form>
    <div id="review" hidden>
      <p id="review-note"></p>
      <textarea aria-label="Quote request summary" readonly rows="8"></textarea>
      <div class="actions"><button class="button" id="submit-request" type="button">Copy request</button>
      <button class="button plain" type="button" id="edit-request">Edit details</button></div>
      <p role="status"></p>
    </div>
  </dialog>
  <dialog class="tour" aria-labelledby="tour-title">
    ${close}
    <h2 id="tour-title">How TapNoir works</h2>
    <div class="slides" aria-live="polite">
      ${tourSteps.map(([title,desc,url,alt],i)=>`<div class="slide"${i?' hidden':''}>
        ${photo(url,alt)}<h3>${title}</h3><p>${desc}</p>
      </div>`).join('\n      ')}
    </div>
    <div class="tour-footer">
      <button type="button" class="previous">Back</button>
      <div class="progress">${tourSteps.map(([t],i)=>`<button type="button" aria-label="Step ${i+1}. ${t}"></button>`).join('')}</div>
      <button type="button" class="button next">Next</button>
    </div>
  </dialog>`

const sectionHead = (over,title,desc='')=>`<div class="section-title">
    ${eyebrow(over)}<h2>${title}</h2>${desc?`<p class="lead">${desc}</p>`:''}
  </div>`
const closing = (title='Ready to put your brand on a card?',copy='Choose a finish and tell us how many cards you need.',type='')=>`<section class="wrap closing reveal">
    <h2>${title}</h2><p>${copy}</p>${btn('Request a quote',type)}
  </section>`
const cardAlt = {
  classic:'White PVC TapNoir NFC business card beside a phone showing a digital business profile',
  metal:'Matte black metal TapNoir NFC business card beside a phone showing a digital business profile',
  google:'TapNoir Google Review Card with NFC tap area and QR code'
}
// Shop-style product tile used on the home page, the catalog, and in related products.
const productCard = (c,h=3,eager=false) => `<article class="pcard">
        <a class="pcard-media" href="${c.file}.html" tabindex="-1" aria-hidden="true">
          <span class="badge">${icon('truck')}Free shipping</span>
          ${photo(c.img,cardAlt[c.id],'',eager)}
        </a>
        <div class="pcard-body">
          <h${h}><a href="${c.file}.html">${c.name}</a></h${h}>
          ${rating(c)}
          <p>${c.card}</p>
          <a class="button pill" href="${c.file}.html" aria-label="View product: ${c.name}">View product${icon('arrow')}</a>
        </div>
      </article>`
const collection = (catalog=false)=>`<section class="wrap collection ${catalog?'in-catalog':'block reveal'}" aria-label="Card collection">
    ${catalog?'':sectionHead('The collection','Find your card.','Every TapNoir card includes NFC, a QR code, and free shipping across the U.S.')}
    <div class="collection-grid">${cards.map(c=>productCard(c,catalog?2:3)).join('')}
    </div>
    ${catalog?'':`<div class="center">${link('catalog.html#compare','Compare all cards','button outline')}</div>`}
  </section>`
// Dark rating band shared by the home page and the catalog.
const ratingBand = `<section class="rating-band reveal" aria-labelledby="ratings-title">
    <div class="wrap">
      <div class="rating-total">
        ${eyebrow('Customer reviews','star')}
        <h2 id="ratings-title"><span>${averageRating}</span> out of 5</h2>
        ${stars(averageRating)}
        <p>Average rating from ${count(totalReviews)} customer reviews across all TapNoir cards.</p>
      </div>
      <ul class="rating-list">${cards.map(c=>`
        <li><a href="${c.file}.html#reviews"><img src="${c.img}" alt="" width="1300" height="1000" loading="lazy" decoding="async"><span><b>${c.name}</b>${rating(c,'rating light')}</span>${icon('right')}</a></li>`).join('')}
      </ul>
    </div>
  </section>`
const features = [
  ['Digital profiles','Give every person a branded page with contact details, social links, and a meeting link. Edit it without replacing the card.','digital-profile','Digital profile editor and live preview'],
  ['Lead capture','Invite a new contact to leave their name, email, and message. Find their submission in your lead inbox after the conversation.','leads','TapNoir lead inbox on a laptop and phone'],
  ['Engagement analytics','See profile views, link clicks, and activity over time. Compare the interest your profile gets before and after a big event.','analytics','TapNoir profile analytics and daily activity chart'],
  ['Team management','Manage profiles and cards in one workspace. Give each teammate their own contact details under a shared brand.','team','Team settings for brand design, members, and profiles']
]
function platform(full=false) {
  return `<section class="wrap split block ruled reveal platform" id="tour">
    <div>
      ${sectionHead('The web platform',full?'A closer look.':'After the tap.')}
      <div class="feature-list">${features.map(([name,desc],i)=>`
        <div><button type="button" aria-expanded="${!i}" aria-controls="feature-${i}">${name}<span></span></button>
          <p id="feature-${i}"${i?' hidden':''}>${desc}</p>
        </div>`).join('')}
      </div>
      ${full?btn('Request a quote'):link('platform.html','Explore the platform')}
    </div>
    <div class="screens">${features.map(([, ,file,alt],i)=>`<div${i?' hidden':''}>${photo('images/'+file+'-platform.webp',alt)}</div>`).join('')}</div>
  </section>`
}
const story = ({over,title,copy,img,alt,action='',flip=false,cls=''})=>`<section class="wrap split block ruled reveal story ${flip?'flip':''} ${cls}">
    <div>${sectionHead(over,title)}<p>${copy}</p>${action}</div>
    <div class="story-img">${photo(img,alt)}</div>
  </section>`
const teamsStory = story({over:'TapNoir for teams',title:'One brand.<br>Every introduction.',copy:'Keep every rep’s profile on brand. When someone changes roles, edit their title, links, and contact details in the web platform. Their card stays in use.',img:'assets/team.webp',alt:'Three team members with matching branded profiles and personalized NFC cards',flip:true,action:link('teams.html','Explore team cards')})
const calculator = `<section class="wrap split block ruled reveal paper">
    <div>${sectionHead('Less paper waste','Keep the card.<br>Skip the reprints.')}
      <p>How many paper cards does your team order each year? Estimate what you could save by switching to a reusable business card.</p>
    </div>
    <form class="calculator">
      <label class="slider"><span>Team members <output name="peopleOut" aria-hidden="true">25</output></span>
        <input type="range" name="people" min="1" max="500" step="1" value="25" aria-valuetext="25 team members"></label>
      <label class="slider"><span>Paper cards per person per year <output name="cardsOut" aria-hidden="true">200</output></span>
        <input type="range" name="cards" min="50" max="1000" step="25" value="200" aria-valuetext="200 cards per person"></label>
      <div><output name="total" aria-live="polite">5,000</output><span>fewer paper cards per year</span></div>
      <p>Estimate assumes all paper cards are replaced by digital sharing.</p>
    </form>
  </section>`
const questions = {
  nfc:['What is an NFC business card?','It’s a reusable physical card with a near-field communication (NFC) chip. When you hold it near a compatible phone, the phone offers to open your digital profile. A printed QR code opens the same page.'],
  app:['Do people need an app to use my card?','No. Your profile opens in a mobile browser on iPhone or Android. Your contact needs an internet connection and can use the QR code if NFC is unavailable.'],
  update:['Can I update my details without ordering a new card?','Yes. Edit your phone number, title, website, and links in your TapNoir profile. The same chip and QR code open the updated page. Changes to the printed artwork require a new card.'],
  capture:['Does a tap automatically share someone’s contact details?','No. Tapping opens your profile. Visitors choose whether to enter and submit their own contact information. You can find those submissions in the lead inbox.'],
  teams:['Can we order custom cards for our entire team?','Yes. Share your headcount, brand requirements, and preferred materials in a quote request. Each employee can have a personal profile with the company’s branding.'],
  cost:['How much do TapNoir cards cost?','Pricing depends on the card material, quantity, and design. Larger orders receive volume savings. Include your preferred finish and estimated order size in your request for a tailored quote.'],
  design:['What can we personalize?','Use your logo and brand colors on a full-color PVC card, or choose a matte black metal card with metallic gray engraving. Before production, we send a free digital proof for your approval. Your digital profile can include a photo, a title, contact information, and links.'],
  metal:['What changes when I choose metal?','The material, weight, and finish change. Both the PVC and metal cards support NFC, a QR code, an editable digital profile, scheduling, lead capture, and analytics.'],
  google:['Does the Google Review Card open a digital business card?','It opens the review form for your Google Business Profile. Choose a PVC or metal business card if you want to share personal details and collect leads.'],
  login:['Will customers need a Google account?','Customers need to sign in to Google to post a review. They choose the rating and what to write, and they decide whether to publish it.'],
  location:['Can I use review cards at multiple locations?','Yes. Use a dedicated review link for each Google Business Profile. Include the number of locations and cards per location in your quote request.'],
  stats:['Can I see how people use my profile?','The web platform shows activity such as profile views and link clicks. A profile view is different from a lead. A lead is recorded when someone submits their information.'],
  digital:['What is a digital business card?','A digital business card is an online profile with your name, title, photo, phone number, email, website, and social links. A TapNoir NFC card or QR code opens it on any phone, and your contact can save your details straight to their phone’s contacts.'],
  iphone:['Do NFC business cards work with iPhone and Android?','Yes. iPhone XS and newer read NFC automatically when the screen is unlocked, and most Android phones read NFC when it’s turned on in settings. Any phone with a camera can scan the printed QR code instead, so every contact can open your profile.'],
  battery:['Does an NFC business card need a battery or charging?','No. The NFC chip is passive. It draws power from the phone that taps it, so there’s nothing to charge and no battery to replace.'],
  secure:['Is an NFC business card secure?','The chip stores a link to your profile, not payment information or passwords. You decide what your profile shows and can change or hide details at any time from your TapNoir account.'],
  monthly:['Is there a monthly subscription?','No. TapNoir cards are a one-time purchase. Your digital profile and access to the web platform are included, with no monthly fees.'],
  shipping:['How long does shipping take?','Shipping is free anywhere in the U.S. Orders are typically delivered 3–5 business days after you approve your digital design proof.'],
  metalnfc:['Does NFC work on a metal business card?','Yes. Tap the side of the card marked with the NFC icon against the top of an iPhone or the back of an Android phone. The QR code on the card opens the same profile.'],
  allowed:['Is it OK to ask customers for Google reviews?','Yes. Google allows businesses to ask customers for reviews. Don’t offer discounts, gifts, or other incentives in exchange for a review, and ask every customer, not only the ones you expect to be happy.'],
  scan:['Where do I tap the card?','Hold the card close to the top of an unlocked iPhone or the back of a compatible Android phone. Wait for a notification and open it. If nothing appears, check NFC settings or scan the QR code with the camera.']
}
const faq=(keys,full=false,title='Common questions.')=>(pageQuestions.push(...keys),`<section class="wrap block ruled faq reveal" id="faq">
    <div>${full?sectionHead('TapNoir support','Cards &amp; platform'):sectionHead('FAQs',title)}${full?'':link('faq.html','See all FAQs')}</div>
    <div>${keys.map(key=>`<details><summary>${questions[key][0]}<span></span></summary><p>${questions[key][1]}</p></details>`).join('\n      ')}</div>
  </section>`)
// Long-form guide content for search: each guide is an H2 with a lead and supporting H3 sections.
const guide = ({over,title,lead,items,id='guide'})=>`<section class="wrap block ruled guide reveal" id="${id}">
    <div class="guide-head">${sectionHead(over,title)}<p class="lead">${lead}</p></div>
    <div class="guide-grid">${items.map(([h,p])=>`<article><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
  </section>`
const guides = {
  home:{over:'NFC business cards, explained',title:'What is an NFC digital business card?',
    lead:'An NFC digital business card is a reusable smart business card with a near-field communication chip and a printed QR code. One tap on a phone opens your digital profile, so the people you meet can save your contact details in seconds, with no app to download.',
    items:[
      ['How a tap business card works','Hold the card near the top of an iPhone or the back of an Android phone. The phone shows a notification that opens your profile in the browser. Contacts can save your details to their phone, call, email, visit your website, or book a meeting. Phones without NFC can scan the QR code.'],
      ['Digital vs. paper business cards','Paper cards get lost and go out of date the day your title or phone number changes. A <a href="nfc-business-card.html">contactless business card</a> stays current because you edit the profile, not the card. One card replaces hundreds of reprints a year.'],
      ['Metal or PVC: which card is right for you?','Choose a full-color <a href="nfc-business-card.html">PVC NFC business card</a> for everyday networking, trade shows, and sales teams. Choose a matte black <a href="metal-business-card.html">metal business card</a> with metallic engraving for executive meetings, high-ticket sales, and corporate gifts.'],
      ['More than a business card','Every TapNoir card connects to a <a href="platform.html">digital business card platform</a> with lead capture forms, scheduling links, and analytics. Collect contact details from the people you meet and see which links get the most clicks.']
    ]},
  classic:{over:'Buying guide',title:'Why choose a PVC NFC business card?',
    lead:'A custom PVC NFC business card is the most versatile way to go digital. It’s printed in full color with your logo and brand colors, it’s light enough to carry every day, and it works with virtually every modern iPhone and Android phone.',
    items:[
      ['Built for everyday networking','Bring one card to conferences, trade shows, open houses, and client meetings. Tap it as many times as you like. Your details are shared from the cloud, so you never run out of cards.'],
      ['Always up to date','Changed jobs, phone numbers, or titles? Update your digital profile in TapNoir and the same card opens your new information. No reprints, no outdated contact details.'],
      ['Turn introductions into leads','Your profile includes a contact form and scheduling link, so the people you meet can share their details or book a call. Every submission lands in your lead inbox for follow-up.'],
      ['Great for teams and real estate','Order matching cards for your whole sales team or brokerage. Each person gets their own profile under one brand. Need a premium option? See the <a href="metal-business-card.html">metal NFC business card</a>.']
    ]},
  metal:{over:'Buying guide',title:'Why professionals choose a metal business card.',
    lead:'A metal NFC business card makes a first impression that paper can’t match. TapNoir metal cards pair a matte black finish and metallic gray engraving with an editable digital profile, so your card looks premium and your information is never out of date.',
    items:[
      ['A premium, lasting finish','Metal feels solid in hand and holds up to daily use in a wallet. Matte black with metallic engraving gives your logo and name a clean, executive look.'],
      ['The executive business card','Metal business cards are popular with executives, founders, attorneys, consultants, and high-ticket sales professionals who want every introduction to stand out.'],
      ['Smart, not just heavy','Under the finish is the same smart technology as our <a href="nfc-business-card.html">PVC NFC card</a>: tap or scan to open your profile, collect leads, offer a scheduling link, and track views and clicks.'],
      ['A corporate gift people keep','Engraved metal cards make a memorable gift for clients, partners, and new hires. Order for your whole team on our <a href="teams.html">digital business cards for teams</a> page.']
    ]},
  google:{over:'Review card guide',title:'How a Google review card helps you get more reviews.',
    lead:'Most happy customers never leave a review because finding your listing takes too many steps. A Google review NFC card removes those steps. One tap or QR scan opens your Google Business Profile review form directly, while the experience is still fresh.',
    items:[
      ['Fewer steps, more reviews','No searching for your business, no wrong listings. Customers tap the card with their phone and land on the review form for your exact location.'],
      ['Works at the counter or on the go','Keep a card at checkout, on restaurant tables, at the front desk, or with technicians in the field. It works on iPhone and Android with no app required.'],
      ['Better local SEO','Recent, genuine reviews help your business build trust with customers who find you on Google Search and Google Maps. Learn how to ask in our <a href="reviews.html">guide to getting more Google reviews</a>.'],
      ['Ask the right way','Google allows you to ask for reviews but not to pay for them or ask only happy customers. Invite every customer and let them choose the rating and the words.']
    ]}
}
const intro = (over,title,copy,actions='',media='')=>`<section class="wrap intro ${media?'split':'centered'}">
    <div><h1>${title}</h1><p class="lead">${copy}</p>${actions?`<div class="actions">${actions}</div>`:''}</div>
    ${media}
  </section>`
const visual=(img,alt,cls='')=>`<div class="intro-art ${cls}">${photo(img,alt,'',true)}</div>`
const steps = (over,title,items,id='setup')=>`<section id="${id}" class="wrap block ruled reveal">
    ${sectionHead(over,title)}
    <div class="steps">${items.map(([i,h,p])=>`<div>${icon(i)}<h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
  </section>`

page('index','Home','NFC Digital Business Cards | Smart Metal & PVC Cards | TapNoir',`Smart NFC digital business cards in metal or PVC, plus Google review cards. Tap to share, no app needed. Rated ${averageRating}/5 by ${count(totalReviews)} customers. Free U.S. shipping.`,
  home+collection()+ratingBand+guide(guides.home)+platform()+teamsStory+calculator+faq(['nfc','digital','iphone','app','battery','monthly','teams','cost'],false,'NFC business card FAQs.')+closing(),
  cards[0].img,[{'@type':'ItemList',name:'TapNoir cards',itemListElement:cards.map((c,i)=>({'@type':'ListItem',position:i+1,url:domain+c.file+'.html',name:c.name}))}],
  {preload:'assets/nfccard.webp',imageAlt:'TapNoir NFC business cards beside a phone showing a digital profile'})

const compare = `<section class="wrap block ruled compare reveal" id="compare">
    ${sectionHead('Side by side','Compare TapNoir cards.')}
    <table aria-label="Compare the features of TapNoir cards">
      <thead><tr><th scope="col">Feature</th>${cards.map(c=>`<th scope="col"><a href="${c.file}.html">${c.short}</a></th>`).join('')}</tr></thead>
      <tbody>${[
        ['Customer rating',...cards.map(c=>`${c.rating} ★ <small>(${count(c.reviews)})</small>`)],
        ['Best for','Everyday networking','Executive meetings','Customer feedback'],
        ['Opens','Digital profile','Digital profile','Google review form'],
        ['NFC and QR code','Yes','Yes','Yes'],
        ['Scheduling and lead forms','Yes','Yes','No'],
        ['Profile analytics','Yes','Yes','No'],
        ['Finish','Full-color PVC','Matte black metal, metallic engraving','Printed review card'],
        ['Free design proof','Yes','Yes','Yes'],
        ['Free U.S. shipping','Yes','Yes','Yes']
      ].map(([name,...values])=>`<tr><th scope="row">${name}</th>${values.map(value=>`<td>${value}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
  </section>`
page('catalog','Catalog','Shop NFC Business Cards: Metal, PVC & Review Cards | TapNoir',`Shop smart NFC business cards in metal or PVC and Google review cards. Compare features side by side. Rated ${averageRating}/5. Free shipping across the U.S.`,
  intro('NFC business cards &amp; Google review cards','Choose your TapNoir card.','NFC business cards in PVC or metal, plus Google review cards. Free shipping across the U.S.')+
  collection(true)+ratingBand+compare+faq(['metal','metalnfc','google','design','monthly','shipping','cost'],false,'Questions before you buy.')+closing('Need help choosing?','Tell us where you’ll use your cards and how many you need.','unsure'),
  cards[0].img,[{'@type':'ItemList',name:'TapNoir card catalog',itemListElement:cards.map((c,i)=>({'@type':'ListItem',position:i+1,url:domain+c.file+'.html',name:c.name}))}],
  {pageType:'CollectionPage',preload:cards[0].img})

// Product page content. Copy is written for U.S. buyers; quantities lead to a quote, never to a price.
const shipping = 'Free shipping anywhere in the U.S. Estimated delivery is 3–5 business days after you approve your design.'
const personalize = ['After you order, share your logo, colors, and details. We prepare a digital proof before we produce your cards.',
  [['Send your details','Logo, colors, and profile info.'],['Approve your design','Review your free digital proof.'],['We produce','Your cards are made and tested.'],['You receive','Delivered to your door.']]]
const profileHighlights = [['Digital profile','included'],['One-time purchase:','no monthly fees'],['Platform access','at no extra cost'],['Works with','iPhone and Android']]
const products = [
  {title:'Custom NFC Business Card (PVC) with Digital Profile | TapNoir',
   meta:'Custom full-color PVC NFC business card with an editable digital profile. Tap or scan to share, no app. Rated 5.0/5 by 820 customers. Free U.S. shipping.',
   h1:'Custom PVC NFC Business Card',
   lead:'Your everyday business card, printed in your brand colors. Share an editable digital profile and collect contact details at conferences, sales calls, and client visits.',
   highlights:profileHighlights,
   gallery:[
     [src('product1pvc'),'White PVC NFC business card with QR code beside a phone showing a digital profile'],
     [src('product2pvc'),'Front of the white TapNoir PVC NFC business card with NFC icon and QR code'],
     [src('product3pvc'),'Digital business profile with Save Contact, email, and social links'],
     [src('product4pvc'),'Scheduling and contact form on a TapNoir digital profile'],
     [src('product5pvc'),'TapNoir platform dashboard with a PVC card and digital profile'],
     [src('product6pvc'),'Professional tapping a PVC NFC business card to share a profile'],
     ['assets/tap.webp','Sharing a digital profile by tapping a PVC card on a phone'],
     ['assets/paso3.webp','White TapNoir NFC card in its presentation box'],
     ['images/digital-profile-platform.webp','Editing a digital profile in the TapNoir web platform']
   ],
   ideal:['Independent professionals','Sales and real estate teams','Entrepreneurs and business owners','Events, trade shows, and networking'],
   other:[1,'View the metal card'],
   included:[
     ['Editable digital profile','Update your details anytime.'],
     ['Share without an app','The other person just taps their phone or scans the QR code.'],
     ['Contact info, phone, and socials','All your professional information in one place.'],
     ['Analytics and interactions','See views, clicks, and activity in TapNoir.'],
     ['Scheduling and lead forms','Turn profile visits into meetings and leads.']
   ],
   notes:['<b>Designed to connect better.</b> One physical card, an always-up-to-date profile, and a professional presentation in every interaction.'],
   heading:'A full day of introductions.<br>One card.',text:'Keep your card in your wallet between meetings. At the next booth, tap to share your details again. When the event ends, open the lead inbox and follow up with the people who shared their information.',
   storyImg:'assets/tap.webp',keys:['iphone','app','update','battery','design','monthly','shipping','metal']},
  {title:'Metal NFC Business Card: Matte Black, Engraved | TapNoir',
   meta:'Premium matte black metal business card with metallic engraving, NFC, QR code, and a digital profile. Rated 4.9/5 by 1,839 customers. Free U.S. shipping.',
   h1:'Matte Black Metal NFC Business Card',
   lead:'A first impression that feels different. Pair a high-presence metal card with an always-current digital profile where clients save your details and book time with you.',
   highlights:profileHighlights,
   gallery:[
     [src('product1metal'),'Matte black metal NFC business card with QR code beside a phone showing a digital profile'],
     [src('product2metal'),'Front of the matte black TapNoir metal business card with metallic engraving'],
     [src('product3metal'),'Digital business profile with Save Contact, email, and social links'],
     [src('product4metal'),'Scheduling and contact form on a TapNoir digital profile'],
     [src('product5metal'),'TapNoir platform dashboard with a metal card and digital profile'],
     [src('product6metal'),'Executive tapping a matte black metal NFC card to share a profile'],
     [src('product7metal'),'Branded metal cards and matching digital profiles for a team']
   ],
   ideal:['Executives and business owners','Partners, consultants, and attorneys','Real estate and high-ticket sales','Corporate gifts'],
   other:[0,'View the PVC card'],
   included:[
     ['Custom metal card','Matte black finish with metallic gray engraving.'],
     ['Editable digital profile','Update your details without replacing the card.'],
     ['NFC + QR','Share your profile with a tap or a scan.'],
     ['Contact info, phone, and socials','All your professional information in one profile.'],
     ['Scheduling and lead forms','Let contacts book meetings or leave their details.'],
     ['Analytics and interactions','See views, clicks, and interactions in TapNoir.']
   ],
   notes:['<b>A finish designed to stand out.</b> Matte black, metallic engraving, and a solid feel in hand.','<b>A first impression that feels different.</b> Combine a high-presence metal card with a digital profile that’s always up to date.'],
   heading:'A finish clients can feel.',text:'Metallic engraving on matte black gives your card a tactile detail that stands out at the conference table. Keep the design simple and let your digital profile carry the rest, from your direct line to your meeting calendar.',
   storyImg:src('product6metal'),keys:['metalnfc','metal','iphone','update','design','monthly','shipping','teams']},
  {title:'Google Review NFC Card: Get More Reviews | TapNoir',
   meta:'Get more Google reviews with a tap. NFC and QR code card opens your Google review form on any phone, no app. Rated 4.9/5 by 515 customers. Free U.S. shipping.',
   h1:'Google Review NFC Card',
   lead:'Invite customers to share their experience while it’s fresh. One tap or QR scan opens your Google review form, so nobody has to search for your business.',
   highlights:[['Opens your','Google review form'],['One-time purchase:','no monthly fees'],['Tap with NFC or','scan the QR code'],['Works with','iPhone and Android']],
   gallery:[[src('google-nfc2'),'TapNoir Google Review Card with “Rate us on Google,” NFC tap area, and QR code']],
   ideal:['Restaurants, cafés, and bars','Retail stores and showrooms','Salons, spas, and clinics','Home and field service teams'],
   other:[0,'View the PVC business card'],
   included:[
     ['Custom review card','Your branding on a durable, reusable card.'],
     ['NFC + QR','Customers tap their phone or scan the code.'],
     ['Direct link to your review form','Opens your Google Business Profile review page.'],
     ['No app required','Works in the phone’s browser on iPhone and Android.'],
     ['Ready for every location','Order a card for each counter, table, or team member.']
   ],
   notes:['<b>Make asking easy.</b> Invite honest feedback from every customer and let them choose the rating and the words.'],
   keys:['allowed','google','login','location','iphone','battery','shipping']}
]
const reviewSteps = steps('At the point of service','Make feedback easy.',[
  ['card','Present the card','After the visit, ask whether your customer would like to share feedback about their experience.'],
  ['phone','Tap or scan','The customer taps the card with an NFC phone or scans the QR code to open your location’s Google review form.'],
  ['star','Leave a review','The customer signs in if needed, chooses a rating, and writes and posts their review in their own words.']
])
const googleCTA = closing('Ready for customer feedback?','Include the number of locations and cards you’d like for each.','google')
const crumbsNav = card => `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>
    <li><a href="index.html">Home</a></li><li><a href="catalog.html">Products</a></li><li aria-current="page">${card.name}</li>
  </ol></nav>`
const gallery = (card,d) => {
  const shots = d.gallery
  const multi = shots.length>1
  return `<div class="gallery" data-gallery>
      <div class="stage">
        <span class="badge">${icon('truck')}Free shipping</span>
        <div class="track" tabindex="0" role="region" aria-label="${esc(card.name)} images${multi?'. Swipe or use the arrow keys to browse.':''}">${shots.map(([url,alt],i)=>`
          <figure class="shot">${photo(url,alt,'',!i)}</figure>`).join('')}
        </div>${multi?`
        <button class="g-arrow g-prev" type="button" aria-label="Previous image">${icon('left')}</button>
        <button class="g-arrow g-next" type="button" aria-label="Next image">${icon('right')}</button>
        <span class="g-count" aria-hidden="true"><b>1</b> / ${shots.length}</span>`:''}
      </div>${multi?`
      <div class="thumbs" role="group" aria-label="Choose an image">${shots.map(([url,alt],i)=>`
        <button type="button" aria-label="Image ${i+1} of ${shots.length}: ${esc(alt)}"${i?'':' aria-current="true"'}><img src="${url}" alt="" width="1300" height="1000" loading="lazy" decoding="async"></button>`).join('')}
      </div>`:''}
    </div>`
}
function productHero(card,d) {
  const other = cards[d.other[0]]
  return `${crumbsNav(card)}
  <section class="wrap product-hero">
    ${gallery(card,d)}
    <div class="buy">
      <p class="ship-line">${icon('truck')}Free shipping across the U.S.</p>
      <h1>${d.h1}</h1>
      <a class="rating big" href="#reviews">${stars(card.rating)}<b>${card.rating}/5</b><span>· ${count(card.reviews)} customer reviews</span></a>
      <p class="lead">${d.lead}</p>
      <div class="buy-actions" id="buy-actions">
        <button class="button buy-button" type="button" data-quote="${card.id}">Request a quote${icon('arrow')}</button>
        ${tour}
      </div>
      <ul class="checks">${d.highlights.map(([a,b])=>`<li>${icon('check')}<span>${a} <b>${b}</b></span></li>`).join('')}</ul>
      <ul class="trust">
        <li>${icon('truck')}Free shipping across the U.S.</li>
        <li>${icon('bolt')}Set up and ready to use</li>
        <li>${icon('shield')}No apps or monthly fees</li>
      </ul>
      <div class="ideal">
        <h2>Ideal for:</h2>
        <ul>${d.ideal.map(x=>`<li>${x}</li>`).join('')}</ul>
        ${link(other.file+'.html',d.other[1]+icon('arrow'),'arrow-link')}
      </div>
      <div class="accordion">
        <details open><summary><h2>Everything included</h2><span></span></summary>
          <div class="acc-body">
            <ul class="included">${d.included.map(([t,p])=>`<li>${icon('check')}<div><b>${t}</b><p>${p}</p></div></li>`).join('')}</ul>
            ${d.notes.map(n=>`<p class="note">${n}</p>`).join('')}
          </div>
        </details>
        <details><summary><h2>Shipping</h2><span></span></summary>
          <div class="acc-body"><p>${shipping}</p></div>
        </details>
        <details><summary><h2>Personalization</h2><span></span></summary>
          <div class="acc-body"><p>${personalize[0]}</p>
            <ol class="timeline">${personalize[1].map(([t,p])=>`<li><b>${t}</b><small>${p}</small></li>`).join('')}</ol>
          </div>
        </details>
      </div>
      ${devices}
    </div>
  </section>`
}
// Add real, attributable customer quotes to a product's list to show them on its page.
// Each entry: {name:'First L.', location:'Austin, TX', rating:5, text:'…'}
const customerReviews = {classic:[],metal:[],google:[]}
const reviewBand = card => {
  const list = customerReviews[card.id]
  return `<section class="rating-band product-reviews reveal" id="reviews" aria-labelledby="reviews-title">
    <div class="wrap">
      <div class="rating-total">
        ${eyebrow('Customer reviews','star')}
        <h2 id="reviews-title"><span>${card.rating}</span> out of 5</h2>
        ${stars(card.rating)}
        <p>Based on ${count(card.reviews)} customer reviews of the ${card.name}.</p>
      </div>
      ${list.length?`<ul class="quotes">${list.map(r=>`<li><blockquote>${stars(String(r.rating))}<p>“${r.text}”</p><footer><b>${r.name}</b>${r.location?` · ${r.location}`:''}</footer></blockquote></li>`).join('')}</ul>`:
      `<div class="review-cta">
        <h3>Join ${count(card.reviews)} customers who made it theirs.</h3>
        <p>Every order starts with a free design proof, so you see your card before it’s produced.</p>
        ${btn('Request a quote',card.id,'light')}
      </div>`}
    </div>
  </section>`
}
const related = card => `<section class="wrap block related reveal" aria-labelledby="related-title">
    ${sectionHead('Keep exploring','<span id="related-title">You may also like.</span>')}
    <div class="related-grid">${cards.filter(c=>c!==card).map(c=>productCard(c,3)).join('')}</div>
  </section>`
const buyBar = card => `<div class="buy-bar" role="region" aria-label="Quick quote" inert>
    <img src="${card.img}" alt="" width="1300" height="1000" loading="lazy" decoding="async">
    <div><b>${card.name}</b>${rating(card)}</div>
    <button class="button" type="button" data-quote="${card.id}">Get a quote</button>
  </div>`
cards.forEach((card,i)=>{
  const d=products[i]
  const faqTitle = (i===2?'Google review card':card.short+' NFC business card')+' FAQs.'
  const content=i===2?reviewSteps+guide(guides.google)+reviewBand(card)+related(card)+faq(d.keys,false,faqTitle)+googleCTA:
    story({over:card.short+' in use',title:d.heading,copy:d.text,img:d.storyImg,alt:'Sharing a profile from a '+card.material+' NFC business card in a meeting',action:tour})+
    guide(guides[card.id])+platform()+reviewBand(card)+related(card)+faq(d.keys,false,faqTitle)+closing('Make it yours.','Tell us about your design, quantity, and ideal delivery date.',card.id)
  const product = {'@type':'Product','@id':domain+card.file+'.html#product',name:d.h1,alternateName:card.name,description:d.meta,
    image:d.gallery.map(([url])=>domain+url),brand:{'@type':'Brand',name:'TapNoir'},manufacturer:{'@id':domain+'#organization'},
    sku:'TN-'+card.id.toUpperCase(),category:card.id==='google'?'Review cards':'NFC business cards',url:domain+card.file+'.html',
    ...(i<2?{material:card.material}:{}),...(i===1?{color:'Matte black'}:{}),
    aggregateRating:{'@type':'AggregateRating',ratingValue:card.rating,reviewCount:card.reviews,bestRating:'5',worstRating:'1'},
    additionalProperty:[{'@type':'PropertyValue',name:'Connectivity',value:'NFC and QR code'},{'@type':'PropertyValue',name:'Compatibility',value:'iPhone and Android, no app required'},{'@type':'PropertyValue',name:'Shipping',value:'Free shipping within the United States'}],
    ...(customerReviews[card.id].length?{review:customerReviews[card.id].map(r=>({'@type':'Review',author:{'@type':'Person',name:r.name},reviewRating:{'@type':'Rating',ratingValue:r.rating,bestRating:5},reviewBody:r.text}))}:{})}
  page(card.file,card.name,d.title,d.meta,productHero(card,d)+content,d.gallery[0][0],[product],
    {ogType:'product',preload:d.gallery[0][0],imageAlt:d.gallery[0][1],after:buyBar(card),images:d.gallery.map(([url])=>url)})
})

page('how-it-works','How it works','How NFC Business Cards Work: Tap, Share & Follow Up | TapNoir','How do NFC business cards work? Tap an iPhone or Android or scan the QR code to open your digital profile, save contacts, and capture leads. No app needed.',
  intro('How NFC business cards work','From a tap to a follow-up.','An NFC business card opens your digital profile in a phone’s browser with one tap. You keep the card. The person you meet takes your details with them.',tour+link('catalog.html','Explore cards'),visual('assets/paso4.webp','Tapping a TapNoir business card near a smartphone'))+
  steps('At your next meeting','Share your card in seconds.',[
    ['phone','Tap or scan','Hold your card near the top of an unlocked iPhone or the back of an NFC-enabled Android. Or scan the QR code with the camera.'],
    ['card','Open your profile','Your contact opens the notification to see your profile. They can save your information, open a link, or schedule a meeting.'],
    ['lead','Exchange details','Ask your contact to fill out your profile form. The details they submit appear in your lead inbox, ready for follow-up.']
  ],'sharing')+
  story({over:'Getting started',title:'From your logo to your wallet.',copy:'Choose a material and quantity. Share your artwork and team details, review the design, and confirm the profiles. Once your cards arrive, test the tap and QR code before your first event.',img:'assets/paso3.webp',alt:'TapNoir card in its presentation box',flip:true,action:btn(),cls:'setup'}).replace('<section ','<section id="setup" ')+
  faq(['nfc','iphone','app','scan','battery','secure','capture'],false,'How it works: FAQs.')+closing())

page('platform','Platform','Digital Business Card Platform with Lead Capture | TapNoir','Manage digital business cards online. Edit profiles, capture leads with contact forms, share scheduling links, and track views and clicks. No monthly fees.',
  intro('Digital business card platform','See what happens after the tap.','Manage your digital business cards, follow up on new leads, and see which links get clicks, all from one web dashboard.',link('#tour','Explore features','button')+link('teams.html','For teams'),visual('images/analytics-platform.webp','Profile analytics in the TapNoir dashboard'))+
  platform(true)+
  story({over:'Lead inbox',title:'Get their details, too.',copy:'At the end of a conversation, invite your contact to leave their name, email, and a short message on your profile. Open the lead inbox to see who reached out and what they asked for.',img:'images/leads-platform.webp',alt:'A contact form submission in the lead inbox',flip:true,action:tour})+
  faq(['stats','capture','update','secure','monthly','teams'],false,'Platform FAQs.')+closing('Connect your cards to TapNoir.','Tell us how many people need a digital profile.'),'images/analytics-platform.webp')

page('teams','For teams','Digital Business Cards for Teams & Companies | TapNoir','Branded NFC digital business cards for sales teams, real estate brokerages, and companies. Manage employee profiles, capture leads, and track results.',
  intro('Digital business cards for teams','Your brand at every meeting.','Give each person a digital business card with your company’s branding. Manage profiles, cards, and leads in one place.',btn('Request a team quote')+link('platform.html','See the platform'),visual('assets/team2.webp','Team profiles, cards, and member status in the web dashboard'))+
  steps('Team rollout','A card for everyone on your roster.',[
    ['team','Plan your order','Choose lightweight PVC for event teams, engraved metal for executives, or a mix of both.'],
    ['edit','Set the brand','Use consistent logos, colors, and company links. Personalize each profile with a photo, title, and direct line.'],
    ['chart','Review the results','After an event, review profile activity and link clicks. Use the details visitors submitted to follow up.']
  ])+teamsStory+calculator+faq(['teams','design','update','monthly','shipping','cost'],false,'Team order FAQs.')+closing('Planning a team rollout?','Share your headcount, preferred finish, and event date.'),'assets/team2.webp')

page('reviews','Google reviews','How to Get More Google Reviews In Person | TapNoir','How restaurants, retail stores, salons, and service businesses get more Google reviews in person with an NFC and QR code review card. Tips and a script.',
  intro('How to get more Google reviews','An easier way to ask for a review.','Want more Google reviews? Give customers a direct path to your Google review form at the end of a visit. A single reusable card can serve the entire front desk.',link('google-review-card.html','View review card','button')+btn('Request a quote','google','plain'),visual(src('google-nfc2'),'TapNoir card that opens a Google review form','review-art'))+
  steps('Use cases','Where to offer the card.',[
    ['card','Retail counters','Keep a card next to the register. After checkout, invite shoppers to share a few words about their visit.'],
    ['star','Hospitality','At checkout or when presenting the bill, offer guests a quick way to describe their experience.'],
    ['team','Field service','Carry a card to appointments. Once the work is complete, invite the customer to share feedback from their own phone.']
  ])+
  `<section class="wrap block ruled review-script reveal">
    ${eyebrow('A sample invitation')}
    <blockquote>“Thanks for visiting. Would you like to share your experience on Google? You can tap this card or scan the code.”</blockquote>
    <p>Invite honest feedback from all customers. Leave the rating and wording entirely up to them.</p>
  </section>`+
  faq(['allowed','login','location','google','iphone'],false,'Google review FAQs.')+googleCTA,src('google-nfc2'))

page('faq','FAQs','NFC Business Card FAQ: iPhone, Android & Setup | TapNoir','NFC business card FAQ: iPhone and Android compatibility, setup, security, metal cards, Google review cards, pricing, and free U.S. shipping.',
  intro('NFC business card FAQ','What would you like to know?','Find answers about NFC business cards: sharing your card, managing your digital profile, and ordering for a team.')+
  faq(Object.keys(questions),true)+closing())

writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[...pages.values()].map(({url,images})=>`  <url>
    <loc>${url}</loc>
    <lastmod>${new Date().toISOString().slice(0,10)}</lastmod>
${images.map(img=>`    <image:image><image:loc>${domain+img}</image:loc></image:image>`).join('\n')}
  </url>`).join('\n')}
</urlset>\n`)
writeFileSync('site.webmanifest',JSON.stringify({name:'TapNoir',short_name:'TapNoir',description:'NFC digital business cards and Google review cards.',start_url:'/',display:'standalone',background_color:'#ffffff',theme_color:'#0b0b0c',icons:[{src:favicon,sizes:'512x512',type:'image/png',purpose:'any'}]},null,2)+'\n')
writeFileSync('robots.txt',`User-agent: *
Allow: /

Sitemap: ${domain}sitemap.xml\n`)
