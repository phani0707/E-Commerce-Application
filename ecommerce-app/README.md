# 🛍️ ShopApp — 3-Tier E-Commerce Application

A full-stack e-commerce application built with:
- **Frontend:** Plain HTML/CSS/JavaScript served by Nginx
- **Backend:** FastAPI (Python)
- **Database:** PostgreSQL
- **Orchestration:** Docker Compose

---

## 🚀 Quick Start

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/) installed

### Run the App

```bash
git clone <your-repo>
cd ecommerce-app
docker-compose up --build
```

Then open your browser at **http://localhost**

---

## 📁 Project Structure

```
ecommerce-app/
├── docker-compose.yml          # Orchestrates all 3 services
├── frontend/
│   ├── Dockerfile              # Nginx image
│   ├── nginx.conf              # Serves static files + proxies /api to backend
│   ├── index.html              # Single-page app
│   ├── css/style.css
│   └── js/app.js               # All frontend logic
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py                 # FastAPI app entry point
│   ├── database.py             # SQLAlchemy engine & session
│   ├── models.py               # DB models (User, Product, Cart, Order)
│   ├── schemas.py              # Pydantic schemas
│   └── routers/
│       ├── auth.py             # Register, Login (JWT), /me
│       ├── products.py         # CRUD products
│       ├── cart.py             # Add, view, remove cart items
│       └── orders.py           # Place & view orders
└── db/
    └── init.sql                # Seed data
```

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Login → JWT token |
| GET | `/auth/me` | Yes | Get current user |
| GET | `/products` | No | List all products |
| GET | `/products/{id}` | No | Get single product |
| POST | `/products` | Yes | Create product |
| GET | `/cart` | Yes | View cart |
| POST | `/cart/add` | Yes | Add item to cart |
| DELETE | `/cart/{id}` | Yes | Remove cart item |
| POST | `/orders` | Yes | Place order from cart |
| GET | `/orders` | Yes | List user orders |
| GET | `/orders/{id}` | Yes | Get order detail |

Interactive API docs available at **http://localhost:8000/docs**

---

## ⚙️ Configuration

Edit `docker-compose.yml` to change:

| Variable | Default | Description |
|----------|---------|-------------|
| `POSTGRES_USER` | `ecom_user` | DB username |
| `POSTGRES_PASSWORD` | `ecom_pass` | DB password |
| `SECRET_KEY` | `your-super-secret-key-...` | JWT signing key (**change in production!**) |

---

## 🛠️ Development Tips

- **Backend hot-reload** is enabled via `--reload` in uvicorn
- **API docs:** http://localhost:8000/docs (Swagger UI)
- **DB access:** `psql -h localhost -U ecom_user -d ecommerce`
- To reset the database: `docker-compose down -v && docker-compose up --build`

---

## 🔒 Production Checklist

- [ ] Change `SECRET_KEY` to a long random string
- [ ] Set strong PostgreSQL credentials
- [ ] Add HTTPS (e.g. with Nginx + Let's Encrypt or a load balancer)
- [ ] Add role-based auth (admin vs customer) for product management
- [ ] Implement payment gateway integration
- [ ] Add email confirmation for registration
