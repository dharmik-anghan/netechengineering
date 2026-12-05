# NETech Engineering website

A one-page site for NETech Engineering, a solar design and engineering consultancy. It's built with [Vite](https://vite.dev) using plain HTML, CSS and JavaScript, with no framework.

## Run it

```sh
cd web
npm install
npm run dev       # local dev server
npm run build     # production build into web/dist/
npm run preview   # serve the build locally
```

Only the built output works as a website. Don't serve the `web/` folder itself: the page expects `public/` to be at the site root, and only the build puts it there.

**Netlify:** set the base directory to `web`. `web/netlify.toml` then tells Netlify to run `npm run build` and publish `dist`. For any other static host, upload the contents of `web/dist/`.

## Where things are

| Path | What it is |
| --- | --- |
| `web/index.html` | The whole page: content, brand colours (the `:root` block at the top) and page-specific CSS |
| `web/credits.html` | Photo credits and licences, linked from the footer |
| `web/public/assets/` | The shared design system (CSS, JS, layout, motion, icons). Treat it as a library and don't edit it |
| `web/public/assets/img/` | Photos as WebP files in several sizes |
| `web/public/img/` | Logo mark, favicon and Apple touch icon |
| `web/public/share.jpg` | The image shown when the link is shared (Open Graph) |
| `web/scripts/` | Image helper scripts (`prepare-images.mjs` for the logo, `photos-webp.mjs` for photos) |

## Common edits

**WhatsApp number or pre-filled message.** Each WhatsApp link has the form `https://wa.me/919924476979?text=...`. Search for `wa.me/` in `web/index.html` and `web/credits.html` and replace all of them. The number is also written out in the contact section's text.

**Instagram and email.** Search for `instagram.com/netechengineering` and `engineeringnetech@gmail.com` in `web/index.html`.

**Photos.** The current photos are stand-ins from Wikimedia Commons. Replace them with the client's own project photos:
1. Export each photo as WebP at 640, 960, 1280 and 1600 px wide. Make the hero photo up to 2400 px.
2. Update the `src` and `srcset` attributes on the matching `<img>` in `web/index.html`.
3. Remove any Commons photo you no longer use from `web/credits.html`.

## Still to do

- Confirm that the WhatsApp number is Indian (the site assumes the +91 country code).
- Once the domain is known, uncomment the canonical `<link>` near the top of `web/index.html` and put the real domain in it.
- Replace the stand-in photos with real project photos.
