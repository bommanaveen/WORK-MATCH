class BasePage {
  constructor(client) {
    this.client = client;
  }

  async findElement(selector) {
    return await this.client.$(selector);
  }

  async click(selector) {
    const el = await this.findElement(selector);
    await el.click();
  }

  async write(selector, text) {
    const el = await this.findElement(selector);
    await el.setValue(text);
  }
}

module.exports = BasePage;
