const crypto = require("crypto");

class AuthService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  login(email, password) {
    const user = this.userRepository.findByEmail(email);
    if (!user || user.password !== password) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    return {
      user: this.publicUser(user),
      token: this.createToken(user),
    };
  }

  authenticate(header) {
    const token = header?.replace("Bearer ", "");
    if (!token) return null;

    const [, userId] = Buffer.from(token, "base64url").toString("utf8").split(":");
    const user = this.userRepository.findById(Number(userId));
    return user ? this.publicUser(user) : null;
  }

  createToken(user) {
    const nonce = crypto.randomBytes(8).toString("hex");
    return Buffer.from(`${nonce}:${user.id}`).toString("base64url");
  }

  publicUser(user) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }
}

module.exports = { AuthService };
