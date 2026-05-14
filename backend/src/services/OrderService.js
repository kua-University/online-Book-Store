class OrderService {
  constructor(orderRepository, cartRepository, bookRepository) {
    this.orderRepository = orderRepository;
    this.cartRepository = cartRepository;
    this.bookRepository = bookRepository;
  }

  list(user) {
    return this.orderRepository.listForUser(user);
  }

  checkout(user) {
    return this.orderRepository.database.transact((data) => {
      const cartItems = this.cartRepository.listByUser(user.id, data);
      if (!cartItems.length) {
        const error = new Error("Cart is empty");
        error.statusCode = 400;
        throw error;
      }

      const items = cartItems.map((cartItem) => {
        const book = this.bookRepository.findById(cartItem.bookId, data);
        if (!book || book.stock < cartItem.quantity) {
          const error = new Error("One or more books are no longer available");
          error.statusCode = 409;
          throw error;
        }

        return {
          bookId: book.id,
          title: book.title,
          quantity: cartItem.quantity,
          unitPrice: book.price,
        };
      });

      for (const item of items) {
        const book = this.bookRepository.findById(item.bookId, data);
        book.stock -= item.quantity;
      }

      const order = {
        id: Date.now(),
        userId: user.id,
        status: "confirmed",
        total: items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
        items,
        createdAt: new Date().toISOString(),
      };

      data.orders.push(order);
      this.cartRepository.clear(user.id, data);

      return {
        order,
        orders: data.orders
          .filter((entry) => user.role === "admin" || entry.userId === user.id)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      };
    });
  }
}

module.exports = { OrderService };
