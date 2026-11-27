# Naresh & Naresh Syndicate — Django REST Backend

A lightweight, production-conscious Django + Django REST Framework + SQLite backend for the existing React product catalogue and WhatsApp enquiry platform.

- **Zero Customer PII Stored:** No customer names, phone numbers, addresses, IPs, or cart records are stored in the database.
- **Anonymous Product Analytics:** Tracks `PRODUCT_VIEW`, `ADD_TO_CART`, and `WHATSAPP_ENQUIRY` click events.
- **Single Super Admin Control:** Secured via custom `create_superadmin` management command and DRF Token Authentication.

---

## 1. Setup & Installation

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:
- **Windows PowerShell:** `.\.venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source .venv/bin/activate`

Install dependencies:
```bash
pip install -r requirements.txt
```

Configure environment variables:
```bash
cp .env.example .env
# Edit .env and set a strong DJANGO_SECRET_KEY
```

---

## 2. Database Migrations & Super Admin Creation

Run SQLite migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

Create the single initial Super Admin securely (prompts interactively for username, email, and hidden password):
```bash
python manage.py create_superadmin
```
> Running `create_superadmin` a second time is automatically blocked to prevent duplicate Super Admin accounts.

---

## 3. Running the Server

### Development
```bash
python manage.py runserver 8000
```
- API Base: `http://localhost:8000/api/`
- Health Check: `http://localhost:8000/api/health/`
- Django Admin: `http://localhost:8000/django-admin/`

### Production Security Checklist
1. Set `DJANGO_DEBUG=False` in `.env`.
2. Set a cryptographically strong `DJANGO_SECRET_KEY`.
3. Set `DJANGO_ALLOWED_HOSTS` to your domain(s).
4. Set `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` to your production HTTPS frontend origin.
5. Enable HTTPS flags (`SECURE_SSL_REDIRECT=True`, `SESSION_COOKIE_SECURE=True`, `CSRF_COOKIE_SECURE=True`).
6. Serve behind a reverse proxy (Nginx/Caddy) with TLS/HTTPS and serve `/media/` directly.

---

## 4. SQLite Database Backup Instructions

Because SQLite is a single-file database (`db.sqlite3`), use SQLite's online backup command (safe even while the server is running):

```bash
python -c "import sqlite3; src=sqlite3.connect('db.sqlite3'); dst=sqlite3.connect('backup_db.sqlite3'); src.backup(dst); dst.close(); src.close()"
```
Back up both the SQLite database file and the `media/` directory regularly.

---

## 5. Running Tests

```bash
python manage.py test tests --verbosity=2
```

---

## 6. API & React Integration Documentation

See [API_DOCS.md](./API_DOCS.md) for complete endpoint references and React `fetch` examples.
