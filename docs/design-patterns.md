# Design Patterns

## Layered MVC

The prototype uses a small layered MVC style:

- Router maps HTTP methods and paths to controllers.
- Controllers translate request data into service calls.
- Services hold business rules.
- Repositories isolate persistence.
- Database adapter owns file reads and writes.

This keeps checkout and stock logic away from the frontend and makes it easier to replace the JSON database with SQL later.

## Repository Pattern

Repositories expose small persistence methods such as `list`, `findById`, `create`, and `delete`. Services depend on those methods instead of reading files directly.

## Service Layer

Services coordinate business operations:

- `AuthService`: login and demo token generation.
- `BookService`: catalog validation.
- `CartService`: quantity and stock validation.
- `OrderService`: checkout transaction, stock decrement, and order creation.

## Dependency Container

`backend/src/container.js` wires dependencies in one place. This keeps constructors explicit while avoiding global singletons across the app.
