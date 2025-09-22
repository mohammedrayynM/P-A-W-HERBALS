// auth.js - Handles user authentication

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in when accessing protected pages
    if (!window.location.pathname.endsWith('login.html')) {
        checkAuth();
    }

    // Logout button functionality
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }

    // Display current user if logged in
    displayCurrentUser();
});

// Check authentication status
function checkAuth() {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
        window.location.href = 'login.html';
    }
}

// Display current user in UI
function displayCurrentUser() {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        const userDisplay = document.getElementById('current-user');
        if (userDisplay) {
            userDisplay.textContent = user.name;
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Login form handling (called from login.html)
function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const user = db.getUserByUsername(username);
    
    if (user && user.password === password) {
        // Store only necessary user data
        localStorage.setItem('currentUser', JSON.stringify({
            id: user.id,
            name: user.name,
            username: user.username,
            role: user.role
        }));
        
        window.location.href = 'index.html';
    } else {
        alert('Invalid username or password');
        document.getElementById('password').value = '';
    }
}