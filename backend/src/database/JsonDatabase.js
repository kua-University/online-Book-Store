const fs = require("fs");
const path = require("path");
const { seedData } = require("./seedData");

class JsonDatabase {
  constructor(filePath) {
    this.filePath = filePath;
    this.ensureDatabase();
  }

  ensureDatabase() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });

    if (!fs.existsSync(this.filePath)) {
      this.write(seedData);
    }
  }

  read() {
    return JSON.parse(fs.readFileSync(this.filePath, "utf8"));
  }

  write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  transact(work) {
    const data = this.read();
    const result = work(data);
    this.write(data);
    return result;
  }
}

module.exports = { JsonDatabase };
