class BookService {
  constructor(bookRepository) {
    this.bookRepository = bookRepository;
  }

  list(filters) {
    return {
      books: this.bookRepository.list(filters),
      categories: this.bookRepository.categories(),
    };
  }

  create(input) {
    this.validate(input);
    return this.bookRepository.create(input);
  }

  delete(id) {
    if (!this.bookRepository.delete(id)) {
      const error = new Error("Book not found");
      error.statusCode = 404;
      throw error;
    }
  }

  validate(input) {
    for (const field of ["title", "author", "category", "isbn"]) {
      if (!input[field]) {
        const error = new Error(`${field} is required`);
        error.statusCode = 400;
        throw error;
      }
    }

    if (!Number.isFinite(input.price) || input.price <= 0) {
      const error = new Error("Price must be greater than zero");
      error.statusCode = 400;
      throw error;
    }

    if (!Number.isInteger(input.stock) || input.stock < 0) {
      const error = new Error("Stock must be a whole number");
      error.statusCode = 400;
      throw error;
    }
  }
}

module.exports = { BookService };
