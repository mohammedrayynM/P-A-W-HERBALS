// sales.js - Sales tracking functionality

document.addEventListener('DOMContentLoaded', function() {
    const saleModal = new bootstrap.Modal(document.getElementById('addSaleModal'));
    const saleForm = document.getElementById('saleForm');
    const salesTable = document.getElementById('salesTable').getElementsByTagName('tbody')[0];
    const productSelect = document.getElementById('saleProduct');
    
    // Load products into dropdown
    loadProductOptions();
    
    // Set default date to today
    document.getElementById('saleDate').valueAsDate = new Date();
    
    // Save sale button
    document.getElementById('saveSaleBtn').addEventListener('click', function() {
        saveSale();
    });
    
    // Form submit handler
    saleForm.addEventListener('submit', function(e) {
        e.preventDefault();
        saveSale();
    });
    
    // Load sales on page load
    loadSales();
    
    // Product selection change handler
    productSelect.addEventListener('change', function() {
        const productId = this.value;
        if (productId) {
            const product = db.getProductById(parseInt(productId));
            if (product) {
                document.getElementById('salePrice').value = product.price;
            }
        }
    });
    
    function loadProductOptions() {
        productSelect.innerHTML = '<option value="">Select Product</option>';
        const products = db.getProducts();
        
        products.forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            option.textContent = `${product.name} (₹${product.price.toLocaleString('en-IN')}, Qty: ${product.quantity})`;
            productSelect.appendChild(option);
        });
    }
    
    function loadSales() {
        salesTable.innerHTML = '';
        const sales = db.getSales().sort((a, b) => new Date(b.date) - new Date(a.date));
        
        sales.forEach(sale => {
            const row = salesTable.insertRow();
            row.innerHTML = `
                <td>${new Date(sale.date).toLocaleDateString('en-IN')}</td>
                <td>${sale.Today}</td>
                <td>${sale.quantity}</td>
                <td>₹${sale.amount.toLocaleString('en-IN')}</td>
                <td>${sale.type}</td>
                <td>
                    <button class="btn btn-sm btn-danger delete-sale" data-id="${sale.id}">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
        });
        
        // Add delete event listeners
        document.querySelectorAll('.delete-sale').forEach(btn => {
            btn.addEventListener('click', function() {
                const saleId = parseInt(this.getAttribute('data-id'));
                if (confirm('Are you sure you want to delete this sale record?')) {
                    const data = db.getData();
                    data.sales = data.sales.filter(s => s.id !== saleId);
                    db.saveData(data);
                    loadSales();
                    loadProductOptions(); // Refresh product quantities
                }
            });
        });
    }
    
    function saveSale() {
        const productId = document.getElementById('saleProduct').value;
        const product = db.getProductById(parseInt(productId));
        const quantity = parseInt(document.getElementById('saleQuantity').value);
        const price = parseFloat(document.getElementById('salePrice').value);
        const type = document.getElementById('saleType').value;
        const date = document.getElementById('saleDate').value;
        
        if (!productId || isNaN(quantity) || isNaN(price) || !type || !date) {
            alert('Please fill all required fields with valid data');
            return;
        }
        
        if (product && quantity > product.quantity) {
            alert(`Only ${product.quantity} units available in stock`);
            return;
        }
        
        const sale = {
            productId: parseInt(productId),
            productName: product ? product.name : 'Unknown Product',
            quantity: quantity,
            amount: quantity * price,
            type: type,
            date: date
        };
        
        db.addSale(sale);
        saleForm.reset();
        saleModal.hide();
        loadSales();
        loadProductOptions(); // Refresh product quantities in dropdown
    }
});