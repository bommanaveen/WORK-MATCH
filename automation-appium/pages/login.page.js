const BasePage = require('./base.page');

class LoginPage extends BasePage {
  constructor(client) {
    super(client);
    this.emailInput = '~email-input-field'; // Accessibility ID
    this.passwordInput = '~password-input-field';
    this.loginBtn = '~login-submit-button';
  }

  async login(email, password) {
    await this.write(this.emailInput, email);
    await this.write(this.passwordInput, password);
    await this.click(this.loginBtn);
  }
}

module.exports = LoginPage;
