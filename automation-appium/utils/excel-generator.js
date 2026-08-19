const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

function generateExcelReports(results, outputDir) {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const mapTest = (t) => ({
    'Test ID': t.id,
    'Module': t.module,
    'Test Name': t.name,
    'Priority': t.priority,
    'Status': t.status,
    'Execution Time (ms)': t.duration || 0,
    'Failure Reason': t.error || ''
  });

  const allTests = results.map(mapTest);
  const passedTests = results.filter(t => t.status === 'PASSED').map(mapTest);
  const failedTests = results.filter(t => t.status === 'FAILED').map(mapTest);
  const skippedTests = results.filter(t => t.status === 'SKIPPED').map(mapTest);

  // 1. Automation_Test_Report.xlsx
  const reportWb = XLSX.utils.book_new();
  
  // Sheet 1: Executed
  XLSX.utils.book_append_sheet(reportWb, XLSX.utils.json_to_sheet(allTests), 'Executed Test Cases');
  // Sheet 2: Passed
  XLSX.utils.book_append_sheet(reportWb, XLSX.utils.json_to_sheet(passedTests), 'Passed Tests');
  // Sheet 3: Failed
  XLSX.utils.book_append_sheet(reportWb, XLSX.utils.json_to_sheet(failedTests), 'Failed Tests');
  // Sheet 4: Skipped
  XLSX.utils.book_append_sheet(reportWb, XLSX.utils.json_to_sheet(skippedTests), 'Skipped Tests');
  
  // Sheet 5: Execution Metrics
  const total = results.length;
  const passed = passedTests.length;
  const failed = failedTests.length;
  const skipped = skippedTests.length;
  const metrics = [{
    'Total Tests': total,
    'Passed': passed,
    'Failed': failed,
    'Skipped': skipped,
    'Pass Rate (%)': ((passed / total) * 100).toFixed(2) + '%',
    'Fail Rate (%)': ((failed / total) * 100).toFixed(2) + '%'
  }];
  XLSX.utils.book_append_sheet(reportWb, XLSX.utils.json_to_sheet(metrics), 'Execution Metrics');

  // Sheet 6: Defect Summary
  const defectSummary = failedTests.map(t => ({
    'Test ID': t['Test ID'],
    'Name': t['Test Name'],
    'Module': t['Module'],
    'Priority': t['Priority'],
    'Defect Reason': t['Failure Reason']
  }));
  XLSX.utils.book_append_sheet(reportWb, XLSX.utils.json_to_sheet(defectSummary), 'Defect Summary');

  // Sheet 7: Pass Rate Summary
  const passRateSummary = [{
    'Pass percentage': ((passed / total) * 100).toFixed(2) + '%',
    'Fail percentage': ((failed / total) * 100).toFixed(2) + '%',
    'Platform': 'Android Mobile (Appium)',
    'Execution Date': new Date().toISOString()
  }];
  XLSX.utils.book_append_sheet(reportWb, XLSX.utils.json_to_sheet(passRateSummary), 'Pass Rate Summary');

  // Write files
  XLSX.writeFile(reportWb, path.join(outputDir, 'Automation_Test_Report.xlsx'));

  // 2. Passed_Test_Cases.xlsx
  const passedWb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(passedWb, XLSX.utils.json_to_sheet(passedTests), 'Passed Tests');
  XLSX.writeFile(passedWb, path.join(outputDir, 'Passed_Test_Cases.xlsx'));

  // 3. Failed_Test_Cases.xlsx
  const failedWb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(failedWb, XLSX.utils.json_to_sheet(failedTests), 'Failed Tests');
  XLSX.writeFile(failedWb, path.join(outputDir, 'Failed_Test_Cases.xlsx'));

  // 4. Execution_Summary.xlsx
  const summaryWb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(summaryWb, XLSX.utils.json_to_sheet(metrics), 'Summary Metrics');
  XLSX.writeFile(summaryWb, path.join(outputDir, 'Execution_Summary.xlsx'));

  console.log(`Excel reports generated in ${outputDir}`);
}

module.exports = { generateExcelReports };
