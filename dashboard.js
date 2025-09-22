document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    checkAuth();
    
    // Set current date
    updateCurrentDate();
    
    // Load dashboard data
    updateDashboardStats();
    renderIncomeExpenseChart();
    renderExpiringProducts();
    renderLowStockAlerts();
    renderRecentTransactions();
});

function updateCurrentDate() {
    const currentDate = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = currentDate.toLocaleDateString('en-IN', options);
}

function updateDashboardStats() {
    const today = new Date().toISOString().split('T')[0];
    
    // Today's sales
    const todaySales = db.getSales()
        .filter(sale => sale.date.startsWith(today))
        .reduce((sum, sale) => sum + sale.amount, 0);
    document.getElementById('today-sales').textContent = `₹${todaySales.toLocaleString('en-IN')}`;
    
    // Today's expenses
    const todayExpenses = db.getExpenses()
        .filter(expense => expense.date.startsWith(today))
        .reduce((sum, exp) => sum + exp.amount, 0);
    document.getElementById('today-expenses').textContent = `₹${todayExpenses.toLocaleString('en-IN')}`;
    
    // Outstanding credit
    const outstandingCredit = db.getSuppliers()
        .reduce((sum, supplier) => sum + (supplier.totalCredit || 0) - (supplier.paidAmount || 0), 0);
    document.getElementById('outstanding-credit').textContent = `₹${outstandingCredit.toLocaleString('en-IN')}`;
    
    // Total products
    const totalProducts = db.getProducts().length;
    document.getElementById('total-products').textContent = totalProducts;
}

function renderIncomeExpenseChart() {
    const ctx = document.getElementById('incomeExpenseChart').getContext('2d');
    const last7Days = getLast7Days();
    
    const incomeData = last7Days.map(day => {
        return db.getSales()
            .filter(sale => sale.date.startsWith(day))
            .reduce((sum, sale) => sum + sale.amount, 0);
    });
    
    const expenseData = last7Days.map(day => {
        return db.getExpenses()
            .filter(expense => expense.date.startsWith(day))
            .reduce((sum, exp) => sum + exp.amount, 0);
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: last7Days.map(day => formatDateForDisplay(day)),
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    backgroundColor: 'rgba(54, 162, 235, 0.7)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    backgroundColor: 'rgba(255, 99, 132, 0.7)',
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value.toLocaleString('en-IN');
                        }
                    }
                }
            },
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ₹' + context.raw.toLocaleString('en-IN');
                        }
                    }
                }
            }
        }
    });
}

function renderExpiringProducts() {
    const products = db.getProducts();
    const today = new Date();
    const next30Days = new Date();
    next30Days.setDate(today.getDate() + 30);
    
    const expiringProducts = products.filter(p => {
        if (!p.expiryDate) return false;
        const expiryDate = new Date(p.expiryDate);
        return expiryDate >= today && expiryDate <= next30Days;
    }).sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
    
    const tableBody = document.getElementById('expiring-products');
    tableBody.innerHTML = '';
    
    expiringProducts.forEach(product => {
        const row = document.createElement('tr');
        const expiryDate = new Date(product.expiryDate);
        const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        row.innerHTML = `
            <td>${product.name}</td>
            <td class="${daysLeft < 7 ? 'expiring-soon' : ''}">${formatDateForDisplay(product.expiryDate)} (${daysLeft}d)</td>
            <td>${product.quantity}</td>
        `;
        tableBody.appendChild(row);
    });
}

function renderLowStockAlerts() {
    const products = db.getProducts();
    const lowStockProducts = products.filter(p => p.quantity < (p.alertLevel || 10));
    
    const tableBody = document.getElementById('low-stock-alerts');
    tableBody.innerHTML = '';
    
    lowStockProducts.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.name}</td>
            <td class="${product.quantity < 5 ? 'alert-low' : ''}">${product.quantity}</td>
            <td>${product.alertLevel || 10}</td>
        `;
        tableBody.appendChild(row);
    });
}

function renderRecentTransactions() {
    const sales = db.getSales()
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 3)
        .map(sale => ({
            date: sale.date,
            type: 'Sale: ' + (sale.type || 'Cash'),
            amount: sale.amount
        }));
    
    const expenses = db.getExpenses()
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 3)
        .map(expense => ({
            date: expense.date,
            type: 'Expense: ' + expense.category,
            amount: -expense.amount
        }));
    
    const transactions = [...sales, ...expenses]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    const tableBody = document.getElementById('recent-transactions');
    tableBody.innerHTML = '';
    
    transactions.forEach(trans => {
        const row = document.createElement('tr');
        const amountClass = trans.amount >= 0 ? 'text-success' : 'text-danger';
        const amountSign = trans.amount >= 0 ? '+' : '';
        
        row.innerHTML = `
            <td>${formatDateForDisplay(trans.date.split('T')[0])}</td>
            <td>${trans.type}</td>
            <td class="${amountClass}">${amountSign}₹${Math.abs(trans.amount).toLocaleString('en-IN')}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Helper functions
function getLast7Days() {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
}

function formatDateForDisplay(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}