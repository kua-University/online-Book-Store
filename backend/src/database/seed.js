const path = require("path");
const { JsonDatabase } = require("./JsonDatabase");
const { seedData } = require("./seedData");

const database = new JsonDatabase(
  process.env.BOOKSTORE_DB_PATH || path.join(__dirname, "..", "..", "data", "bookstore.json")
);

database.write(seedData);
console.log(`Seeded database at ${database.filePath}`);
