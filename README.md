# yoginparmar-site

Source for Yogin Parmar's portfolio site (yoginparmar.pages.dev).

Plain HTML and CSS, built by a zero-dependency Node script.

```sh
node build.mjs        # writes dist/
npx wrangler pages deploy dist --project-name yoginparmar
```

- `src/content.mjs`: every word on the site
- `src/assets/style.css`: the design (light and dark)
- `src/public/`: favicon, OG image, `_headers`
- `tools/og.html`: source for the OpenGraph image
