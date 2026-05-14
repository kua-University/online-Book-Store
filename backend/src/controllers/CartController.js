const { BaseController } = require("./BaseController");

class CartController extends BaseController {
  constructor(cartService) {
    super();
    this.cartService = cartService;
  }

  list(context) {
    const user = this.requireUser(context);
    return { body: { cart: this.cartService.list(user.id) } };
  }

  add(context) {
    const user = this.requireUser(context);
    return {
      body: {
        cart: this.cartService.add(user.id, Number(context.body.bookId), Number(context.body.quantity || 1)),
      },
    };
  }

  update(context, path) {
    const user = this.requireUser(context);
    return {
      body: {
        cart: this.cartService.update(user.id, Number(path.split("/").pop()), Number(context.body.quantity)),
      },
    };
  }

  clear(context) {
    const user = this.requireUser(context);
    return { body: { cart: this.cartService.clear(user.id) } };
  }
}

module.exports = { CartController };
