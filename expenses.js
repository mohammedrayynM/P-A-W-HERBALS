// expenses.js - Expense tracking functionality

document.addEventListener('DOMContentLoaded', function() {
    const expenseModal = new bootstrap.Modal(document.getElementById('addExpenseModal'));
    const viewBillModal = new bootstrap.Modal(document.getElementById('viewBillModal'));
    const expenseForm = document.getElementById('expenseForm');
    const expensesTable = document.getElementById('expensesTable').getElementsByTagName('tbody')[0];
    
    // Set default date to today
    document.getElementById('expenseDate').valueAsDate = new Date();
    
    // Save expense button
    document.getElementById('saveExpenseBtn').addEventListener('click', function() {
        saveExpense();
    });
    
    // Form submit handler
    expenseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        saveExpense();
    });
    
    // Load expenses on page load
    loadExpenses();
    
    function loadExpenses() {
        expensesTable.innerHTML = '';
        const expenses = db.getExpenses().sort((a, b) => new Date(b.date) - new Date(a.date));
        
        expenses.forEach(expense => {
            const row = expensesTable.insertRow();
            row.innerHTML = `
                <td>${new Date(expense.date).toLocaleDateString('en-IN')}</td>
                <td>${expense.category}</td>
                <td>${expense.description || '-'}</td>
                <td>₹${expense.amount.toLocaleString('en-IN')}</td>
                <td>
                    ${expense.billId ? 
                        `<button class="btn btn-sm btn-info view-bill" data-id="${expense.billId}">
                            <i class="bi bi-receipt"></i> View
                        </button>` : 'No bill'}
                </td>
                <td>
                    <button class="btn btn-sm btn-danger delete-expense" data-id="${expense.id}">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
        });
        
        // Add bill view event listeners
        document.querySelectorAll('.view-bill').forEach(btn => {
            btn.addEventListener('click', function() {
                const billId = parseInt(this.getAttribute('data-id'));
                db.getBillImage(billId, function(bill, error) {
                    if (error) {
                        alert(error);
                        return;
                    }
                    document.getElementById('billImage').src = bill.data;
                    viewBillModal.show();
                });
            });
        });
        
        // Add delete event listeners
        document.querySelectorAll('.delete-expense').forEach(btn => {
            btn.addEventListener('click', function() {
                const expenseId = parseInt(this.getAttribute('data-id'));
                if (confirm('Are you sure you want to delete this expense record?')) {
                    const data = db.getData();
                    data.expenses = data.expenses.filter(e => e.id !== expenseId);
                    db.saveData(data);
                    loadExpenses();
                }
            });
        });
    }
    
    function saveExpense() {
        const category = document.getElementById('expenseCategory').value;
        const description = document.getElementById('expenseDescription').value;
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const date = document.getElementById('expenseDate').value;
        const billFile = document.getElementById('expenseBill').files[0];
        
        if (!category || isNaN(amount) || !date) {
            alert('Please fill all required fields with valid data');
            return;
        }
        
        const expense = {
            category: category,
            description: description,
            amount: amount,
            date: date
        };
        
        if (billFile) {
            db.saveBillImage(billFile, function(billId, error) {
                if (error) {
                    alert('Error saving bill image: ' + error);
                } else {
                    expense.billId = billId;
                }
                completeSave(expense);
            });
        } else {
            completeSave(expense);
        }
    }
    
    function completeSave(expense) {
        db.addExpense(expense);
        expenseForm.reset();
        expenseModal.hide();
        loadExpenses();
    }
});