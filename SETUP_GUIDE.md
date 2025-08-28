# Haniya Sales Management Web App - Setup Guide

## Overview
This guide will help you set up the complete Sales Management Web App with Google Sheets integration.

## Files Included
- `index.html` - Main web application
- `styles.css` - Styling for the application
- `script.js` - Frontend JavaScript logic
- `google-apps-script.js` - Backend Google Apps Script code

## Step-by-Step Setup

### Step 1: Create Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new blank spreadsheet
3. Name it "Haniya Sales Management"
4. Add the following headers in row 1:
   - A1: Date
   - B1: Product Name
   - C1: Quantity
   - D1: Price
   - E1: Total
   - F1: Budget
   - G1: Savings
5. Copy the Sheet ID from the URL (the long string between `/d/` and `/edit`)

### Step 2: Set up Google Apps Script
1. Go to [Google Apps Script](https://script.google.com)
2. Click "New Project"
3. Delete the default code and paste the content from `google-apps-script.js`
4. Replace `YOUR_SHEET_ID` with your actual Google Sheet ID (2 places in the code)
5. Save the project and name it "Haniya Sales API"

### Step 3: Deploy Google Apps Script as Web App
1. In Google Apps Script, click "Deploy" > "New deployment"
2. Click the gear icon next to "Type" and select "Web app"
3. Set the following:
   - Description: "Haniya Sales Management API"
   - Execute as: "Me"
   - Who has access: "Anyone"
4. Click "Deploy"
5. Copy the Web App URL (it will look like: `https://script.google.com/macros/s/.../exec`)
6. Click "Done"

### Step 4: Update Frontend Configuration
1. Open `script.js`
2. Replace `YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL` with the Web App URL from Step 3
3. Replace `YOUR_GOOGLE_SHEET_ID` with your Google Sheet ID from Step 1

### Step 5: Test the Application
1. Open `index.html` in a web browser
2. Try adding a sales entry in the "Add Daily Sales" tab
3. Check the "Reports" tab to see if data appears
4. Verify that data is being saved to your Google Sheet

## Important Notes

### Security Considerations
- The Google Apps Script is set to "Anyone" access for simplicity
- For production use, consider implementing proper authentication
- Keep your Sheet ID and Web App URL secure

### Troubleshooting

**If data is not saving:**
1. Check browser console for errors
2. Verify the Web App URL is correct
3. Ensure the Google Apps Script is deployed properly
4. Check that the Google Sheet ID is correct

**If reports are not loading:**
1. Check if the Google Sheet has data
2. Verify the column headers match exactly
3. Check browser console for network errors

**CORS Issues:**
- Google Apps Script automatically handles CORS
- If you encounter CORS errors, redeploy the Web App

### Features Included

✅ **Responsive Design** - Works on desktop, tablet, and mobile
✅ **Auto-calculations** - Total price and savings calculated automatically
✅ **Google Sheets Integration** - Data saved to and retrieved from Google Sheets
✅ **Weekly/Monthly Reports** - Automatic summary calculations
✅ **PDF Export** - Download reports as PDF using jsPDF
✅ **Professional UI** - Modern glassmorphism design
✅ **Real-time Updates** - Data refreshes automatically

### Sample Data
The application includes sample data for demonstration purposes. Once you connect to Google Sheets, real data will replace the sample data.

### Support
If you encounter any issues:
1. Check the browser console for error messages
2. Verify all URLs and IDs are correctly configured
3. Test the Google Apps Script independently using the test function

## File Structure
```
google-sheet/
├── index.html              # Main application file
├── styles.css              # Application styling
├── script.js               # Frontend JavaScript
├── google-apps-script.js   # Backend Google Apps Script
└── SETUP_GUIDE.md         # This setup guide
```

## Next Steps
After successful setup:
1. Customize the product names in the sample data if needed
2. Adjust the styling in `styles.css` to match your preferences
3. Add additional features as required
4. Consider implementing user authentication for production use

Enjoy your new Sales Management Web App! 🎉