// suppliers.js - Supplier and credit management

document.addEventListener('DOMContentLoaded', function() {
    const supplierModal = new bootstrap.Modal(document.getElementById('addSupplierModal'));
    const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
    const supplierForm = document.getElementById('supplierForm');
    const paymentForm = document.getElementById('paymentForm');
    const suppliersTable = document.getElementById('suppliersTable').getElementsByTagName('tbody')[0];
    
    // Load suppliers on page load
    loadSuppliers();
    
    // Save supplier button
    document.getElementById('saveSupplierBtn').addEventListener('click', function() {
        saveSupplier();
    });
    
    // Form submit handler
    supplierForm.addEventListener('submit', function(e) {
        e.preventDefault();
        saveSupplier();
    });
    
    // Save payment button
    document.getElementById('savePaymentBtn').addEventListener('click', function() {
        savePayment();
    });
    
    // Payment form submit handler
    paymentForm.addEventListener('submit', function(e) {
        e.preventDefault();
        savePayment();
    });
    
    function loadSuppliers() {
        suppliersTable.innerHTML = '';
        const suppliers = db.getSuppliers();
        
        suppliers.forEach(supplier => {
            const totalCredit = supplier.totalCredit || 0;
            const paidAmount = supplier.paidAmount || 0;
            const dueAmount = totalCredit - paidAmount;
            
            const row = suppliersTable.insertRow();
            row.innerHTML = `
                <td>${supplier.name}</td>
                <td>${supplier.contact || '-'}</td>
                <td>${supplier.products || '-'}</td>
                <td>₹${totalCredit.toLocaleString('en-IN')}</td>
                <td>₹${paidAmount.toLocaleString('en-IN')}</td>
                <td class="${dueAmount > 0 ? 'text-danger fw-bold' : 'text-success'}">
                    ₹${dueAmount.toLocaleString('en-IN')}
                </td>
                <td>
                    <button class="btn btn-sm btn-warning edit-supplier" data-id="${supplier.id}">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-success make-payment" data-id="${supplier.id}" 
                        data-name="${supplier.name}" data-due="${dueAmount}">
                        <i class="bi bi-cash"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-supplier" data-id="${supplier.id}">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
        });
        
        // Add edit event listeners
        document.querySelectorAll('.edit-supplier').forEach(btn => {
            btn.addEventListener('click', function() {
                const supplierId = parseInt(this.getAttribute('data-id'));
                editSupplier(supplierId);
            });
        });
        
        // Add payment event listeners
        document.querySelectorAll('.make-payment').forEach(btn => {
            btn.addEventListener('click', function() {
                const supplierId = parseInt(this.getAttribute('data-id'));
                const supplierName = this.getAttribute('data-name');
                const currentDue = parseFloat(this.getAttribute('data-due'));
                
                document.getElementById('paymentSupplierId').value = supplierId;
                document.getElementById('paymentSupplierName').textContent = supplierName;
                document.getElementById('paymentCurrentDue').textContent = currentDue.toLocaleString('en-IN');
                document.getElementById('paymentDate').valueAsDate = new Date();
                
                paymentModal.show();
            });
        });
        
        // Add delete event listeners
        document.querySelectorAll('.delete-supplier').forEach(btn => {
            btn.addEventListener('click', function() {
                const supplierId = parseInt(this.getAttribute('data-id'));
                if (confirm('Are you sure you want to delete this supplier?')) {
                    const data = db.getData();
                    data.suppliers = data.suppliers.filter(s => s.id !== supplierId);
                    db.saveData(data);
                    loadSuppliers();
                }
            });
        });
    }
    
    function saveSupplier() {
        const supplierId = document.getElementById('supplierId').value;
        const supplier = {
            name: document.getElementById('supplierName').value,
            contact: document.getElementById('supplierContact').value,
            products: document.getElementById('supplierProducts').value,
            totalCredit: parseFloat(document.getElementById('supplierCredit').value) || 0,
            paidAmount: parseFloat(document.getElementById('supplierPaid').value) || 0,
            lastTransactionDate: document.getElementById('supplierDate').value
        };
        
        if (!supplier.name) {
            alert('Please enter at least the supplier name');
            return;
        }
        
        if (supplierId) {
            supplier.id = parseInt(supplierId);
            db.updateSupplier(supplier);
        } else {
            db.addSupplier(supplier);
        }
        
        supplierForm.reset();
        supplierModal.hide();
        loadSuppliers();
    }
    
    function editSupplier(id) {
        const supplier = db.getSupplierById(id);
        if (supplier) {
            document.getElementById('supplierId').value = supplier.id;
            document.getElementById('supplierName').value = supplier.name;
            document.getElementById('supplierContact').value = supplier.contact || '';
            document.getElementById('supplierProducts').value = supplier.products || '';
            document.getElementById('supplierCredit').value = supplier.totalCredit || '';
            document.getElementById('supplierPaid').value = supplier.paidAmount || '';
            document.getElementById('supplierDate').value = supplier.lastTransactionDate || '';
            
            supplierModal.show();
        }
    }
    
    function savePayment() {
        const supplierId = parseInt(document.getElementById('paymentSupplierId').value);
        const amount = parseFloat(document.getElementById('paymentAmount').value);
        const date = document.getElementById('paymentDate').value;
        const method = document.getElementById('paymentMethod').value;
        const notes = document.getElementById('paymentNotes').value;
        
        if (isNaN(amount) || amount <= 0) {
            alert('Please enter a valid payment amount');
            return;
        }
        
        const supplier = db.getSupplierById(supplierId);
        if (supplier) {
            supplier.paidAmount = (supplier.paidAmount || 0) + amount;
            supplier.lastTransactionDate = date;
            
            // Add payment note if exists
            if (notes) {
                supplier.notes = supplier.notes || [];
                supplier.notes.push({
                    date: new Date().toISOString(),
                    amount: amount,
                    method: method,
                    notes: notes
                });
            }
            
            db.updateSupplier(supplier);
            paymentForm.reset();
            paymentModal.hide();
            loadSuppliers();
        }
    }
});