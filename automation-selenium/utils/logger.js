const fs = require('fs');
const path = require('path');

class Logger {
  constructor(logDir) {
    this.logDir = logDir;
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    this.logFile = path.join(logDir, 'automation.log');
    // Clear log file at start
    fs.writeFileSync(this.logFile, '');
  }

  log(level, message) {
    const timestamp = new Date().toISOString();
    const logLine = `[${timestamp}] [${level}] ${message}\n`;
    console.log(logLine.trim());
    fs.appendFileSync(this.logFile, logLine);
  }

  info(message) {
    this.log('INFO', message);
  }

  warn(message) {
    this.log('WARN', message);
  }

  error(message, err) {
    let msg = message;
    if (err) {
      msg += ` - Stack: ${err.stack || err}`;
    }
    this.log('ERROR', msg);
  }
}

module.exports = Logger;
