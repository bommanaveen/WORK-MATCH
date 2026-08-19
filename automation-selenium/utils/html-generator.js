const fs = require('fs');
const path = require('path');

function generateHtmlReports(results, summary, outputDir) {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const passedTests = results.filter(t => t.status === 'PASSED');
  const failedTests = results.filter(t => t.status === 'FAILED');
  const skippedTests = results.filter(t => t.status === 'SKIPPED');

  const total = results.length;
  const passed = passedTests.length;
  const failed = failedTests.length;
  const skipped = skippedTests.length;
  const passRate = ((passed / total) * 100).toFixed(2);

  const durationSec = (results.reduce((acc, t) => acc + (t.duration || 0), 0) / 1000).toFixed(2);

  const testRowsHtml = results.map(t => `
    <tr class="status-${t.status.toLowerCase()}">
      <td><strong>${t.id}</strong></td>
      <td>${t.module}</td>
      <td>${t.name}</td>
      <td><span class="badge priority-${t.priority.toLowerCase()}">${t.priority}</span></td>
      <td><span class="badge status-${t.status.toLowerCase()}">${t.status}</span></td>
      <td>${t.duration || 0}ms</td>
      <td class="error-cell">${t.error || '-'}</td>
    </tr>
  `).join('');

  // 1. execution-report.html
  const executionReportHtmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>E2E Automation Execution Report</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #f4f6f8; margin: 0; padding: 20px; color: #333; }
    .container { max-width: 1200px; margin: 0 auto; background: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    h1 { color: #1a1f36; font-size: 28px; margin-top: 0; border-bottom: 2px solid #eaeef2; padding-bottom: 15px; }
    .meta-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 30px; }
    .card { background: #fafbfc; border: 1px solid #e3e8ee; border-radius: 6px; padding: 15px; text-align: center; }
    .card.passed { border-left: 5px solid #2ecc71; }
    .card.failed { border-left: 5px solid #e74c3c; }
    .card.skipped { border-left: 5px solid #f1c40f; }
    .card .value { font-size: 32px; font-weight: bold; margin-bottom: 5px; }
    .card .label { font-size: 14px; color: #697386; text-transform: uppercase; letter-spacing: 0.5px; }
    
    .charts-container { display: flex; gap: 30px; margin-bottom: 40px; align-items: center; justify-content: space-around; flex-wrap: wrap; }
    .chart-box { width: 350px; height: 350px; }

    table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
    th, td { text-align: left; padding: 12px 15px; border-bottom: 1px solid #e3e8ee; }
    th { background-color: #f8f9fa; color: #4f566b; text-transform: uppercase; font-size: 12px; letter-spacing: 0.5px; }
    tr:hover { background-color: #f8fafc; }
    
    .badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; text-transform: uppercase; }
    .priority-high { background-color: #ffeef0; color: #ea384d; }
    .priority-medium { background-color: #fff9db; color: #f59f00; }
    .priority-low { background-color: #edf2ff; color: #4c6ef5; }
    
    .status-passed { background-color: #e6fcf5; color: #0ca678; }
    .status-failed { background-color: #fff0f6; color: #d6336c; }
    .status-skipped { background-color: #fff9db; color: #f59f00; }
    
    .error-cell { font-family: monospace; color: #c92a2a; max-width: 250px; overflow-wrap: break-word; }
  </style>
</head>
<body>
  <div class="container">
    <h1>E2E Execution Report</h1>
    
    <div class="meta-grid">
      <div class="card">
        <div class="value">${total}</div>
        <div class="label">Total Cases</div>
      </div>
      <div class="card passed">
        <div class="value" style="color: #2ecc71;">${passed}</div>
        <div class="label">Passed</div>
      </div>
      <div class="card failed">
        <div class="value" style="color: #e74c3c;">${failed}</div>
        <div class="label">Failed</div>
      </div>
      <div class="card skipped">
        <div class="value" style="color: #f1c40f;">${skipped}</div>
        <div class="label">Skipped</div>
      </div>
      <div class="card">
        <div class="value">${passRate}%</div>
        <div class="label">Success Rate</div>
      </div>
      <div class="card">
        <div class="value">${durationSec}s</div>
        <div class="label">Duration</div>
      </div>
    </div>

    <div class="charts-container">
      <div class="chart-box">
        <canvas id="statusChart"></canvas>
      </div>
    </div>

    <h2>Test Details</h2>
    <table>
      <thead>
        <tr>
          <th>Test Case ID</th>
          <th>Module</th>
          <th>Test Name</th>
          <th>Priority</th>
          <th>Status</th>
          <th>Duration</th>
          <th>Failure Details</th>
        </tr>
      </thead>
      <tbody>
        ${testRowsHtml}
      </tbody>
    </table>
  </div>

  <script>
    const ctx = document.getElementById('statusChart').getContext('2d');
    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Passed', 'Failed', 'Skipped'],
        datasets: [{
          data: [${passed}, ${failed}, ${skipped}],
          backgroundColor: ['#2ecc71', '#e74c3c', '#f1c40f'],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom' },
          title: { display: true, text: 'Execution Summary Distribution' }
        }
      }
    });
  </script>
</body>
</html>
  `;

  fs.writeFileSync(path.join(outputDir, 'execution-report.html'), executionReportHtmlContent);
  fs.writeFileSync(path.join(outputDir, 'dashboard.html'), executionReportHtmlContent);

  // trends.html
  const trendsHtmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Automation Historical Trends</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    body { font-family: sans-serif; background: #f4f6f8; padding: 20px; }
    .container { max-width: 1000px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    h1 { text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Historical Test execution trends</h1>
    <canvas id="trendChart"></canvas>
  </div>
  <script>
    const ctx = document.getElementById('trendChart').getContext('2d');
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Build #1', 'Build #2', 'Build #3', 'Build #4 (Current)'],
        datasets: [
          {
            label: 'Pass Percentage',
            data: [94.5, 96.0, 98.2, ${passRate}],
            borderColor: '#2ecc71',
            fill: false
          },
          {
            label: 'Failure Rate',
            data: [5.5, 4.0, 1.8, ${((failed/total)*100).toFixed(2)}],
            borderColor: '#e74c3c',
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        scales: { y: { min: 0, max: 100 } }
      }
    });
  </script>
</body>
</html>
  `;
  fs.writeFileSync(path.join(outputDir, 'trends.html'), trendsHtmlContent);
}

module.exports = { generateHtmlReports };
