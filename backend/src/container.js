const path = require("path");
const { JsonDatabase } = require("./database/JsonDatabase");
const { AuthController } = require("./controllers/AuthController");
const { BookController } = require("./controllers/BookController");
const { CartController } = require("./controllers/CartController");
const { OrderController } = require("./controllers/OrderController");
const { BookRepository } = require("./repositories/BookRepository");
const { CartRepository } = require("./repositories/CartRepository");
const { OrderRepository } = require("./repositories/OrderRepository");
const { UserRepository } = require("./repositories/UserRepository");
const { AuthService } = require("./services/AuthService");
const { BookService } = require("./services/BookService");
const { CartService } = require("./services/CartService");
const { OrderService } = require("./services/OrderService");

function createContainer() {
  const database = new JsonDatabase(
    process.env.BOOKSTORE_DB_PATH || path.join(__dirname, "..", "data", "bookstore.json")
  );

  const repositories = {
    users: new UserRepository(database),
    books: new BookRepository(database),
    carts: new CartRepository(database),
    orders: new OrderRepository(database),
  };

  const services = {
    auth: new AuthService(repositories.users),
    books: new BookService(repositories.books),
    cart: new CartService(repositories.carts, repositories.books),
    orders: new OrderService(repositories.orders, repositories.carts, repositories.books),
  };

  const controllers = {
    auth: new AuthController(services.auth),
    books: new BookController(services.books),
    cart: new CartController(services.cart),
    orders: new OrderController(services.orders),
  };

  return { database, repositories, services, controllers };
}

module.exports = { createContainer };
