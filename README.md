# Vilma Store — Personal Sari-Sari Price Guide (PWA)

Vilma Store is a personal, installable web app (PWA) for tracking sari-sari store
products and Philippine Peso (₱) prices. One person is both the viewer and the
editor — there is **no login and no separate admin role**. Browse, search,
filter, add and edit products, review price history, print a clean price list,
and back everything up so you can move it to another device.

All data is saved **in your browser on this device** (IndexedDB, with a
localStorage fallback). Nothing is uploaded anywhere.

> **Catalog reference only:** Vilma Store is not an e-commerce store. It has no
> cart, checkout, payment, or delivery flow.

---

## Features

- **Single role** — everyone using the app can add/edit/delete products. No accounts.
- **Works offline** — installable PWA with a service worker for the app shell.
- **Local-first data** — products, categories, and price history live on the device.
- **Backup & transfer** — download a JSON backup, copy the data to the clipboard,
  or import from a file/paste on another device (replace or merge).
- **Automatic price history** — previous vs. new price is logged whenever a price changes.
- **Images stay on-device** — photos are resized/compressed and stored inline.
- **Print** — clean printable price list.
- **Mobile-friendly** UI with search, category filter, sort, and "Featured" highlights.

---

## Tech Stack

- **Frontend:** React 19 + Vite + React Router
- **Styling:** Tailwind CSS v4 + Lucide React icons
- **Storage:** IndexedDB (localStorage fallback) — no backend or database server
- **PWA:** Web App Manifest + custom service worker (`public/sw.js`)
- **Testing:** Vitest + Testing Library (jsdom)

---

## Project Structure

```text
├── public/
│   ├── manifest.webmanifest   # PWA metadata (name, icons, theme)
│   ├── sw.js                  # Service worker: offline shell + asset caching
│   ├── icons/                 # App icons (192/512/maskable/apple-touch)
│   ├── _redirects             # Netlify SPA routing fallback
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── admin/             # Stats, ProductsTable, ProductFormModal,
│   │   │                      #   CategoriesManager, PriceHistoryPanel, BackupPanel
│   │   ├── catalog/           # SearchFilterBar, CategoryChips, ProductCard,
│   │   │                      #   ProductModal, HighlightsSection, PrintablePriceList
│   │   ├── common/            # ConfirmDialog, EmptyState, LoadingState, ErrorBanner, ToastContainer
│   │   └── layout/            # Navbar, Footer
│   ├── hooks/                 # useCatalog, useToast, useInstallPrompt
│   ├── lib/                   # localStore.js (IndexedDB/localStorage + backup helpers)
│   ├── pages/                 # HomePage, ProductDetailPage, AdminDashboardPage
│   ├── services/              # productsService, categoriesService (local store backed)
│   ├── test/                  # Vitest unit & component tests
│   └── utils/                 # PHP formatting, filtering/sorting, image optimization
├── index.html
├── vite.config.js
├── vercel.json                # Vercel SPA routing fallback
└── package.json
```

---

## Local Development

```bash
npm install
npm run dev
```

Then run the tests and production build:

```bash
npm test
npm run build
```

The service worker only registers in a production build (`npm run build` +
`npm run preview`, or a deployed site), so day-to-day development stays
cache-free.

---

## Install as an App (PWA)

1. Open the deployed site in Chrome, Edge, or Android Chrome (Safari on iOS works
   via **Share → Add to Home Screen**).
2. Use the **Install App** button in the header when it appears, or the browser's
   install option.
3. The app launches standalone and keeps working offline.

The app must be served over **HTTPS** for the service worker to run
(`http://localhost` is allowed for testing).

---

## Move Data to Another Device

Your catalog is not synced automatically — it lives on one device at a time.
To transfer it:

1. On the **old device**: open **Dashboard → Backup & Transfer** and either
   **Download Backup File** or **Copy Data**.
2. On the **new device**: open the same app → **Dashboard → Backup & Transfer**,
   then **Choose Backup File** (or paste the copied text) and pick a mode:
   - **Replace everything** — the new device becomes an exact copy.
   - **Merge with current** — imported items are added/updated by id.
3. Click **Import Data**.

Keep a downloaded backup somewhere safe. Clearing the browser's site data (or
uninstalling the PWA and clearing storage) also clears the catalog.

---

## Deploying to Vercel or Netlify

1. Push this repository to GitHub (no environment variables are required now).
2. Import the repo in **Vercel** or **Netlify**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Deploy. `vercel.json` (Vercel) and `public/_redirects` (Netlify) already make
   direct links like `/product/<id>` and `/admin` work on refresh.
