const { By } = require('selenium-webdriver');
const BasePage = require('./base.page');

class DashboardPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.userMenu = By.id('user-menu-dropdown');
    this.postJobBtn = By.linkText('Post a Job');
  }

  async logout() {
    await this.click(this.userMenu);
    await this.click(By.linkText('Logout'));
  }
}

module.exports = DashboardPage;
