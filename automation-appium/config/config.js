require('dotenv').config();

module.exports = {
  appiumHost: process.env.APPIUM_HOST || '127.0.0.1',
  appiumPort: parseInt(process.env.APPIUM_PORT || '4723', 10),
  capabilities: {
    platformName: 'Android',
    'appium:deviceName': 'Android Emulator',
    'appium:platformVersion': '11.0',
    'appium:automationName': 'UiAutomator2',
    'appium:app': process.env.APK_PATH || './Mobile app/build/outputs/apk/debug/app-debug.apk',
    'appium:noReset': true
  },
  passThreshold: 0.95
};
