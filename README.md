# TapNoir website

Open `index.html` to preview the static website. The pages work without a build step. The deployment copy in `tapnoir/dist/` includes the referenced images, font, scripts, styles, sitemap, and crawler instructions. The ZIP contains this directory’s contents.

## Content and design

Edit shared page markup in `tools/build.mjs`. Page copy and metadata live in `tools/content/en.mjs` (English) and `tools/content/es.mjs` (Spanish). Edit the CSS in `style.css` and behavior in `app.js`. To regenerate all 196 HTML pages (10 site pages and the blog, in both languages) and refresh the deployment directory, run these commands from the project root with Node.js installed.

```sh
node tools/build.mjs
node tools/stage.mjs
```

Regeneration replaces direct edits to the HTML files. The canonical domain used for metadata and the sitemap is `https://www.tapnoir.com/`. Change the `domain` constant in the generator if the public domain changes.

## Quote requests

While `quoteEndpoint` in `app.js` is empty, visitors can validate, edit, and copy requests on their device. The site sends no form data. Once a submission service is available, set the endpoint to the approved HTTPS URL and run the staging command again.

The client will POST JSON with the fields `product`, `quantity`, `name`, `email`, `phone`, `zip`, `company`, and `details` as strings. Product pages preset `product` and take `quantity` from the selected quantity tier. Product values are `classic`, `metal`, `google`, `mix`, and `unsure`. Validate the fields server-side and return a 2xx response only after accepting the request. Test a successful submission and a failed submission before public launch.

## Ratings and reviews

Each card's star rating and review count are set in the `cards` list at the top of `tools/build.mjs`. They appear on product pages, product tiles, the ratings band, the quote form, and the Product structured data (`aggregateRating`). Keep them in line with your actual review records.

To show individual customer quotes on a product page, add real, attributable reviews to `customerReviews` in the same file. Each entry takes `name`, `location`, `rating`, and `text`. Quotes also go into the page's structured data. Until a list has entries, the page shows the rating summary and a call to action.

## SEO content

Titles, meta descriptions, and H1 keyword phrases are passed to `page()` and `intro()` in `tools/build.mjs`. The long-form buying guides live in `guides`, and FAQ entries live in `questions`. Every FAQ shown on a page is also added to that page's FAQPage structured data. The build also writes `robots.txt`, `site.webmanifest`, and the sitemaps.

## Sitemaps

`sitemap.xml` is a sitemap index. It points to four sitemaps, so Google Search Console reports indexing for each section and language separately:

| File | Contents |
| --- | --- |
| `sitemap-pages-en.xml` | The 10 English site pages (home, catalog, products, how it works, platform, teams, reviews, FAQ) |
| `sitemap-blog-en.xml` | The English blog: index, 7 categories, and 80 articles |
| `sitemap-pages-es.xml` | The 10 Spanish site pages |
| `sitemap-blog-es.xml` | The Spanish blog: index, 7 categories, and 80 articles |

- **Languages:** every URL lists its English and Spanish versions plus `x-default`, matching the page's own `hreflang` tags.
- **Images:** each site page lists the product and content images inside its main content, with Spanish versions on Spanish pages. Each article lists its featured image. Blog listings list only their own share image.
- **Dates:** `lastmod` is the date the page last changed.
  - The build stores a fingerprint of every page and article in `tools/lastmod.json` and moves a date forward only when the content changes. Commit that file, or every page will get a new date on the next build.
  - An edited article gets that day's date automatically, in both the sitemap and its `dateModified` structured data.
  - To set the date by hand, add `updated: YYYY-MM-DD` to the article's front matter.
- **Search Console:** submit `https://www.tapnoir.com/sitemap.xml` once; Google finds the four sitemaps from there. `robots.txt` also points to it.

## Languages

English pages sit at the site root. Spanish pages sit under `/es/` with Spanish slugs, for example `es/tarjeta-de-presentacion-nfc.html`. Every page links to its translation with `hreflang` tags (`en-US`, `es`, and `x-default`), and the header has a language switch. The sitemap lists both versions of every page.

For an image with English text, put a Spanish copy at `<folder>/es/<same file name>`. Spanish pages use it automatically. `python3 tools/translate-images.py` recreates the Spanish product images in `images/productos/es/`. Small interface text inside phone and laptop screenshots stays in English.

## Blog

The blog has 80 articles, each in English (`/blog/`) and Spanish (`/es/blog/`). It also has 7 category pages and an RSS feed per language (`blog/feed.xml` and `es/blog/feed.xml`). The build adds BlogPosting, BreadcrumbList, and FAQPage structured data, a table of contents, related articles, and a product call to action.

- **Registry:** `tools/blog/posts.mjs` lists each article's id, English and Spanish slugs, category, promoted product, and image search query, plus the category names and descriptions. The publish date comes from the article's position in the list.
- **Article text:** `content/blog/en/<id>.md` and `content/blog/es/<id>.md`.
  - The front matter sets `title`, `seoTitle` (the build adds " | TapNoir"; keep it under 56 characters), `description` (the on-page summary), optional `meta` (the meta description when `description` is longer than 155 characters), `imageAlt`, and `keywords`.
  - After the `---` line comes the body in Markdown. It supports `:::takeaways`, `:::note`, `:::tip`, `:::warning` and `:::stat` blocks, tables, `- [x]` checklists, and blockquotes.
  - Put a product call to action with `[[cta]]` or `[[cta:metal]]`, `[[cta:teams]]`, `[[cta:platform]]`, or `[[cta:google]]`.
  - The article ends with `---faq` and `Q:`/`A:` pairs.
- **Internal links:** write `@post:<id>`, `@category:<id>`, or a page key such as `@metal`, `@faq`, or `@platform`. The build turns each one into the right URL for the article's language.
- **Images:** `images/blog/<id>.webp`, 1200×675. A Spanish version can go in `images/blog/es/`.
  - `python3 tools/fetch-blog-images.py [ids]` downloads freely licensed photos from Wikimedia Commons. `OVERRIDES` holds the search query for each article. Author and license go to `images/blog/credits.json` and appear under each photo.
  - `python3 tools/brand-blog-images.py` builds images from TapNoir product photos for: metal-nfc, share-without-app, elevator-pitch, onboarding-cards, trade-show-leads, corporate-gifts, review-link, gbp-checklist, material-footprint, and nfc-vs-qr. Running `fetch-blog-images.py` for those ids would replace them with stock photos.
- **New article:** add it to `posts.mjs`, write both Markdown files, add an image, and rebuild.
