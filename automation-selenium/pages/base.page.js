class BasePage {
  constructor(driver) {
    this.driver = driver;
  }

  async navigateTo(url) {
    await this.driver.get(url);
  }

  async findElement(locator) {
    return await this.driver.findElement(locator);
  }

  async click(locator) {
    const el = await this.findElement(locator);
    await el.click();
  }

  async write(locator, text) {
    const el = await this.findElement(locator);
    await el.sendKeys(text);
  }
}

module.exports = BasePage;
