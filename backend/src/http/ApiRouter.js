const { parse } = require("url");
const { readBody, sendJson } = require("./responses");

class ApiRouter {
  constructor(container) {
    this.container = container;
  }

  async handle(req, res) {
    const parsed = parse(req.url, true);
    const path = parsed.pathname.replace(/^\/api/, "") || "/";
    const context = {
      req,
      res,
      query: parsed.query,
      body: await readBody(req),
      user: this.container.services.auth.authenticate(req.headers.authorization),
    };

    try {
      const payload = await this.dispatch(req.method, path, context);
      sendJson(res, payload.statusCode || 200, payload.body || payload);
    } catch (error) {
      sendJson(res, error.statusCode || 500, { error: error.message || "Request failed" });
    }
  }

  dispatch(method, path, context) {
    const { controllers } = this.container;

    if (method === "GET" && path === "/health") return { body: { ok: true } };
    if (method === "POST" && path === "/auth/login") return controllers.auth.login(context);
    if (method === "GET" && path === "/books") return controllers.books.list(context);
    if (method === "POST" && path === "/books") return controllers.books.create(context);
    if (method === "DELETE" && path.startsWith("/books/")) return controllers.books.delete(context, path);
    if (method === "GET" && path === "/cart") return controllers.cart.list(context);
    if (method === "POST" && path === "/cart/items") return controllers.cart.add(context);
    if (method === "PATCH" && path.startsWith("/cart/items/")) return controllers.cart.update(context, path);
    if (method === "DELETE" && path === "/cart") return controllers.cart.clear(context);
    if (method === "GET" && path === "/orders") return controllers.orders.list(context);
    if (method === "POST" && path === "/orders") return controllers.orders.checkout(context);

    const error = new Error("Route not found");
    error.statusCode = 404;
    throw error;
  }
}

module.exports = { ApiRouter };
