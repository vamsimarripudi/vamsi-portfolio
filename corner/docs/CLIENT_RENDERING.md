# Client-side rendering

Corner pages can be drawn in the browser from JSON instead of arriving as
finished HTML. It is controlled by one setting:

| `CORNER_CLIENT_RENDER` | What the server sends |
|---|---|
| `0` (default) | The finished page, as before. |
| `1` | The page head (title, description, canonical, Open Graph, structured data) plus the page's JSON. The browser draws the page. |

`?ssr=1` on any page always returns the finished server page. Visitors without
JavaScript get a link to it, and the browser falls back to it if drawing fails.

## How it works

1. **Data** — `src/page-data.mjs` gathers each page's data. The same data is
   available at `GET /api/v1/pages/*` (documented in `/api/v1/openapi.json`).
2. **Drawing** — `src/page-views.mjs` turns that data into HTML with the existing
   templates (`ui.mjs`, `v3-ui.mjs`, `v3-memories-ui.mjs`, …). The server uses it
   for normal pages and the browser uses the very same files, so both produce
   identical HTML. `tests/client-render.test.mjs` checks this for every page.
3. **Shell** — in client mode `src/client-shell.mjs` keeps the head, empties the
   body, and adds the page JSON and `/client/boot.mjs`.
4. **Browser** — `public/client/boot.mjs` reads the JSON (or fetches
   `/api/v1/pages/*` if none was included), draws the page, then loads the page's
   scripts (`app.js`, `v5.js`, `v3.js`, …) in their original order, so every
   existing interaction works unchanged.

The browser can only load the template files listed in `CLIENT_MODULES` in
`src/server.mjs`. Those files must not use Node.js; feature flags reach them
through `src/runtime.mjs`, which sends only the flags in `CLIENT_ENV_FLAGS`
(never secrets). The tests fail if a browser file imports something outside the
list or reads a flag that is not sent.

## Pages drawn in the browser

Home, category, post, journal series, Pulse (`/now`), search, archive, timeline,
moments and albums, collections, guestbook, and the owner studios for guestbook
review, memories, insights, languages and wishes.

Still built on the server: stories, account and sign-in pages, legal pages, the
main Studio (`/admin`, already driven by `admin.js` and the admin API),
communications, the Diwali pages, RSS/Atom and the sitemap.

## Adding a page

1. Add a data function to `page-data.mjs` and route it in `resolvePageRoute`.
2. Add a view to `page-views.mjs` that calls the page's template.
3. In `server.mjs`, render the route with `view(res,url,pathname,'<name>',data)`.
4. Add the page to `PAGES` in `tests/client-render.test.mjs`.
