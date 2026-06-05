# InventoryOS — Full-Stack Inventory & Order Management System

A production-ready inventory and order management system built with **React**, **FastAPI**, **PostgreSQL**, and **Docker**.

---

## Tech Stack

| Layer         | Technology                          |
|---------------|-------------------------------------|
| Frontend      | React 18 + Vite + React Router v6   |
| Backend       | Python 3.11 + FastAPI               |
| Database      | PostgreSQL 16                       |
| Container     | Docker + Docker Compose             |
| Proxy/Serve   | Nginx (frontend)                    |
| ORM           | SQLAlchemy 2.0 + Pydantic v2        |

---

## Project Structure

```
inventory-system/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── products.py     # Product CRUD
│   │   │   ├── customers.py    # Customer CRUD
│   │   │   ├── orders.py       # Order management + stock deduction
│   │   │   └── dashboard.py    # Stats + low-stock alerts
│   │   ├── main.py             # FastAPI entry point
│   │   ├── models.py           # SQLAlchemy ORM models
│   │   ├── schemas.py          # Pydantic validation schemas
│   │   ├── database.py         # DB connection + session
│   │   └── config.py           # Environment settings
│   ├── Dockerfile
│   ├── .dockerignore
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx   # Stats overview + low stock
│   │   │   ├── Products.jsx    # Product CRUD UI
│   │   │   ├── Customers.jsx   # Customer management UI
│   │   │   ├── Orders.jsx      # Order list + creation
│   │   │   └── OrderDetail.jsx # Order detail view
│   │   ├── components/
│   │   │   └── Sidebar.jsx     # Navigation
│   │   ├── utils/
│   │   │   └── api.js          # Axios API client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── vite.config.js
│   └── package.json
├── postgres/
│   └── init.sql
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Quick Start (Docker)

### Prerequisites
- Docker ≥ 24.x
- Docker Compose v2 (bundled with Docker Desktop)

### 1. Clone & configure

```bash
git clone <your-repo-url>
cd inventory-system

# Create environment file
cp .env.example .env

# Edit credentials (optional — defaults work fine locally)
nano .env
```

### 2. Build & run

```bash
docker compose up --build
```

This will:
1. Start PostgreSQL and wait until healthy
2. Start the FastAPI backend (auto-creates all DB tables)
3. Build and serve the React frontend via Nginx

### 3. Open the app

| Service   | URL                             |
|-----------|---------------------------------|
| Frontend  | http://localhost:3000           |
| Backend API | http://localhost:8000         |
| API Docs  | http://localhost:8000/docs      |
| DB        | localhost:5432 (postgres/postgres) |

---

## API Reference

### Products

| Method | Endpoint              | Description           |
|--------|----------------------|-----------------------|
| GET    | `/products`           | List all products     |
| POST   | `/products`           | Create product        |
| GET    | `/products/{id}`      | Get product by ID     |
| PUT    | `/products/{id}`      | Update product        |
| DELETE | `/products/{id}`      | Delete product        |

**Create Product body:**
```json
{
  "name": "Widget Pro",
  "sku": "WGT-001",
  "price": 29.99,
  "quantity": 100,
  "description": "Optional description"
}
```

### Customers

| Method | Endpoint              | Description           |
|--------|----------------------|-----------------------|
| GET    | `/customers`          | List all customers    |
| POST   | `/customers`          | Create customer       |
| GET    | `/customers/{id}`     | Get customer by ID    |
| DELETE | `/customers/{id}`     | Delete customer       |

**Create Customer body:**
```json
{
  "full_name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1 555 000 0000"
}
```

### Orders

| Method | Endpoint           | Description                          |
|--------|-------------------|--------------------------------------|
| GET    | `/orders`          | List all orders                      |
| POST   | `/orders`          | Create order (auto-deducts stock)    |
| GET    | `/orders/{id}`     | Get order with items                 |
| DELETE | `/orders/{id}`     | Cancel order (restores stock)        |

**Create Order body:**
```json
{
  "customer_id": 1,
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 3, "quantity": 1 }
  ],
  "notes": "Urgent delivery"
}
```

### Dashboard

| Method | Endpoint      | Description                        |
|--------|--------------|-------------------------------------|
| GET    | `/dashboard` | Stats + low stock + recent orders   |

---

## Business Logic

- **Unique SKU** — duplicate SKUs are rejected (409 Conflict)
- **Unique Email** — duplicate customer emails rejected (409 Conflict)
- **Non-negative stock** — quantity cannot go below 0
- **Inventory check on order** — orders are blocked if stock is insufficient
- **Auto stock deduction** — placing an order reduces product quantity
- **Auto total calculation** — order total is computed server-side
- **Stock restoration** — cancelling an order restores quantities

---

## Development (Without Docker)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Set env vars
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inventory_db"

uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev   # Starts at http://localhost:5173
```

> For local dev, set `VITE_API_URL=http://localhost:8000` in `frontend/.env`

---

## Deployment Options

### Render.com (Recommended — Free Tier)

1. Push this repo to GitHub
2. Create a PostgreSQL database on Render
3. Deploy backend as a **Web Service** (Docker)
   - Set `DATABASE_URL` from the Render Postgres connection string
4. Deploy frontend as a **Static Site** or Docker service

### Railway

```bash
railway init
railway up
```

Add PostgreSQL plugin, set `DATABASE_URL` env var.

### Fly.io

```bash
fly launch
fly postgres create
fly secrets set DATABASE_URL=...
fly deploy
```

---

## Environment Variables

| Variable          | Default                          | Description              |
|-------------------|----------------------------------|--------------------------|
| `POSTGRES_DB`     | `inventory_db`                   | Database name            |
| `POSTGRES_USER`   | `postgres`                       | DB username              |
| `POSTGRES_PASSWORD` | `postgres`                     | DB password              |
| `SECRET_KEY`      | `changeme-in-production`         | App secret (change this!)|
| `DATABASE_URL`    | Constructed from above           | Full Postgres URL         |

---

## Docker Commands

```bash
# Start all services
docker compose up

# Rebuild after code changes
docker compose up --build

# Run in background
docker compose up -d

# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Stop everything
docker compose down

# Stop and remove volumes (⚠️ deletes all data)
docker compose down -v

# Shell into backend
docker compose exec backend bash

# Shell into database
docker compose exec db psql -U postgres -d inventory_db
```

---

## License

MIT
