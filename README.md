# TapNoir website

Open `index.html` to preview the static website. The pages work without a build step. The deployment copy in `tapnoir/dist/` includes the referenced images, font, scripts, styles, sitemap, and crawler instructions. The ZIP contains this directory’s contents.

## Content and design

Edit shared page markup, English copy, and metadata in `tools/build.mjs`. Edit the CSS in `style.css` and behavior in `app.js`. To regenerate the ten HTML pages and refresh the deployment directory, run these commands from the project root with Node.js installed.

```sh
node tools/build.mjs
node tools/stage.mjs
```

Regeneration replaces direct edits to the HTML files. The canonical domain used for metadata and the sitemap is `https://tapnoir.com/`. Change the `domain` constant in the generator if the public domain changes.

## Quote requests

While `quoteEndpoint` in `app.js` is empty, visitors can validate, edit, and copy requests on their device. The site sends no form data. Once a submission service is available, set the endpoint to the approved HTTPS URL and run the staging command again.

The client will POST JSON with the fields `product`, `quantity`, `name`, `email`, `phone`, `zip`, `company`, and `details` as strings. Product pages preset `product` and take `quantity` from the selected quantity tier. Product values are `classic`, `metal`, `google`, `mix`, and `unsure`. Validate the fields server-side and return a 2xx response only after accepting the request. Test a successful submission and a failed submission before public launch.

## Ratings and reviews

Each card's star rating and review count are set in the `cards` list at the top of `tools/build.mjs`. They appear on product pages, product tiles, the ratings band, the quote form, and the Product structured data (`aggregateRating`). Keep them in line with your actual review records.

To show individual customer quotes on a product page, add real, attributable reviews to `customerReviews` in the same file. Each entry takes `name`, `location`, `rating`, and `text`. Quotes also go into the page's structured data. Until a list has entries, the page shows the rating summary and a call to action.

## SEO content

Titles, meta descriptions, and H1 keyword phrases are passed to `page()` and `intro()` in `tools/build.mjs`. The long-form buying guides live in `guides`, and FAQ entries live in `questions`. Every FAQ shown on a page is also added to that page's FAQPage structured data. The build also writes `sitemap.xml` with image entries and today's date, `robots.txt`, and `site.webmanifest`.
