# Online Book Store System

Full-stack prototype for an online bookstore. The app includes a browser frontend, Node.js backend API, repository/service/controller design pattern, a file-backed database for local runs, SQL schema files, and Docker configuration.

## Run Locally

```bash
npm start
```

Open `http://localhost:3000`.

Demo users:

- Customer: `customer@example.com` / `Password123`
- Admin: `admin@bookstore.com` / `Admin123`

Reset seed data:

```bash
npm run seed
```

## Run With Docker

```bash
docker compose up --build
```

The app runs on `http://localhost:3000`, and the JSON database is stored in the `bookstore-data` volume.

## Architecture

- `index.html`, `styles.css`, `app.js`: frontend UI and API client.
- `server.js`: HTTP server and static file host.
- `backend/src/http`: API router and response helpers.
- `backend/src/controllers`: request/response controllers.
- `backend/src/services`: business rules such as checkout, stock validation, and admin permissions.
- `backend/src/repositories`: persistence boundary for users, books, carts, and orders.
- `backend/src/database`: JSON database adapter and seed data.
- `backend/database/schema.sql`: relational schema for moving the prototype to PostgreSQL/MySQL/SQLite.

## API Summary

- `POST /api/auth/login`
- `GET /api/books`
- `POST /api/books` admin only
- `DELETE /api/books/:id` admin only
- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:bookId`
- `DELETE /api/cart`
- `GET /api/orders`
- `POST /api/orders`

## Prototype Notes

Passwords are plain text and tokens are lightweight demo tokens so the project stays dependency-free. For production, replace them with password hashing, signed JWT/session storage, request validation middleware, and a real database driver.
