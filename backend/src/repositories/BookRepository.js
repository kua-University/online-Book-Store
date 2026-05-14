class BookRepository {
  constructor(database) {
    this.database = database;
  }

  list(filters = {}) {
    const query = filters.query?.toLowerCase() || "";
    const category = filters.category || "all";

    return this.database
      .read()
      .books.filter((book) => {
        const text = `${book.title} ${book.author} ${book.category} ${book.isbn}`.toLowerCase();
        return (!query || text.includes(query)) && (category === "all" || book.category === category);
      })
      .sort((a, b) => a.title.localeCompare(b.title));
  }

  categories() {
    return [...new Set(this.database.read().books.map((book) => book.category))].sort();
  }

  findById(id, data = this.database.read()) {
    return data.books.find((book) => book.id === id) || null;
  }

  create(input) {
    return this.database.transact((data) => {
      const book = {
        id: Date.now(),
        title: input.title,
        author: input.author,
        category: input.category,
        isbn: input.isbn,
        price: input.price,
        stock: input.stock,
      };
      data.books.push(book);
      return book;
    });
  }

  delete(id) {
    return this.database.transact((data) => {
      const before = data.books.length;
      data.books = data.books.filter((book) => book.id !== id);
      data.carts = data.carts.filter((item) => item.bookId !== id);
      return before !== data.books.length;
    });
  }
}

module.exports = { BookRepository };
