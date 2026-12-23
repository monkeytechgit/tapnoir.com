// Copy only the deployable files and their local dependencies to the static site.
// Run after node tools/build.mjs:  node tools/stage.mjs
import {readFileSync, copyFileSync, mkdirSync, readdirSync, statSync, existsSync, rmSync} from 'node:fs'
import {dirname, join} from 'node:path'

const output = 'tapnoir/dist'
// Pages live at the root (English), in es/ (Spanish), and in blog/ and es/blog/ (articles).
const walk = dir => readdirSync(dir).flatMap(name => {
  const path = dir === '.' ? name : join(dir, name)
  return statSync(path).isDirectory() ? walk(path) : [path]
})
const generated = ['.', 'es', 'blog'].filter(existsSync).flatMap(dir => dir === '.' ? readdirSync('.').filter(f => statSync(f).isFile()) : walk(dir))
const pages = generated.filter(file => file.endsWith('.html'))
const feeds = generated.filter(file => file.endsWith('feed.xml'))
const files = new Set([...pages, ...feeds, ...readdirSync('.').filter(f => /^sitemap.*\.xml$/.test(f)), 'robots.txt', 'site.webmanifest', 'style.css', 'app.js', 'assets/inter-license.txt'])
for (const file of [...pages, 'style.css']) {
  const content = readFileSync(file, 'utf8')
  for (const [asset] of content.matchAll(/(?:images|assets)\/[\w\-/]+\.(?:webp|png|jpg|svg|woff2)/g)) files.add(asset)
}
// Start from an empty folder so deleted or renamed pages are not left behind.
rmSync(output, {recursive: true, force: true})
for (const file of files) {
  if (!existsSync(file)) { console.warn('Missing file referenced by the site:', file); continue }
  const destination = join(output, file)
  mkdirSync(dirname(destination), {recursive: true})
  copyFileSync(file, destination)
}
console.log('Staged', files.size, 'files in', output)
