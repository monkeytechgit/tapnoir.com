# TapNoir website

Open `index.html` to preview the static website. The pages work without a build step. GitHub Pages publishes the site from the root of this repository at `https://www.tapnoir.com/`. There is no separate deployment folder: the generated HTML, sitemaps, `robots.txt`, and favicons live at the root.

## Content and design

Edit shared page markup in `tools/build.mjs`. Page copy and metadata live in `tools/content/en.mjs` (English) and `tools/content/es.mjs` (Spanish). Edit the CSS in `style.css` and behavior in `app.js`. To regenerate all 196 HTML pages (10 site pages and the blog, in both languages), run this command from the project root with Node.js installed, then commit and push.

```sh
node tools/build.mjs
```

Regeneration replaces direct edits to the HTML files. The canonical domain used for metadata and the sitemap is `https://www.tapnoir.com/`. Change the `domain` constant in the generator if the public domain changes.

## Quote requests

The quote form saves each request in the Supabase table `public.quote_requests`, the same table the TapLoop form uses. The table's existing `platform` column tells the sites apart: TapNoir rows have `'tapnoir'`, next to the existing `'taploop'` (the default) and `'holatap'`. The other tables in that database (orders, users, digital cards, NFC cards) are not used by this site.

- **Database setup:** run `supabase/migrations/20261227000000_platform_tapnoir.sql` once (SQL Editor, or `supabase db query --linked -f <file>`).
  - It adds `'tapnoir'` to the allowed `platform` values of `quote_requests`, `orders`, and `stripe_events`.
  - It adds the optional `postal_code`, `locale`, and `source_page` columns to `quote_requests`.
  - The insert policy for the website ("Allow public quote request inserts") already exists.
- **Browser settings:** `quoteEndpoint` and `quoteKey` at the top of `app.js`. The publishable key is meant to be public; the database policy limits it to inserting TapNoir requests. Set `quoteEndpoint` to `''` to turn sending off, so visitors can only copy their request.
- **Saved fields:**

  | Form field | Column |
  | --- | --- |
  | Product | `solution_type`: `pvc`, `metal`, `google`, `mix`, or `unsure` |
  | Quantity | `approximate_quantity` |
  | Name | `full_name` |
  | Email | `email` |
  | Phone | `phone` |
  | Company | `company` |
  | ZIP code | `postal_code` |
  | Project details | `message` |

  The site also saves `locale` (`en-US` or `es-MX`) and `source_page`, the page path.
- **Email:** each request is also emailed with EmailJS (service `service_gshjpyg`, template `template_y4y0gl8`). The settings are in `emailjs` at the top of `app.js`.
  - Template fields: `title`, `nombre`, `empresa`, `correo`, `telefono`, `producto`, `cantidad`, `entrega` (the ZIP code), and `descripcion`. The site also sends `reply_to`, `plataforma`, and `pagina`.
  - `title` starts with "TapNoir |" and says which site sent the request.
  - The database row and the email go out at the same time. The visitor sees the confirmation if at least one of them arrives.
- **Spam:** a hidden `website` field catches simple bots. Their requests are not sent.
- **If sending fails,** the visitor sees an error and can copy the request instead.

## Store and checkout

Each product page has a buy box (packs, quantity, add to cart) and every page has a cart drawer. Payment happens on Stripe Checkout.

- **Markets:** the Spanish site sells in Mexico (MXN, shipping to Mexico only). The English site sells in the U.S. (USD, shipping to the U.S. only). Each market keeps its own cart in the browser (`tapnoirCart_mx`, `tapnoirCart_us`).
- **Prices** live in two places that must match:
  - `tools/content/shop.mjs`: the prices shown on the site, the struck-through regular prices, and the purchase limits.
  - `CATALOG` in `supabase/functions/checkout-tapnoir/index.ts`: the prices that are charged. Mexico uses the Stripe price IDs. The U.S. uses the same Stripe products with USD amounts set in the function.
  - The function never trusts the browser: it recalculates every amount, and it cancels the session if Stripe's total does not match the catalog.
- **Limits:** up to 999 cards per product and order; the last price tier applies from its minimum up. Teams of 10+ (PVC, metal) and orders over 50 (Google) also see an optional link to request special pricing. The limit (`max`) and that threshold (`quoteFrom`) are in `shop.mjs`; `max` must match `CATALOG` in the function.
- **Flow:**
  1. The cart sends the products and quantities to `checkout-tapnoir`.
  2. The function saves the order in `orders` and `order_items` with `platform = 'tapnoir'`, and creates the Stripe Checkout session (free shipping, 3–5 business days, phone required).
  3. After paying, Stripe returns the customer to `/es/compra-exitosa.html` or `/order-confirmed.html`. The page asks the function for the real payment status and shows the thank-you message with the order number.
  4. If the customer cancels, they return to the page they left with their cart saved.
- **Logos and designs:** each product's buy box has an optional file field (PNG, JPG, WEBP, GIF, SVG, PDF, AI, EPS, up to 10 MB). The Google review card also has an optional review link field.
  - The file stays in the visitor's browser (IndexedDB) until checkout.
  - At checkout, `checkout-tapnoir` adds a row to `order_files` and returns a signed upload URL. The browser uploads the file to the `order-files` bucket at `tapnoir/<order number>-<order id>/<line>-<file name>`, then opens Stripe.
  - The review link is saved in `order_review_links`.
  - Items without a file keep `logo_pending = true`. Google items without a link keep `review_link_pending = true`.
  - When the payment arrives, `stripe-webhook-tapnoir` checks Storage and marks each file `uploaded` or `missing`. A missing file sets `logo_pending` back to true.
- **Webhook:** `stripe-webhook-tapnoir` marks orders as paid, failed, expired, refunded, or disputed.
  - Stripe endpoint URL: `https://ejhkjyofrazyxtxkohfo.supabase.co/functions/v1/stripe-webhook-tapnoir`
  - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`, `charge.dispute.created`.
- **Secrets** (Supabase, never in this repo): `STRIPE_SECRET_KEY_TAPNOIR` and `STRIPE_WEBHOOK_SECRET_TAPNOIR`.
- **Deploy the functions:**

  ```sh
  supabase functions deploy checkout-tapnoir --no-verify-jwt --project-ref ejhkjyofrazyxtxkohfo
  supabase functions deploy stripe-webhook-tapnoir --no-verify-jwt --project-ref ejhkjyofrazyxtxkohfo
  ```

- **Regular prices:** only show a struck-through price that the product really sold at. Consumer laws in Mexico (PROFECO) and the U.S. (FTC) require it.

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
