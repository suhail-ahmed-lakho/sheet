// Google Apps Script Configuration
const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyg__gMuf1w8lZOOisNb0tfS0VsjOeWZknvJISKu14GxNKhY7-ZZExihQ7nx6E8ktA8/exec'; // Replace with your deployed Google Apps Script Web App URL

// Global variables
let salesData = [];

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Set up form event listeners
    setupFormListeners();
    
    // Load initial data
    loadReports();
}

function setupFormListeners() {
    const form = document.getElementById('sales-form');
    const quantityInput = document.getElementById('quantity');
    const priceInput = document.getElementById('price');
    const budgetInput = document.getElementById('budget');
    
    // Auto-calculation on input change
    [quantityInput, priceInput, budgetInput].forEach(input => {
        input.addEventListener('input', calculateTotals);
    });
    
    // Form submission
    form.addEventListener('submit', handleFormSubmit);
}

function calculateTotals() {
    const quantity = parseFloat(document.getElementById('quantity').value) || 0;
    const price = parseFloat(document.getElementById('price').value) || 0;
    const budget = parseFloat(document.getElementById('budget').value) || 0;
    
    const totalPrice = quantity * price;
    const savings = budget > 0 ? budget - totalPrice : 0;
    
    document.getElementById('total-price').textContent = `Rs. ${totalPrice.toFixed(2)}`;
    document.getElementById('savings-amount').textContent = `Rs. ${savings.toFixed(2)}`;
    
    // Update savings color based on positive/negative
    const savingsElement = document.getElementById('savings-amount');
    if (savings >= 0) {
        savingsElement.style.color = '#28a745';
    } else {
        savingsElement.style.color = '#dc3545';
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const quantity = parseFloat(formData.get('quantity'));
    const price = parseFloat(formData.get('price'));
    const budget = parseFloat(formData.get('budget')) || 0;
    const totalPrice = quantity * price;
    const savings = budget > 0 ? budget - totalPrice : 0;
    
    const salesEntry = {
        date: new Date().toLocaleDateString('en-GB'),
        productName: formData.get('productName'),
        quantity: quantity,
        price: price,
        total: totalPrice,
        budget: budget,
        savings: savings
    };
    
    try {
        showLoading(true);
        await addToGoogleSheet(salesEntry);
        showMessage('Sales entry added successfully!', 'success');
        
        // Reset form
        e.target.reset();
        calculateTotals();
        
        // Refresh reports
        await loadReports();
    } catch (error) {
        console.error('Error adding sales entry:', error);
        showMessage('Error adding sales entry. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}



async function addToGoogleSheet(salesEntry) {
    const data = {
        action: 'addData',
        date: salesEntry.date,
        productName: salesEntry.productName,
        quantity: salesEntry.quantity,
        price: salesEntry.price,
        total: salesEntry.total,
        budget: salesEntry.budget,
        savings: salesEntry.savings
    };
    
    try {
        const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain',
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const result = await response.json();
        if (result.status !== 'success') {
            throw new Error(result.message || 'Failed to add data');
        }
        
        return result;
    } catch (error) {
        throw new Error('Failed to add data to Google Sheet: ' + error.message);
    }
}

async function loadReports() {
    try {
        showLoading(true);
        
        // Fetch real data from Google Sheets
        salesData = await fetchSalesData();
        console.log('Fetched sales data:', salesData);
        console.log('Number of records:', salesData.length);
        if (salesData.length > 0) {
            console.log('Sample record:', salesData[0]);
        }
        
        updateSummaryCards();
        updateSalesTable();
        
    } catch (error) {
        console.error('Error loading reports:', error);
        showMessage('Error loading reports from Google Sheets.', 'error');
        
        // Initialize empty data if fetch fails
        salesData = [];
        updateSummaryCards();
        updateSalesTable();
    } finally {
        showLoading(false);
    }
}

async function fetchSalesData() {
    try {
        const response = await fetch(GOOGLE_APPS_SCRIPT_URL + '?action=getData', {
            method: 'GET'
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const result = await response.json();
        if (result.status !== 'success') {
            throw new Error(result.message || 'Failed to fetch data');
        }
        
        const rows = result.data || [];
        if (rows.length === 0) {
            return [];
        }
        
        // Skip header row and convert to objects
        return rows.slice(1).map(row => ({
            date: row[0] || '',
            productName: row[1] || '',
            quantity: parseFloat(row[2]) || 0,
            price: parseFloat(row[3]) || 0,
            total: parseFloat(row[4]) || 0,
            budget: parseFloat(row[5]) || 0,
            savings: parseFloat(row[6]) || 0
        }));
    } catch (error) {
        console.error('Error fetching data from Google Sheets:', error);
        return [];
    }
}



function updateSummaryCards() {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    console.log('Updating summary cards with', salesData.length, 'total records');
    
    // Filter data for weekly and monthly
    const weeklyData = salesData.filter(item => {
        const itemDate = new Date(item.date.split('/').reverse().join('-'));
        return itemDate >= oneWeekAgo;
    });
    
    const monthlyData = salesData.filter(item => {
        const itemDate = new Date(item.date.split('/').reverse().join('-'));
        return itemDate >= oneMonthAgo;
    });
    
    console.log('Weekly data:', weeklyData.length, 'records');
    console.log('Monthly data:', monthlyData.length, 'records');
    
    // Calculate weekly summary
    const weeklySummary = calculateSummary(weeklyData);
    console.log('Weekly summary:', weeklySummary);
    document.getElementById('weekly-products').textContent = weeklySummary.totalProducts;
    document.getElementById('weekly-amount').textContent = `Rs. ${weeklySummary.totalAmount.toFixed(2)}`;
    document.getElementById('weekly-budget').textContent = `Rs. ${weeklySummary.totalBudget.toFixed(2)}`;
    document.getElementById('weekly-savings').textContent = `Rs. ${weeklySummary.totalSavings.toFixed(2)}`;
    
    // Calculate monthly summary
    const monthlySummary = calculateSummary(monthlyData);
    console.log('Monthly summary:', monthlySummary);
    document.getElementById('monthly-products').textContent = monthlySummary.totalProducts;
    document.getElementById('monthly-amount').textContent = `Rs. ${monthlySummary.totalAmount.toFixed(2)}`;
    document.getElementById('monthly-budget').textContent = `Rs. ${monthlySummary.totalBudget.toFixed(2)}`;
    document.getElementById('monthly-savings').textContent = `Rs. ${monthlySummary.totalSavings.toFixed(2)}`;
}

function calculateSummary(data) {
    return data.reduce((summary, item) => {
        summary.totalProducts += item.quantity;
        summary.totalAmount += item.total;
        summary.totalBudget += item.budget;
        summary.totalSavings += item.savings;
        return summary;
    }, {
        totalProducts: 0,
        totalAmount: 0,
        totalBudget: 0,
        totalSavings: 0
    });
}

function updateSalesTable() {
    const tbody = document.getElementById('sales-tbody');
    tbody.innerHTML = '';
    
    // Show latest 10 entries
    const recentData = salesData.slice(0, 10);
    
    recentData.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.date}</td>
            <td>${item.productName}</td>
            <td>${item.quantity}</td>
            <td>Rs. ${item.price.toFixed(2)}</td>
            <td>Rs. ${item.total.toFixed(2)}</td>
            <td>Rs. ${item.budget.toFixed(2)}</td>
            <td class="${item.savings >= 0 ? 'positive' : 'negative'}">Rs. ${item.savings.toFixed(2)}</td>
        `;
        tbody.appendChild(row);
    });
}

function downloadPDF() {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Header
        doc.setFontSize(20);
        doc.setTextColor(40, 40, 40);
        doc.text('Haniya Makeup and Gift Shop', 20, 20);
        
        doc.setFontSize(12);
        doc.setTextColor(100, 100, 100);
        doc.text('Rahooja Shopping Center, Pir Jo Goth', 20, 30);
        
        doc.setFontSize(16);
        doc.setTextColor(40, 40, 40);
        doc.text('Sales Report', 20, 45);
        
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleDateString('en-GB')}`, 20, 55);
        
        // Weekly Summary
        doc.setFontSize(14);
        doc.text('Weekly Summary', 20, 70);
        
        const weeklyData = salesData.filter(item => {
            const itemDate = new Date(item.date.split('/').reverse().join('-'));
            const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
            return itemDate >= oneWeekAgo;
        });
        
        const weeklySummary = calculateSummary(weeklyData);
        
        doc.setFontSize(10);
        let yPos = 80;
        doc.text(`Total Products Sold: ${weeklySummary.totalProducts}`, 20, yPos);
        doc.text(`Total Amount: Rs. ${weeklySummary.totalAmount.toFixed(2)}`, 20, yPos + 10);
        doc.text(`Total Budget: Rs. ${weeklySummary.totalBudget.toFixed(2)}`, 20, yPos + 20);
        doc.text(`Total Savings: Rs. ${weeklySummary.totalSavings.toFixed(2)}`, 20, yPos + 30);
        
        // Monthly Summary
        yPos += 50;
        doc.setFontSize(14);
        doc.text('Monthly Summary', 20, yPos);
        
        const monthlyData = salesData.filter(item => {
            const itemDate = new Date(item.date.split('/').reverse().join('-'));
            const oneMonthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
            return itemDate >= oneMonthAgo;
        });
        
        const monthlySummary = calculateSummary(monthlyData);
        
        yPos += 10;
        doc.setFontSize(10);
        doc.text(`Total Products Sold: ${monthlySummary.totalProducts}`, 20, yPos);
        doc.text(`Total Amount: Rs. ${monthlySummary.totalAmount.toFixed(2)}`, 20, yPos + 10);
        doc.text(`Total Budget: Rs. ${monthlySummary.totalBudget.toFixed(2)}`, 20, yPos + 20);
        doc.text(`Total Savings: Rs. ${monthlySummary.totalSavings.toFixed(2)}`, 20, yPos + 30);
        
        // Recent Sales Table
        yPos += 50;
        doc.setFontSize(14);
        doc.text('Recent Sales', 20, yPos);
        
        // Table headers
        yPos += 15;
        doc.setFontSize(8);
        doc.text('Date', 20, yPos);
        doc.text('Product', 45, yPos);
        doc.text('Qty', 80, yPos);
        doc.text('Price', 100, yPos);
        doc.text('Total', 125, yPos);
        doc.text('Budget', 150, yPos);
        doc.text('Savings', 175, yPos);
        
        // Table data
        const recentSales = salesData.slice(0, 15);
        recentSales.forEach((item, index) => {
            yPos += 10;
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            
            doc.text(item.date, 20, yPos);
            doc.text(item.productName.substring(0, 15), 45, yPos);
            doc.text(item.quantity.toString(), 80, yPos);
            doc.text(`Rs. ${item.price.toFixed(0)}`, 100, yPos);
            doc.text(`Rs. ${item.total.toFixed(0)}`, 125, yPos);
            doc.text(`Rs. ${item.budget.toFixed(0)}`, 150, yPos);
            doc.text(`Rs. ${item.savings.toFixed(0)}`, 175, yPos);
        });
        
        // Save the PDF
        const fileName = `Haniya_Sales_Report_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
        
        showMessage('PDF report downloaded successfully!', 'success');
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        showMessage('Error generating PDF report. Please try again.', 'error');
    }
}

// Utility functions
function showTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
    
    // Load reports if reports tab is selected
    if (tabName === 'reports') {
        loadReports();
    }
}

function showLoading(show) {
    const loading = document.getElementById('loading');
    if (show) {
        loading.classList.remove('hidden');
    } else {
        loading.classList.add('hidden');
    }
}

function showMessage(text, type) {
    const message = document.getElementById('message');
    message.textContent = text;
    message.className = `message ${type}`;
    message.classList.remove('hidden');
    
    // Auto hide after 3 seconds
    setTimeout(() => {
        message.classList.add('hidden');
    }, 3000);
}

// Initialize calculations on page load
document.addEventListener('DOMContentLoaded', function() {
    calculateTotals();
});