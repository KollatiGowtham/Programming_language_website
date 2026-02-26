/**
 * Course Enrollment and User Registration System
 * Handles signup through enrollment form and manages user accounts
 */

// Store registered users in localStorage (simulating a database)
const STORAGE_KEY = 'frenchpro_registered_users';

// Initialize storage if not exists
if (!localStorage.getItem(STORAGE_KEY)) {
    // Add default Brocode credentials for demo purposes
    const defaultUsers = [
        {
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@brocode.com',
            phone: '+1234567890',
            age: '30',
            gender: 'other',
            password: 'bro123',
            course: 'full-stack',
            education: 'bachelor',
            experience: 'expert',
            role: 'admin',
            registrationDate: new Date().toISOString(),
            isActive: true
        },
        {
            firstName: 'Trainer',
            lastName: 'User',
            email: 'trainer@brocode.com',
            phone: '+1234567891',
            age: '28',
            gender: 'other',
            password: 'bro123',
            course: 'python',
            education: 'master',
            experience: 'expert',
            role: 'trainer',
            registrationDate: new Date().toISOString(),
            isActive: true
        },
        {
            firstName: 'Student',
            lastName: 'User',
            email: 'student@brocode.com',
            phone: '+1234567892',
            age: '20',
            gender: 'other',
            password: 'bro123',
            course: 'python',
            education: 'high-school',
            experience: 'beginner',
            role: 'student',
            registrationDate: new Date().toISOString(),
            isActive: true
        }
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultUsers));
}

document.addEventListener('DOMContentLoaded', function() {
    // Handle enrollment form submission
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const firstName = document.getElementById('firstName').value.trim();
            const lastName = document.getElementById('lastName').value.trim();
            const email = document.getElementById('registerEmail').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const age = document.getElementById('age').value;
            const gender = document.getElementById('gender').value;
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const course = document.getElementById('course').value;
            const education = document.getElementById('education').value;
            const experience = document.getElementById('experience').value;
            const terms = document.getElementById('terms').checked;
            
            // Validate form
            if (!validateEnrollmentForm(firstName, lastName, email, phone, age, gender, password, confirmPassword, course, terms)) {
                return;
            }
            
            // Create user account
            const userData = {
                firstName: firstName,
                lastName: lastName,
                email: email,
                phone: phone,
                age: age,
                gender: gender,
                password: password, // In real app, this would be hashed
                course: course,
                education: education,
                experience: experience,
                role: 'student', // Default role for enrolled users
                registrationDate: new Date().toISOString(),
                isActive: true
            };
            
            // Register user
            if (registerUser(userData)) {
                // Auto-login after successful registration
                const loginData = {
                    email: email,
                    role: 'student',
                    isLoggedIn: true,
                    fullName: `${firstName} ${lastName}`
                };
                
                sessionStorage.setItem('currentUser', JSON.stringify(loginData));
                
                // Show success message and redirect
                alert('Enrollment successful! Welcome to FrenchPro. Redirecting to your dashboard...');
                
                // Redirect to student dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard-student.html';
                }, 1500);
            }
        });
    }
    
    // Update hidden fullName field when first or last name changes
    const firstNameInput = document.getElementById('firstName');
    const lastNameInput = document.getElementById('lastName');
    const fullNameInput = document.getElementById('fullName');
    
    if (firstNameInput && lastNameInput && fullNameInput) {
        function updateFullName() {
            const firstName = firstNameInput.value.trim();
            const lastName = lastNameInput.value.trim();
            fullNameInput.value = `${firstName} ${lastName}`.trim();
        }
        
        firstNameInput.addEventListener('input', updateFullName);
        lastNameInput.addEventListener('input', updateFullName);
    }
});

/**
 * Validate enrollment form data
 */
function validateEnrollmentForm(firstName, lastName, email, phone, age, gender, password, confirmPassword, course, terms) {
    // Basic validation
    if (!firstName || !lastName) {
        alert('Please enter your full name.');
        return false;
    }
    
    if (!email || !isValidEmail(email)) {
        alert('Please enter a valid email address.');
        return false;
    }
    
    if (!phone || !isValidPhone(phone)) {
        alert('Please enter a valid phone number.');
        return false;
    }
    
    if (!age || age < 16 || age > 120) {
        alert('Please enter a valid age (16-120).');
        return false;
    }
    
    if (!gender) {
        alert('Please select your gender.');
        return false;
    }
    
    if (!password || password.length < 6) {
        alert('Password must be at least 6 characters long.');
        return false;
    }
    
    if (password !== confirmPassword) {
        alert('Passwords do not match.');
        return false;
    }
    
    if (!course) {
        alert('Please select a course.');
        return false;
    }
    
    if (!terms) {
        alert('You must agree to the terms and conditions.');
        return false;
    }
    
    // Check if email already exists
    if (isEmailRegistered(email)) {
        alert('This email is already registered. Please sign in or use a different email.');
        return false;
    }
    
    return true;
}

/**
 * Register a new user
 */
function registerUser(userData) {
    try {
        // Get existing users
        const existingUsers = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        
        // Add new user
        existingUsers.push(userData);
        
        // Save back to storage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(existingUsers));
        
        return true;
    } catch (error) {
        console.error('Error registering user:', error);
        alert('An error occurred during registration. Please try again.');
        return false;
    }
}

/**
 * Check if email is already registered
 */
function isEmailRegistered(email) {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return users.some(user => user.email === email);
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate phone number format
 */
function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

/**
 * Authenticate user for login (only registered users)
 */
function authenticateRegisteredUser(email, password) {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        return {
            email: user.email,
            role: user.role,
            fullName: `${user.firstName} ${user.lastName}`,
            isLoggedIn: true
        };
    }
    
    return null;
}