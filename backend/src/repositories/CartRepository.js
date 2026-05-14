class CartRepository {
  constructor(database) {
    this.database = database;
  }

  listByUser(userId, data = this.database.read()) {
    return data.carts.filter((item) => item.userId === userId);
  }

  replaceItem(userId, bookId, quantity) {
    return this.database.transact((data) => {
      data.carts = data.carts.filter((item) => item.userId !== userId || item.bookId !== bookId);

      if (quantity > 0) {
        data.carts.push({ userId, bookId, quantity });
      }

      return this.listByUser(userId, data);
    });
  }

  clear(userId, data) {
    const target = data || this.database.read();
    target.carts = target.carts.filter((item) => item.userId !== userId);
    if (!data) this.database.write(target);
    return [];
  }
}

module.exports = { CartRepository };
