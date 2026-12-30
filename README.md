# AUREL – Django & Redis Caching Project

AUREL is a full-stack product management application built to understand and implement server-side caching using Redis with Django REST Framework.

The project demonstrates how Redis reduces unnecessary database queries and improves API response efficiency.

## Tech Stack

**Backend**
- Python
- Django
- Django REST Framework
- SQLite
- Redis

**Frontend**
- React
- Vite
- React Router

**Tools**
- Docker
- Git & GitHub
- Thunder Client

## Features

- Product CRUD operations (Create, Read, Update, Delete).
- REST API development using Django REST Framework.
- Redis-based product list caching.
- Redis-based individual product caching.
- Cache invalidation after product updates.
- Cache HIT and MISS handling.
- Redis locking to help prevent cache stampede.
- React-based product storefront.
- Admin panel for product management.

## Project Architecture

```text
React Frontend
      |
      | HTTP Requests
      v
Django REST API
      |
      v
Cache Check
      |
      +---- Cache HIT ----> Redis
      |
      +---- Cache MISS ---> Database
                                |
                                v
                         Store in Redis
                                |
                                v
                         Return Response
```

## Project Structure

```text
AUREL/
│
├── backend/
│   ├── config/
│   ├── products/
│   └── manage.py
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── README.md
└── .gitignore
```

## Getting Started

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd AUREL
```

### 2. Backend Setup

```bash
cd backend
uv sync
uv run python manage.py migrate
```

### 3. Start Redis using Docker

```bash
docker run -d --name product-redis -p 6379:6379 redis:7-alpine
```

If the container already exists but is stopped:

```bash
docker start product-redis
```

### 4. Run Django Server

```bash
uv run python manage.py runserver
```

Backend runs at:

`http://127.0.0.1:8000/`

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173/`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/products/` | Get all products |
| POST | `/products/` | Create product |
| GET | `/products/{id}/` | Get a product |
| PUT | `/products/{id}/` | Update product |
| PATCH | `/products/{id}/` | Partially update product |
| DELETE | `/products/{id}/` | Delete product |

## Key Learning Outcomes

- Understanding server-side caching.
- Integrating Redis with Django.
- Reducing repeated database queries.
- Implementing cache invalidation.
- Understanding cache stampede prevention using Redis locks.
- Connecting a React frontend with Django REST APIs.
- Running Redis inside a Docker container.

## Author

**Pranjal Malviya**

GitHub: https://github.com/finewithpranjal

LinkedIn: https://linkedin.com/in/pranjalmalviya