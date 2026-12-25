# دسترنج (Dastranj)

An online shop for دسترنج, an Iranian raw honey brand, in Persian first with English as a second language: catalogue, cart, checkout, customer accounts, recipes, a journal and an admin area. Built with Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui and a SQLite-compatible database through Drizzle.

Persian pages are at `/`, English ones at `/en`. The original four-scene product page is at `/experience`, in English. Its images and video still load from their original addresses.

## Run it

You need Node 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run db:setup
npm run dev
```

Before `db:setup`, put an email address and a password of at least 12 characters into `.env.local` as `ADMIN_EMAIL` and `ADMIN_PASSWORD`. That creates your administrator account. Only a hash of the password is stored, so remove both from the file afterwards. Then open <http://localhost:3000> and sign in; the admin area is at `/admin`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Production build, then serve it. The build runs `db:setup` first |
| `npm run lint`, `npm run typecheck` | Checks |
| `npm run db:setup` | Applies migrations, adds sample content to an empty database, creates the administrator |
| `npm run db:generate` | Writes a migration after you change `lib/db/schema.ts` |

## Settings

Environment variables are listed in `.env.example`. Never commit the filled-in file.

| Variable | Needed | What for |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | In production | Public address, used in metadata, the sitemap and share images |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | On hosts without a disk | The hosted database |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Once | The first administrator |

Contact email, social links, shipping prices and the sample notice are edited at `/admin/settings`.

## Put it online

**On a server with a disk**, the default SQLite file (`data/hiven.db`) is enough. Back it up: it holds the orders, and uploaded images too.

**On Vercel** or another serverless host, files don't persist, so create a database at [Turso](https://turso.tech) and set the two `TURSO_` variables before the first build. Without them the site still deploys, as a read-only preview: people can browse and fill a cart, and every form explains that it can't save yet.

## Before you open

- **Payments.** None are connected. See below.
- **Email.** Nothing is sent. Contact messages, newsletter sign-ups and orders appear in the admin area. That also means there is no address verification and no password reset by email.
- **Products.** The twelve products, their prices, colour readings, origins and tasting notes are samples, marked as such on each page. Replace them, or check them against real batches and switch off "Sample listing" on each one. Then switch off the sample notice in settings.
- **Policies.** Privacy, terms, and shipping and returns are drafts that describe how this site behaves. Have them checked for the places you sell in.
- **Sales tax** isn't calculated.
- **The English name.** "Dastranj" is a transliteration of دسترنج. If you write it another way, change it in the places listed under [Two languages](#two-languages).

### Taking payments

`placeOrder` in `lib/actions/cart.ts` checks prices and stock against the database, reserves the stock and saves the order as "Awaiting payment". It never charges anyone and never marks an order as paid. An administrator can do that by hand on the order's page.

Prices are whole tomans. To connect an Iranian payment gateway:

1. After the order is saved, create a payment for the order's total and send the customer to it. Most gateways count in rials, so multiply by ten.
2. Add a webhook route that verifies the provider's signature, then sets that order's status to `paid`. Don't trust the browser's return trip for this.
3. Cancel orders that are never paid, so their stock goes back on sale.
4. Change the "Review" step in `components/store/checkout-form.tsx` and the wording in `components/store/order-detail.tsx`.

## Where things are

```
app/[lang]/(store)  Pages customers see, in both languages
app/[lang]/admin   Admin pages. Each one checks for an administrator itself
app/experience     The four-scene product page, full screen
app/media/[id]     Serves images uploaded in the admin area
components/store   Shop components
components/admin   Admin components
components/ui      shadcn/ui, adjusted to the brand
components/experience  The four-scene page: markup, styles and the animation (`story.ts`)
components/reactbits  Three interactive parts from React Bits, with a note in each on what was changed
lib/actions        Everything that writes data (server actions)
lib/data           Everything the shop reads, cached
lib/admin          What the admin area reads, uncached, and its form rules
lib/db             Schema, connection and sample content
lib/honey.ts       The Pfund colour scale, and the light, jar and harvest time that go with each honey
lib/finder.ts      How the honey finder ranks an answer
lib/loading.ts     Decides when the loading screen shows. The screen is `components/store/loader.tsx`
lib/i18n.ts        Languages, digits and addresses. `lib/format.ts` has money and dates
public/images      Photographs. The jars with the brand's label are in `dastranj`
public/fonts       The two typefaces, with their licence
```

Pages are cached and refresh when something is saved in the admin area or an order is placed (`lib/data/changed.ts`). If a customer opens a page at the moment of a save, it can show the old details for about three seconds. Checkout always uses the database. If you change the database some other way, the shop can take up to an hour to notice.

## Two languages

- Every page lives under `app/[lang]`. `next.config.ts` serves Persian at addresses without a language and sends `/fa/…` to them. The rule has to stay in both `beforeFiles` and `afterFiles`: on Vercel, clicks need the first and forms need the second. `next start` is happy with just one of them, so a local test won't show the mistake.
- Text sits next to its translation: `t("سبد", "Cart")`. Links go through `Link` in `components/store/lang.tsx`, which keeps people in their language.
- Products, recipes and articles have Persian fields and optional English ones in the admin area. If English is missing, the English page shows the Persian text.
- Layout uses logical directions only (`ms-4`, `start-0`), so one set of styles serves both. Icons that point somewhere get the `flip` class.
- Dates are in the Solar Hijri calendar and digits are Persian on Persian pages. Customers can type digits either way.
- The brand name is in `lib/site.ts` (`name`), in a few sentences and page descriptions (search for `دسترنج` and `Dastranj`), and on the jar labels in `public/images/dastranj`. The credit at the foot of every page is in `lib/site.ts` too (`maker`).
- Some names inside the code still say `hiven`: the database file, the session cookie and the product codes. Customers' carts, sign-ins and past orders depend on them, so they stay.

## How the interface works

- **One colour scale.** Each honey has a Pfund reading. It decides the colour of the room its page opens in, the jar's place in every line-up and its place on the story page. Set it on the product in the admin area and the rest follows.
- **A jar on a clear background** is what lets a honey appear in the finder, on the gift tray and next to recipes. They're in `public/images/dastranj/cutout-*.webp` and listed in `lib/honey.ts`. A product without one uses its photograph, and doesn't appear in those places.
- **Everything reads the database.** The finder, the gift builder, the year at the hives and the recipe links are built from products and recipes, so changes in the admin area show up there too.
- **The loading screen** shows when someone opens or reloads the shop, not when they move between pages. It waits for the fonts, the animation code and every picture on that page, and the percentage is the share of those that have arrived. After nine seconds it opens the page anyway. It never shows in the admin area or on `/experience`.
- **Motion** answers something the visitor did, or brings a section in once as it's reached. It uses [Motion](https://motion.dev) and the browser's view transitions, and it's cut to a minimum for people who ask their device for less motion.

## What keeps it fast

Every shop page is built ahead of time, and Lighthouse scores were taken on the production build with its phone and desktop profiles. If you add to a page, these are the habits that hold the score:

- **Filters live in the address and are read in the browser.** Wrap such a page in `ByAddress` (`components/store/address.tsx`) and use `useAddress`, so the page itself can stay ready-made.
- **Sections below the first screen** go in `Part` (`components/store/part.tsx`). The browser lays them out when they come near, and their buttons are wired up separately.
- **Panels, dialogs and messages** load their code when the browser is idle or when they're first opened (`components/store/apart.ts`).
- **Pictures** need a truthful `sizes`: the width they're shown at, not the width of the screen. The one that opens the page gets `eager`.
- **One font file for each language** in `public/fonts`, cut to the characters the shop uses.
- `npm run build` ends with `scripts/compile-hint.ts`, which lets Chrome prepare the start-up code while it downloads.

`npm run build && npm start`, then run Lighthouse in a private window, so extensions don't count.

The [React Bits](https://reactbits.dev) parts are under the MIT licence with the Commons Clause: fine to use in this shop, not to sell as a component library.

## Images

Jar pictures were made from the brand's own jar render, with Persian labels set on top. The breakfast table, the winter table, the honey surface, the propolis bottle and the gift box are AI generated. The rest are stock photographs from Unsplash and Freepik. All of this is listed at `/credits`. Freepik's free licence asks for that credit, so keep the page, or replace those photographs.
