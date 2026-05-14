const { BaseController } = require("./BaseController");

class OrderController extends BaseController {
  constructor(orderService) {
    super();
    this.orderService = orderService;
  }

  list(context) {
    const user = this.requireUser(context);
    return { body: { orders: this.orderService.list(user) } };
  }

  checkout(context) {
    const user = this.requireUser(context);
    return { statusCode: 201, body: this.orderService.checkout(user) };
  }
}

module.exports = { OrderController };
