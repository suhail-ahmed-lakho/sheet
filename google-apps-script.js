// Google Apps Script for Haniya Sales Management
// This code should be deployed as a Web App in Google Apps Script

const SHEET_ID = '1ebjJtyC95_yXROXtCq5Ogv1oI7hu4Wi_3hC8pm6ke2s'; // Replace with your Google Sheet ID

// Handle OPTIONS requests for CORS preflight
function doOptions(e) {
  return ContentService.createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT);
}

// Handle GET requests
function doGet(e) {
  try {
    const action = e.parameter.action;
    
    if (action === 'getData') {
      const data = getSalesData();
      return createResponse({ status: 'success', data: data });
    }
    
    return createResponse({ status: 'error', message: 'Invalid action' });
  } catch (error) {
    return createResponse({ status: 'error', message: error.toString() });
  }
}

// Handle POST requests
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    if (action === 'addData') {
      addSalesData(data);
      return createResponse({ status: 'success', message: 'Data added successfully' });
    }
    
    return createResponse({ status: 'error', message: 'Invalid action' });
  } catch (error) {
    return createResponse({ status: 'error', message: error.toString() });
  }
}

// Create response with CORS headers
function createResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// Add sales data to Google Sheet
function addSalesData(data) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getActiveSheet();
  
  // Check if headers exist, if not add them
  const lastRow = sheet.getLastRow();
  if (lastRow === 0) {
    sheet.getRange(1, 1, 1, 7).setValues([[
      'Date', 'Product Name', 'Quantity', 'Price', 'Total', 'Budget', 'Savings'
    ]]);
  }
  
  // Add the new data
  sheet.appendRow([
    data.date,
    data.productName,
    data.quantity,
    data.price,
    data.total,
    data.budget,
    data.savings
  ]);
}

// Get sales data from Google Sheet
function getSalesData() {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getActiveSheet();
  const lastRow = sheet.getLastRow();
  
  if (lastRow === 0) {
    return [];
  }
  
  // Get all data including headers
  const range = sheet.getRange(1, 1, lastRow, 7);
  const values = range.getValues();
  
  return values;
}

// Test function to verify the script works
function testScript() {
  console.log('Google Apps Script is working!');
  
  // Test adding sample data
  const sampleData = {
    action: 'addData',
    date: '01/01/2024',
    productName: 'Test Product',
    quantity: 1,
    price: 100,
    total: 100,
    budget: 120,
    savings: 20
  };
  
  addSalesData(sampleData);
  console.log('Sample data added successfully');
  
  // Test getting data
  const data = getSalesData();
  console.log('Retrieved data:', data);
}