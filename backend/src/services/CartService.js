class CartService {
  constructor(cartRepository, bookRepository) {
    this.cartRepository = cartRepository;
    this.bookRepository = bookRepository;
  }

  list(userId) {
    const data = this.cartRepository.database.read();
    return this.decorate(this.cartRepository.listByUser(userId, data), data);
  }

  add(userId, bookId, quantity) {
    const data = this.cartRepository.database.read();
    const book = this.bookRepository.findById(bookId, data);
    const current = this.cartRepository.listByUser(userId, data).find((item) => item.bookId === bookId);
    const nextQuantity = (current?.quantity || 0) + quantity;

    this.ensureQuantity(book, nextQuantity);
    this.cartRepository.replaceItem(userId, bookId, nextQuantity);
    return this.list(userId);
  }

  update(userId, bookId, quantity) {
    const data = this.cartRepository.database.read();
    const book = this.bookRepository.findById(bookId, data);
    this.ensureQuantity(book, quantity);
    this.cartRepository.replaceItem(userId, bookId, quantity);
    return this.list(userId);
  }

  clear(userId) {
    this.cartRepository.clear(userId);
    return [];
  }

  decorate(items, data) {
    return items
      .map((item) => {
        const book = this.bookRepository.findById(item.bookId, data);
        if (!book) return null;
        return {
          bookId: book.id,
          title: book.title,
          quantity: item.quantity,
          unitPrice: book.price,
          stock: book.stock,
        };
      })
      .filter(Boolean);
  }

  ensureQuantity(book, quantity) {
    if (!book) {
      const error = new Error("Book not found");
      error.statusCode = 404;
      throw error;
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      const error = new Error("Quantity must be a whole number");
      error.statusCode = 400;
      throw error;
    }

    if (quantity > book.stock) {
      const error = new Error("Requested quantity is higher than available stock");
      error.statusCode = 409;
      throw error;
    }
  }
}

module.exports = { CartService };
