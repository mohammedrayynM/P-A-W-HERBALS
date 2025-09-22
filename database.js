// database.js - Local database implementation

class Database {
    constructor() {
        this.initializeDatabase();
        this.initializeUploadsFolder();
    }

    initializeDatabase() {
        if (!localStorage.getItem('pawHerbals')) {
            const initialData = {
                products: [
                    {
                        id: 1,
                        name: "Ashwagandha Powder",
                        quantity: 25,
                        price: 350,
                        expiryDate: "2024-06-15",
                        alertLevel: 10
                    },
                    {
                        id: 2,
                        name: "Amla Candy",
                        quantity: 50,
                        price: 200,
                        expiryDate: "2024-08-20",
                        alertLevel: 15
                    }
                ],
                sales: [],
                expenses: [],
                suppliers: [],
                users: [
                    {
                        id: 1,
                        username: 'admin',
                        password: 'admin123',
                        name: 'Store Manager',
                        role: 'admin'
                    },
                    {
                        id: 2,
                        username: 'staff',
                        password: 'staff123',
                        name: 'Store Staff',
                        role: 'staff'
                    }
                ]
            };
            localStorage.setItem('pawHerbals', JSON.stringify(initialData));
        }
    }

    initializeUploadsFolder() {
        if (!window.indexedDB) {
            console.warn("IndexedDB not supported - bill images won't be saved");
            return;
        }

        const request = indexedDB.open('PawHerbalsUploads', 1);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('uploads')) {
                db.createObjectStore('uploads', { keyPath: 'id' });
            }
        };
    }

    getData() {
        return JSON.parse(localStorage.getItem('pawHerbals'));
    }

    saveData(data) {
        localStorage.setItem('pawHerbals', JSON.stringify(data));
    }

    // Products CRUD operations
    getProducts() {
        return this.getData().products;
    }

    getProductById(id) {
        return this.getProducts().find(p => p.id === id);
    }

    saveProduct(product) {
        const data = this.getData();
        
        if (product.id) {
            // Update existing product
            const index = data.products.findIndex(p => p.id === product.id);
            if (index !== -1) {
                data.products[index] = product;
            }
        } else {
            // Add new product
            product.id = Date.now();
            product.createdAt = new Date().toISOString();
            data.products.push(product);
        }
        
        this.saveData(data);
        return product;
    }

    deleteProduct(id) {
        const data = this.getData();
        data.products = data.products.filter(p => p.id !== id);
        this.saveData(data);
    }

    // Sales CRUD operations
    getSales() {
        return this.getData().sales;
    }

    addSale(sale) {
        const data = this.getData();
        sale.id = Date.now();
        sale.date = new Date().toISOString();
        data.sales.push(sale);
        this.saveData(data);
        
        // Update product quantity
        if (sale.productId) {
            const product = this.getProductById(sale.productId);
            if (product) {
                product.quantity -= sale.quantity;
                this.saveProduct(product);
            }
        }
        
        return sale;
    }

    // Expenses CRUD operations
    getExpenses() {
        return this.getData().expenses;
    }

    addExpense(expense) {
        const data = this.getData();
        expense.id = Date.now();
        expense.date = new Date().toISOString();
        data.expenses.push(expense);
        this.saveData(data);
        return expense;
    }

    // Suppliers CRUD operations
    getSuppliers() {
        return this.getData().suppliers;
    }

    getSupplierById(id) {
        return this.getSuppliers().find(s => s.id === id);
    }

    addSupplier(supplier) {
        const data = this.getData();
        supplier.id = Date.now();
        supplier.createdAt = new Date().toISOString();
        data.suppliers.push(supplier);
        this.saveData(data);
        return supplier;
    }

    updateSupplier(supplier) {
        const data = this.getData();
        const index = data.suppliers.findIndex(s => s.id === supplier.id);
        if (index !== -1) {
            data.suppliers[index] = supplier;
            this.saveData(data);
        }
        return supplier;
    }

    // User management
    getUserByUsername(username) {
        return this.getData().users.find(u => u.username === username);
    }

    // Bill image handling with IndexedDB
    saveBillImage(file, callback) {
        if (!window.indexedDB) {
            callback(null, "IndexedDB not supported");
            return;
        }

        const request = indexedDB.open('PawHerbalsUploads', 1);

        request.onsuccess = (event) => {
            const db = event.target.result;
            const transaction = db.transaction(['uploads'], 'readwrite');
            const store = transaction.objectStore('uploads');
            
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageData = e.target.result;
                const upload = {
                    id: Date.now(),
                    name: file.name,
                    type: file.type,
                    data: imageData,
                    uploadedAt: new Date().toISOString()
                };
                
                const request = store.add(upload);
                
                request.onsuccess = () => {
                    callback(upload.id, null);
                };
                
                request.onerror = (e) => {
                    callback(null, "Failed to save image");
                };
            };
            
            reader.readAsDataURL(file);
        };
        
        request.onerror = (event) => {
            callback(null, "Failed to open database");
        };
    }

    getBillImage(id, callback) {
        if (!window.indexedDB) {
            callback(null, "IndexedDB not supported");
            return;
        }

        const request = indexedDB.open('PawHerbalsUploads', 1);

        request.onsuccess = (event) => {
            const db = event.target.result;
            const transaction = db.transaction(['uploads'], 'readonly');
            const store = transaction.objectStore('uploads');
            
            const request = store.get(id);
            
            request.onsuccess = (e) => {
                callback(e.target.result, null);
            };
            
            request.onerror = (e) => {
                callback(null, "Failed to retrieve image");
            };
        };
        
        request.onerror = (event) => {
            callback(null, "Failed to open database");
        };
    }
}

const db = new Database();