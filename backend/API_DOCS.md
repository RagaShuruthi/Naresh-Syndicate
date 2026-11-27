# API Documentation & React Integration Guide

Base URL (Development): `http://localhost:8000`

All responses follow a consistent JSON envelope (`success: true/false`).

---

## 1. Public Catalogue APIs

### `GET /api/products/`
Returns paginated active & available products.

**Query Parameters:**
- `page` (int, default `1`)
- `page_size` (int, default `12`, max `100`)
- `search` (string, case-insensitive match on `product_name`)
- `category` (category `id` or `slug`)
- `min_price` / `max_price` (decimal, filters by effective price)
- `ordering` (`price`, `-price`, `created_at`, `-created_at`, `product_name`, `-product_name`)

**Example React Fetch:**
```js
const res = await fetch('http://localhost:8000/api/products/?search=overlock&min_price=10000&page=1');
const data = await res.json();
// data.results -> array of products
// product.product_image_url -> full absolute URL to product image
```

### `GET /api/products/<id>/`
Returns a single active & available product.

### `GET /api/featured-products/`
Returns active, available, and featured products.

### `GET /api/categories/`
Returns active categories with `product_count`.

### `GET /api/categories/<id>/`
Returns details of a single active category.

---

## 2. Anonymous Analytics Tracking API

### `POST /api/analytics/track/`
Records anonymous user interaction events. **No customer personal data is collected or stored.**

**Allowed `event_type` values:**
- `PRODUCT_VIEW`
- `ADD_TO_CART`
- `WHATSAPP_ENQUIRY`

**Request Body:**
```json
{
  "event_type": "WHATSAPP_ENQUIRY",
  "product_id": 1,
  "category_id": 1
}
```

**Example React Integration:**
```js
export function trackAnalyticsEvent(eventType, productId = null, categoryId = null) {
  return fetch('http://localhost:8000/api/analytics/track/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event_type: eventType,
      product_id: productId,
      category_id: categoryId,
    }),
  }).catch(() => {});
}

// 1. On product detail view:
trackAnalyticsEvent('PRODUCT_VIEW', product.id, product.category);

// 2. On LocalStorage cart addition:
trackAnalyticsEvent('ADD_TO_CART', product.id, product.category);

// 3. On "Enquire via WhatsApp" click (before opening wa.me):
trackAnalyticsEvent('WHATSAPP_ENQUIRY', product.id, product.category);
```

---

## 3. Super Admin Authentication APIs

All `/api/admin/...` endpoints (except login) require:
`Authorization: Token <your_token>`

### `POST /api/admin/login/`
```js
const res = await fetch('http://localhost:8000/api/admin/login/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
});
const { token, user } = await res.json();
localStorage.setItem('admin_token', token);
```

### `POST /api/admin/logout/`
Invalidates the current token.

### `GET /api/admin/me/`
Verifies the authenticated Super Admin session.

---

## 4. Super Admin Catalogue Management APIs

- `GET /api/admin/products/` — List all products (including unavailable)
- `POST /api/admin/products/` — Create product (`multipart/form-data` for `product_image`)
- `GET / PATCH / PUT / DELETE /api/admin/products/<id>/` — View, update price/stock/availability/image, or delete product
- `GET /api/admin/categories/` — List all categories
- `POST /api/admin/categories/` — Create category (`multipart/form-data` for `category_image`)
- `GET / PATCH / PUT / DELETE /api/admin/categories/<id>/` — View, update, or delete category

**Example Product Upload (Multipart FormData):**
```js
const formData = new FormData();
formData.append('product_name', 'Juki DDL-8700');
formData.append('price', '32000.00');
formData.append('category', categoryId);
formData.append('is_available', 'true');
formData.append('product_image', imageFile);

await fetch('http://localhost:8000/api/admin/products/', {
  method: 'POST',
  headers: { Authorization: `Token ${localStorage.getItem('admin_token')}` },
  body: formData,
});
```

---

## 5. Super Admin Analytics & Export APIs

> **Metric Note:** `whatsapp_enquiry_clicks` measures user intent (button clicks) and does not confirm that the customer actually sent the message inside WhatsApp.

- `GET /api/admin/analytics/overview/` — Totals + top viewed, top added-to-cart, top enquired products
- `GET /api/admin/analytics/daily/?days=30` — Daily & monthly breakdown
- `GET /api/admin/analytics/products/` — Per-product views, cart additions, and WhatsApp enquiry clicks
- `GET /api/admin/analytics/enquiries/` — WhatsApp enquiry clicks by product, category, and date
- `GET /api/admin/analytics/export/?export_format=csv` — Download CSV report
- `GET /api/admin/analytics/export/?export_format=xlsx` — Download Excel (`.xlsx`) report
