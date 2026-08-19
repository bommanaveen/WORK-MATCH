# Appium Mobile Automation - User Guide

This directory contains the E2E Appium Mobile Automation Framework for the WorkMatch Android App.

## Folder Structure
```
automation-appium/
├── pages/         # Page Object Model (POM) classes
├── tests/         # E2E test suites
├── data/          # Test input data (JSON)
├── utils/         # Excel and HTML generators, Loggers
├── config/        # Appium driver capabilities configurations
└── runner.js      # Main Appium runner
```

## Local Execution Guide
1. Navigate to the Appium folder:
   ```bash
   cd automation-appium
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run test runner locally:
   ```bash
   npm test
   ```

## CI/CD Execution Guide
Tests run automatically inside GitHub Actions on every push or pull request to the `main` branch.
- **Workflow Path**: `.github/workflows/android-e2e.yml`
- **Output Artifacts**: HTML report dashboards, Excel spreadsheets, test logs.

## Troubleshooting Guide
- **Appium Connection Timeout**: Ensure Appium server is running locally on port `4723` (`appium`).
- **Device Emulator Offline**: Verify emulator status with `adb devices`.

## Repository Configuration Guide
Ensure you have enabled actions write permissions for deploying HTML reports to GitHub Pages under Settings -> Actions -> General -> Workflow permissions.
