# Morrow Supply

A clean, dependency-free minimalist ecommerce storefront built with semantic HTML, modern CSS, and modular vanilla JavaScript.

## Features

- **Curated Catalog**: 8 studio products across `Workspace`, `Ceramics`, and `Carry` with bespoke WebP product imagery.
- **Live Filtering & Sorting**: Filter by category, search by title/material/description (`/` keyboard shortcut), and sort by featured order, price, or rating.
- **Product Quick View**: Variant/finish selection, quantity stepper, and detailed material specifications.
- **Persistent Shopping Bag**: Slide-over cart drawer with `localStorage` persistence, quantity adjustments, free-shipping progress meter ($75 threshold), and promo codes (`MORROW10`, `CRAFT15`).
- **Simulated Checkout**: Inline form validation and order confirmation receipt (`ORD-XXXXXX`).

## Local Preview

Serve the directory with any static file server (or open `index.html` directly):

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Running Tests

Requires Node.js 20+:

```bash
node --test tests/store.test.js
```

## License

[MIT](./LICENSE)
