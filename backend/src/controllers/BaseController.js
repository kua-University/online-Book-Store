class BaseController {
  requireUser(context) {
    if (!context.user) {
      const error = new Error("Authentication required");
      error.statusCode = 401;
      throw error;
    }

    return context.user;
  }

  requireAdmin(context) {
    const user = this.requireUser(context);
    if (user.role !== "admin") {
      const error = new Error("Admin access required");
      error.statusCode = 403;
      throw error;
    }

    return user;
  }
}

module.exports = { BaseController };
