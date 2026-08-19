const { By } = require('selenium-webdriver');
const BasePage = require('./base.page');

class LoginPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.emailInput = By.css('input[type="email"]');
    this.passwordInput = By.css('input[type="password"]');
    this.loginBtn = By.css('button[type="submit"]');
  }

  async login(email, password) {
    await this.write(this.emailInput, email);
    await this.write(this.passwordInput, password);
    await this.click(this.loginBtn);
  }
}

module.exports = LoginPage;
