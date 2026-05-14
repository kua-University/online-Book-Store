const { BaseController } = require("./BaseController");

class BookController extends BaseController {
  constructor(bookService) {
    super();
    this.bookService = bookService;
  }

  list(context) {
    return {
      body: this.bookService.list({
        query: context.query.q,
        category: context.query.category || "all",
      }),
    };
  }

  create(context) {
    this.requireAdmin(context);
    return {
      statusCode: 201,
      body: { book: this.bookService.create(context.body) },
    };
  }

  delete(context, path) {
    this.requireAdmin(context);
    this.bookService.delete(Number(path.split("/").pop()));
    return { body: { ok: true } };
  }
}

module.exports = { BookController };
