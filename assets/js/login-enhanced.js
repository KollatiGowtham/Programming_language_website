/**
 * Enhanced Login System with Modern Authentication Features
 * Includes form validation, error handling, session management, and security features
 */

class EnhancedLoginSystem {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkExistingSession();
        this.setupPasswordToggle();
        this.setupFormValidation();
    }

    setupEventListeners() {
        const loginForm = document.getElementById('loginForm');
        const forgotPasswordForm = document.getElementById('forgotPasswordForm');
        const sendResetButton = document.getElementById('sendResetLink');

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        if (forgotPasswordForm) {
            forgotPasswordForm.addEventListener('submit', (e) => this.handlePasswordReset(e));
        }

        if (sendResetButton) {
            sendResetButton.addEventListener('click', (e) => this.handlePasswordReset(e));
        }

        // Handle modal events
        const forgotPasswordModal = document.getElementById('forgotPasswordModal');
        if (forgotPasswordModal) {
            forgotPasswordModal.addEventListener('hidden.bs.modal', () => this.resetForgotPasswordForm());
        }
    }

    setupPasswordToggle() {
        const toggleButton = document.getElementById('togglePassword');
        const passwordInput = document.getElementById('password');

        if (toggleButton && passwordInput) {
            toggleButton.addEventListener('click', () => {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                
                // Toggle eye icon
                const icon = toggleButton.querySelector('i');
                if (icon) {
                    icon.classList.toggle('bi-eye');
                    icon.classList.toggle('bi-eye-slash');
                }
            });
        }
    }

    setupFormValidation() {
        const forms = document.querySelectorAll('.needs-validation');
        
        Array.from(forms).forEach(form => {
            form.addEventListener('submit', event => {
                if (!form.checkValidity()) {
                    event.preventDefault();
                    event.stopPropagation();
                }
                form.classList.add('was-validated');
            }, false);
        });
    }

    checkExistingSession() {
        const currentUser = sessionStorage.getItem('currentUser');
        const rememberMe = localStorage.getItem('rememberMe');
        
        if (currentUser || rememberMe) {
            // Auto-fill email if remember me was checked
            if (rememberMe) {
                const userData = JSON.parse(rememberMe);
                const emailInput = document.getElementById('email');
                if (emailInput && userData.email) {
                    emailInput.value = userData.email;
                    document.getElementById('rememberMe').checked = true;
                }
            }
            
            // Check if session is still valid
            this.validateSession();
        }
    }

    validateSession() {
        const currentUser = sessionStorage.getItem('currentUser');
        if (currentUser) {
            const userData = JSON.parse(currentUser);
            const loginTime = new Date(userData.loginTime || Date.now());
            const now = new Date();
            const sessionDuration = 24 * 60 * 60 * 1000; // 24 hours
            
            if (now - loginTime > sessionDuration) {
                this.logout();
            } else {
                // Session is valid, redirect to dashboard
                this.redirectToDashboard(userData.role);
            }
        }
    }

    async handleLogin(event) {
        event.preventDefault();
        
        const form = event.target;
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        // Show loading state
        this.setLoadingState(true);
        this.hideAlerts();

        try {
            // Simulate API call delay
            await this.simulateApiCall();

            // Authenticate user
            const user = this.authenticateUser(email, password);
            
            if (user) {
                // Successful login
                await this.handleSuccessfulLogin(user, rememberMe);
            } else {
                // Failed login
                this.handleFailedLogin('Invalid email or password. Please try again.');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.handleFailedLogin('An error occurred during login. Please try again.');
        } finally {
            this.setLoadingState(false);
        }
    }

    authenticateUser(email, password) {
        // Use the existing authentication function from course-enrollment.js
        if (typeof authenticateRegisteredUser === 'function') {
            return authenticateRegisteredUser(email, password);
        }
        
        // Fallback to basic authentication if course-enrollment.js is not available
        const users = JSON.parse(localStorage.getItem('frenchpro_registered_users') || '[]');
        return users.find(user => user.email === email && user.password === password);
    }

    async handleSuccessfulLogin(user, rememberMe) {
        // Use session manager to create secure session
        if (typeof sessionManager !== 'undefined') {
            sessionManager.createSession(user, rememberMe);
        } else {
            // Fallback to basic session storage
            const loginData = {
                email: user.email,
                role: user.role,
                fullName: user.fullName || `${user.firstName} ${user.lastName}`,
                isLoggedIn: true,
                loginTime: new Date().toISOString()
            };
            sessionStorage.setItem('currentUser', JSON.stringify(loginData));
            
            if (rememberMe) {
                localStorage.setItem('rememberMe', JSON.stringify({ email: user.email }));
            }
        }

        // Show success message
        this.showSuccessAlert('Login successful! Redirecting to your dashboard...');

        // Redirect after delay
        setTimeout(() => {
            this.redirectToDashboard(user.role);
        }, 1500);
    }

    handleFailedLogin(message) {
        this.showErrorAlert(message);
        
        // Clear password field
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.value = '';
            passwordInput.focus();
        }

        // Increment failed login attempts
        this.incrementFailedAttempts();
    }

    redirectToDashboard(role) {
        const dashboards = {
            'student': 'dashboard-student.html',
            'trainer': 'dashboard-trainer.html',
            'instructor': 'dashboard-trainer.html',
            'admin': 'dashboard-admin.html'
        };

        const dashboard = dashboards[role] || 'index.html';
        window.location.href = dashboard;
    }

    handlePasswordReset(event) {
        event.preventDefault();
        
        const resetEmail = document.getElementById('resetEmail');
        const resetMessage = document.getElementById('resetMessage');
        
        if (!resetEmail.checkValidity()) {
            resetEmail.classList.add('is-invalid');
            return;
        }

        const email = resetEmail.value.trim();
        
        // Show loading state
        const sendButton = document.getElementById('sendResetLink');
        const originalText = sendButton.innerHTML;
        sendButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Sending...';
        sendButton.disabled = true;

        // Simulate API call
        setTimeout(() => {
            // Check if email exists in registered users
            const users = JSON.parse(localStorage.getItem('frenchpro_registered_users') || '[]');
            const userExists = users.some(user => user.email === email);

            if (userExists) {
                this.showResetMessage('Password reset instructions have been sent to your email.', 'success');
                
                // Close modal after delay
                setTimeout(() => {
                    const modal = bootstrap.Modal.getInstance(document.getElementById('forgotPasswordModal'));
                    if (modal) {
                        modal.hide();
                    }
                }, 2000);
            } else {
                this.showResetMessage('No account found with this email address.', 'danger');
            }

            // Restore button state
            sendButton.innerHTML = originalText;
            sendButton.disabled = false;
        }, 1500);
    }

    resetForgotPasswordForm() {
        const form = document.getElementById('forgotPasswordForm');
        const message = document.getElementById('resetMessage');
        
        if (form) {
            form.reset();
            form.classList.remove('was-validated');
        }
        
        if (message) {
            message.classList.add('d-none');
        }
    }

    // UI Helper Methods
    setLoadingState(isLoading) {
        const loginButton = document.getElementById('loginButton');
        const loginText = loginButton.querySelector('.login-text');
        const loginSpinner = loginButton.querySelector('.login-spinner');
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');

        if (isLoading) {
            loginButton.disabled = true;
            loginText.classList.add('d-none');
            loginSpinner.classList.remove('d-none');
            emailInput.disabled = true;
            passwordInput.disabled = true;
        } else {
            loginButton.disabled = false;
            loginText.classList.remove('d-none');
            loginSpinner.classList.add('d-none');
            emailInput.disabled = false;
            passwordInput.disabled = false;
        }
    }

    showErrorAlert(message) {
        const errorAlert = document.getElementById('loginError');
        const errorMessage = document.getElementById('errorMessage');
        
        if (errorAlert && errorMessage) {
            errorMessage.textContent = message;
            errorAlert.classList.remove('d-none');
            errorAlert.classList.add('show');
        }
    }

    showSuccessAlert(message) {
        const successAlert = document.getElementById('loginSuccess');
        const successMessage = document.getElementById('successMessage');
        
        if (successAlert && successMessage) {
            successMessage.textContent = message;
            successAlert.classList.remove('d-none');
            successAlert.classList.add('show');
        }
    }

    hideAlerts() {
        const errorAlert = document.getElementById('loginError');
        const successAlert = document.getElementById('loginSuccess');
        
        if (errorAlert) {
            errorAlert.classList.add('d-none');
            errorAlert.classList.remove('show');
        }
        
        if (successAlert) {
            successAlert.classList.add('d-none');
            successAlert.classList.remove('show');
        }
    }

    showResetMessage(message, type) {
        const messageDiv = document.getElementById('resetMessage');
        if (messageDiv) {
            messageDiv.textContent = message;
            messageDiv.className = `alert alert-${type}`;
            messageDiv.classList.remove('d-none');
        }
    }

    // Security Methods
    incrementFailedAttempts() {
        const attempts = parseInt(sessionStorage.getItem('failedLoginAttempts') || '0') + 1;
        sessionStorage.setItem('failedLoginAttempts', attempts.toString());
        
        // Implement rate limiting after 3 failed attempts
        if (attempts >= 3) {
            this.showErrorAlert('Too many failed attempts. Please try again in 5 minutes.');
            
            // Disable login button for 5 minutes
            const loginButton = document.getElementById('loginButton');
            if (loginButton) {
                loginButton.disabled = true;
                setTimeout(() => {
                    loginButton.disabled = false;
                    sessionStorage.removeItem('failedLoginAttempts');
                }, 5 * 60 * 1000); // 5 minutes
            }
        }
    }

    logout() {
        sessionStorage.removeItem('currentUser');
        localStorage.removeItem('rememberMe');
        sessionStorage.removeItem('failedLoginAttempts');
    }

    // Utility Methods
    async simulateApiCall() {
        return new Promise(resolve => setTimeout(resolve, 1000));
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

// Initialize the enhanced login system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new EnhancedLoginSystem();
});