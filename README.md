# POS

A point-of-sale screen in React that reads its products, customers and coupons from a Frappe/ERPNext site.

## Features

- Product list with search
- Order panel with quantities
- Pick or create a customer
- Coupon codes
- Payment method and payment dialog

## Stack

React 19, Vite, Tailwind CSS 4

## Run it locally

You need Node.js 24 (see `.nvmrc`).

```bash
git clone https://github.com/Ashutosh-Neupane/pos.git
cd pos
npm install
npm run dev
```

Open <http://localhost:5173>.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | Run ESLint |

## Structure

```
src/
├── pages/Menu.jsx                Main screen
└── components/
    ├── ProductComponets/         Product cards and search
    ├── OrderComponents/          Current order
    ├── Payment/                  Payment method and dialog
    ├── Customer.jsx
    └── Coupons.jsx
```

## Backend

The API address (`https://hg.dndts.net`) is written directly in the components, so the screen needs that site to be reachable. To use another Frappe site, replace the address in `src/`.
