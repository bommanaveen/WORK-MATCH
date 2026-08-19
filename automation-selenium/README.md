# Selenium Web Automation - User Guide

This directory contains the E2E Selenium Web Automation Framework for the WorkMatch Web application.

## Folder Structure
```
automation-selenium/
├── pages/         # Page Object Model (POM) classes
├── tests/         # E2E test suites
├── data/          # Test input data (JSON)
├── utils/         # Excel and HTML generators, Loggers
├── config/        # Environment configurations
└── runner.js      # Main test execution runner
```

## Local Execution Guide
1. Navigate to the Selenium folder:
   ```bash
   cd automation-selenium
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
The tests run automatically inside GitHub Actions on every push or pull request to the `main` branch.
- **Workflow Path**: `.github/workflows/deploy-and-test.yml`
- **Output Artifacts**: HTML report dashboards, Excel spreadsheets, test logs.

## Troubleshooting Guide
- **Chrome Driver Version Mismatch**: If you get a WebDriver initialization error locally, run `npm install selenium-webdriver@latest` or update Google Chrome.
- **Base URL issues**: Ensure the `BASE_URL` environment variable points to the correct GitHub Pages domain.

## Repository Configuration Guide
- **Enable GitHub Pages**: Go to Repository Settings -> Pages -> Build and deployment -> Source -> select **GitHub Actions**.
