/**
 * Login and Registration functionality for French Crash Course platform
 */

document.addEventListener('DOMContentLoaded', function() {
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            // For demo purposes, we'll use hardcoded credentials
            // In a real application, this would be an API call
            authenticateUser(email, password);
        });
    }
    
    // Registration form submission
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const fullName = document.getElementById('fullName').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            // Validate passwords match
            if (password !== confirmPassword) {
                alert('Passwords do not match!');
                return;
            }
            
            // For demo purposes, we'll simulate registration success
            // In a real application, this would be an API call
            registerUser(fullName, email, password);
        });
    }
});

/**
 * Authenticate user and redirect based on role
 */
function authenticateUser(email, password) {
    // Only allow users who registered through enrollment form
    const user = authenticateRegisteredUser(email, password);
    
    if (user) {
        // Store user info in session storage
        const userData = {
            email: user.email,
            role: user.role,
            fullName: user.fullName,
            isLoggedIn: true
        };
        
        sessionStorage.setItem('currentUser', JSON.stringify(userData));
        
        // Redirect based on role
        switch (user.role) {
            case 'student':
                window.location.href = 'dashboard-student.html';
                break;
            case 'instructor':
            case 'trainer':
                window.location.href = 'dashboard-trainer.html';
                break;
            case 'admin':
                window.location.href = 'dashboard-admin.html';
                break;
            default:
                window.location.href = 'index.html';
        }
    } else {
        alert('Invalid email or password. Please try again.');
    }
}

/**
 * Register a new user
 */
function registerUser(fullName, email, password) {
    // In a real application, this would send data to a server
    // For demo purposes, we'll simulate success and set as student role
    
    const userData = {
        fullName: fullName,
        email: email,
        role: 'student',
        isLoggedIn: true
    };
    
    sessionStorage.setItem('currentUser', JSON.stringify(userData));
    
    // Show success message and redirect
    alert('Registration successful! Redirecting to student dashboard.');
    redirectBasedOnRole('student');
}

/**
 * Redirect user based on their role
 */
function redirectBasedOnRole(role) {
    switch(role) {
        case 'student':
            window.location.href = 'dashboard-student.html';
            break;
        case 'trainer':
            window.location.href = 'dashboard-trainer.html';
            break;
        case 'admin':
            window.location.href = 'dashboard-admin.html';
            break;
        default:
            window.location.href = 'index.html';
    }
}

/**
 * Check if user is logged in
 * Use this function on dashboard pages to protect routes
 */
function checkAuth() {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    
    if (!currentUser || !currentUser.isLoggedIn) {
        window.location.href = 'enroll.html';
        return null;
    }
    
    return currentUser;
}

/**
 * Logout functionality
 */
function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'enroll.html';
}