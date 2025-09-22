// products.js - Product management functionality

document.addEventListener('DOMContentLoaded', function() {
    // Initialize modal
    const productModal = new bootstrap.Modal(document.getElementById('addProductModal'));
    const productForm = document.getElementById('productForm');
    const productsTable = document.getElementById('productsTable').getElementsByTagName('tbody')[0];
    
    // Load products on page load
    loadProducts();
    
    // Save product button
    // document.getElementById('saveProductBtn').addEventListener('click', function() {
    //     console.log('Clicked=======>');
    //     saveProduct();
    // });
    
    // Form submit handler
    productForm.addEventListener('submit', function(e) {
        e.preventDefault();
        saveProduct();
    });
    
    // Load products function
    function loadProducts() {
        productsTable.innerHTML = '';
        const products = db.getProducts();
        
        products.forEach(product => {
            const row = productsTable.insertRow();
            row.innerHTML = `
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td>${product.quantity}</td>
                <td>₹${product.price.toLocaleString('en-IN')}</td>
                <td>${product.expiryDate ? new Date(product.expiryDate).toLocaleDateString('en-IN') : 'N/A'}</td>
                <td>
                    <button class="btn btn-sm btn-warning edit-product" data-id="${product.id}">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-product" data-id="${product.id}">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
        });
        
        // Add edit event listeners
        document.querySelectorAll('.edit-product').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = parseInt(this.getAttribute('data-id'));
                editProduct(productId);
            });
        });
        
        // Add delete event listeners
        document.querySelectorAll('.delete-product').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = parseInt(this.getAttribute('data-id'));
                if (confirm('Are you sure you want to delete this product?')) {
                    db.deleteProduct(productId);
                    loadProducts();
                }
            });
        });
    }
    
    // Save product function
    function saveProduct() {
        const productId = document.getElementById('productId').value;
        const product = {
            name: document.getElementById('productName').value,
            quantity: parseInt(document.getElementById('productQuantity').value),
            price: parseFloat(document.getElementById('productPrice').value),
            expiryDate: document.getElementById('productExpiry').value,
            alertLevel: parseInt(document.getElementById('productAlert').value) || 10
        };
        console.log('========>',product);
        
        if (productId) {
            product.id = parseInt(productId);
        }
        
        if (!product.name || isNaN(product.quantity) || isNaN(product.price)) {
            alert('Please fill all required fields with valid data');
            return;
        }
        
        db.saveProduct(product);
        productForm.reset();
        productModal.hide();
        loadProducts();
    }
    
    // Edit product function
    function editProduct(id) {
        const product = db.getProductById(id);
        if (product) {
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productQuantity').value = product.quantity;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productExpiry').value = product.expiryDate || '';
            document.getElementById('productAlert').value = product.alertLevel || 10;
            
            productModal.show();
        }
    }
});