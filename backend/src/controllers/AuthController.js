class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  login(context) {
    return {
      body: this.authService.login(context.body.email, context.body.password),
    };
  }
}

module.exports = { AuthController };
