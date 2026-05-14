class UserRepository {
  constructor(database) {
    this.database = database;
  }

  findByEmail(email) {
    return this.database.read().users.find((user) => user.email === email) || null;
  }

  findById(id) {
    return this.database.read().users.find((user) => user.id === id) || null;
  }
}

module.exports = { UserRepository };
