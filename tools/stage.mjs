// Copy only the deployable files and their local dependencies to the static site.
import {readFileSync, copyFileSync, mkdirSync, readdirSync} from 'node:fs'
import {dirname, join} from 'node:path'

const output = 'tapnoir/dist'
const pages = readdirSync('.').filter(file => file.endsWith('.html'))
const files = new Set([...pages, 'sitemap.xml', 'robots.txt', 'site.webmanifest', 'style.css', 'app.js', 'assets/inter-license.txt'])
for (const file of [...pages, 'style.css']) {
  const content = readFileSync(file, 'utf8')
  for (const [asset] of content.matchAll(/(?:images|assets)\/[\w-/]+\.(?:webp|png|svg|woff2)/g)) files.add(asset)
}
for (const file of files) {
  const destination = join(output,file)
  mkdirSync(dirname(destination),{recursive:true})
  copyFileSync(file,destination)
}
console.log('Staged',files.size,'files in',output)
