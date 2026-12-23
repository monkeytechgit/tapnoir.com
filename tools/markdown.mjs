// Small Markdown converter for blog articles. No dependencies.
// File layout:
//   title: ...            (front matter: one "key: value" per line)
//   description: ...
//   ---
//   Markdown body
//   ---faq                (optional)
//   Q: question
//   A: answer
// Body extras:
//   :::takeaways / :::tip / :::note  ...  :::   boxed sections
//   [[cta]] or [[cta:metal]]                    product call to action (rendered by the caller)
//   [text](@classic) or [text](@post:nfc-vs-qr) internal links (resolved by the caller)

const escapeHtml = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/<[^>]+>/g,'').replace(/&[a-z]+;/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')

function inline(text, resolve) {
  let s = escapeHtml(text)
  s = s.replace(/`([^`]+)`/g,'<code>$1</code>')
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,label,url)=>{
    const href = url.startsWith('@') ? resolve(url.slice(1)) : url
    const external = /^https?:/.test(href)
    return `<a href="${href}"${external?' rel="noopener" target="_blank"':''}>${label}</a>`
  })
  s = s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
  s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g,'$1<em>$2</em>')
  return s
}

export function parseArticle(source, {resolve, cta}) {
  const text = source.replace(/\r/g,'')
  const split = text.indexOf('\n---\n')
  if (split < 0) throw new Error('Missing front matter separator')
  const meta = {}
  for (const line of text.slice(0,split).split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) meta[line.slice(0,i).trim()] = line.slice(i+1).trim()
  }
  let body = text.slice(split+5)
  const faq = []
  const faqAt = body.indexOf('\n---faq')
  if (faqAt >= 0) {
    let q = null
    for (const line of body.slice(faqAt+7).split('\n')) {
      if (line.startsWith('Q:')) q = line.slice(2).trim()
      else if (line.startsWith('A:') && q) { faq.push({q, a:line.slice(2).trim()}); q = null }
    }
    body = body.slice(0,faqAt)
  }

  const lines = body.split('\n')
  const out = []
  const toc = []
  const usedIds = new Set()
  let words = 0
  let i = 0
  const para = []
  const flush = () => {
    if (!para.length) return
    const t = para.join(' ')
    words += t.split(/\s+/).length
    out.push(`<p>${inline(t,resolve)}</p>`)
    para.length = 0
  }
  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()
    if (!trimmed) { flush(); i++; continue }
    let m
    if ((m = trimmed.match(/^(#{2,3})\s+(.*)$/))) {
      flush()
      const level = m[1].length
      let id = slugify(m[2]) || 'section'
      while (usedIds.has(id)) id += '-2'
      usedIds.add(id)
      words += m[2].split(/\s+/).length
      if (level === 2) toc.push({id, text:inline(m[2],resolve).replace(/<[^>]+>/g,'')})
      out.push(`<h${level} id="${id}">${inline(m[2],resolve)}</h${level}>`)
      i++; continue
    }
    if ((m = trimmed.match(/^\[\[cta(?::(\w+))?\]\]$/))) { flush(); out.push(cta(m[1])); i++; continue }
    if ((m = trimmed.match(/^:::(\w+)$/))) {
      flush()
      const kind = m[1]
      const inner = []
      i++
      while (i < lines.length && lines[i].trim() !== ':::') inner.push(lines[i++])
      i++
      const sub = parseArticle('x: y\n---\n'+inner.join('\n'), {resolve, cta})
      words += sub.words
      out.push(`<aside class="callout callout-${kind}" data-kind="${kind}">${sub.html}</aside>`)
      continue
    }
    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      flush()
      const ordered = /^\d+\./.test(trimmed)
      const items = []
      while (i < lines.length && (ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/).test(lines[i])) {
        let item = lines[i].replace(ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/,'')
        i++
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) item += ' ' + lines[i++].trim()
        words += item.split(/\s+/).length
        // "[x] item" renders as a checklist item.
        const checked = /^\[x\]\s+/i.test(item)
        items.push(checked ? `<li class="check">${inline(item.replace(/^\[x\]\s+/i,''),resolve)}</li>` : `<li>${inline(item,resolve)}</li>`)
      }
      out.push(`<${ordered?'ol':'ul'}>${items.join('')}</${ordered?'ol':'ul'}>`)
      continue
    }
    if (trimmed.startsWith('>')) {
      flush()
      const quote = []
      while (i < lines.length && lines[i].trim().startsWith('>')) quote.push(lines[i++].trim().replace(/^>\s?/,''))
      // Blank quoted lines split paragraphs; other line breaks are kept (email templates, signatures).
      const paras = quote.join('\n').split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean)
      words += quote.join(' ').split(/\s+/).length
      out.push(`<blockquote>${paras.map(p=>`<p>${p.split('\n').map(l=>inline(l,resolve)).join('<br>')}</p>`).join('')}</blockquote>`)
      continue
    }
    if (trimmed.startsWith('|')) {
      flush()
      const rows = []
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++].trim())
      const cells = r => r.replace(/^\||\|$/g,'').split('|').map(c=>c.trim())
      const head = cells(rows[0])
      const bodyRows = rows.slice(rows[1] && /^\|[\s:-]+\|/.test(rows[1]) ? 2 : 1).map(cells)
      words += rows.join(' ').split(/\s+/).length
      out.push(`<div class="table-wrap"><table><thead><tr>${head.map(c=>`<th scope="col">${inline(c,resolve)}</th>`).join('')}</tr></thead><tbody>${
        bodyRows.map(r=>`<tr>${r.map((c,j)=>j?`<td>${inline(c,resolve)}</td>`:`<th scope="row">${inline(c,resolve)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`)
      continue
    }
    para.push(trimmed)
    i++
  }
  flush()
  return {meta, html:out.join('\n'), toc, faq, words}
}
