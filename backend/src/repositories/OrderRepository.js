class OrderRepository {
  constructor(database) {
    this.database = database;
  }

  listForUser(user) {
    return this.database
      .read()
      .orders.filter((order) => user.role === "admin" || order.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
}

module.exports = { OrderRepository };
