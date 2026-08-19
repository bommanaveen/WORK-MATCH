require('dotenv').config();

module.exports = {
  baseUrl: process.env.BASE_URL || 'https://bommanaveen.github.io/WORK-MATCH/',
  browser: process.env.BROWSER || 'chrome',
  headless: process.env.HEADLESS !== 'false',
  timeout: parseInt(process.env.TIMEOUT || '10000', 10),
  passThreshold: 0.95 // 95% pass rate required to succeed
};
