const BasePage = require('./base.page');

class DashboardPage extends BasePage {
  constructor(client) {
    super(client);
    this.menuIcon = '~drawer-menu-button';
    this.logoutBtn = '~logout-drawer-item';
  }

  async logout() {
    await this.click(this.menuIcon);
    await this.click(this.logoutBtn);
  }
}

module.exports = DashboardPage;
