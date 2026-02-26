/**
 * French Crash Course Platform - Payment Integration
 * Handles payment processing with Stripe and PayPal (placeholder implementation)
 */

class PaymentSystem {
    constructor() {
        this.paymentMethods = ['credit_card', 'paypal'];
        this.selectedMethod = 'credit_card';
        this.transactions = this.loadTransactions();
        this.initEventListeners();
    }

    /**
     * Initialize event listeners
     */
    initEventListeners() {
        // Payment method selection
        document.querySelectorAll('.payment-method-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const method = e.currentTarget.dataset.method;
                if (method) {
                    this.selectPaymentMethod(method);
                }
            });
        });

        // Payment form submission
        const paymentForm = document.getElementById('payment-form');
        if (paymentForm) {
            paymentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.processPayment();
            });
        }
    }

    /**
     * Select payment method
     */
    selectPaymentMethod(method) {
        if (!this.paymentMethods.includes(method)) return;
        
        this.selectedMethod = method;
        
        // Update UI
        document.querySelectorAll('.payment-method-option').forEach(option => {
            if (option.dataset.method === method) {
                option.classList.add('selected');
            } else {
                option.classList.remove('selected');
            }
        });
        
        // Show appropriate form
        document.querySelectorAll('.payment-form-section').forEach(section => {
            if (section.id === `${method}-form`) {
                section.classList.remove('d-none');
            } else {
                section.classList.add('d-none');
            }
        });
    }

    /**
     * Process payment based on selected method
     */
    processPayment() {
        // Get course and price info
        const courseId = document.getElementById('course-id').value;
        const amount = parseFloat(document.getElementById('payment-amount').value);
        
        if (!courseId || isNaN(amount)) {
            this.showNotification('Invalid course or payment amount', 'danger');
            return;
        }
        
        // Show processing message
        this.showNotification(`Processing ${this.selectedMethod} payment...`, 'info');
        
        // Process based on payment method
        if (this.selectedMethod === 'credit_card') {
            this.processCreditCardPayment(courseId, amount);
        } else if (this.selectedMethod === 'paypal') {
            this.processPayPalPayment(courseId, amount);
        }
    }

    /**
     * Process credit card payment (Stripe placeholder)
     */
    processCreditCardPayment(courseId, amount) {
        // Get form values
        const cardNumber = document.getElementById('card-number').value;
        const cardName = document.getElementById('card-name').value;
        const cardExpiry = document.getElementById('card-expiry').value;
        const cardCvc = document.getElementById('card-cvc').value;
        
        // Basic validation
        if (!cardNumber || !cardName || !cardExpiry || !cardCvc) {
            this.showNotification('Please fill in all credit card details', 'warning');
            return;
        }
        
        // In a real implementation, this would use Stripe.js to tokenize card details
        // and send the token to your server for processing
        
        // Simulate API call delay
        setTimeout(() => {
            // Create transaction record
            const transaction = this.createTransaction(courseId, amount, 'credit_card');
            
            // Show success and trigger completion
            this.showNotification('Payment successful!', 'success');
            this.completePayment(transaction);
        }, 2000);
    }

    /**
     * Process PayPal payment (PayPal placeholder)
     */
    processPayPalPayment(courseId, amount) {
        // In a real implementation, this would redirect to PayPal or use PayPal's SDK
        
        // Simulate redirect and return
        this.showNotification('Redirecting to PayPal...', 'info');
        
        // Simulate API call delay
        setTimeout(() => {
            // Create transaction record
            const transaction = this.createTransaction(courseId, amount, 'paypal');
            
            // Show success and trigger completion
            this.showNotification('PayPal payment successful!', 'success');
            this.completePayment(transaction);
        }, 3000);
    }

    /**
     * Create transaction record
     */
    createTransaction(courseId, amount, method) {
        const transaction = {
            id: 'txn-' + Math.random().toString(36).substring(2, 15),
            userId: this.getCurrentUser().id,
            courseId: courseId,
            amount: amount,
            currency: 'USD',
            paymentMethod: method,
            status: 'completed',
            timestamp: new Date().toISOString()
        };
        
        // Add to transactions
        this.transactions.push(transaction);
        this.saveTransactions();
        
        return transaction;
    }

    /**
     * Complete payment process
     */
    completePayment(transaction) {
        // Close payment modal if exists
        const paymentModal = document.getElementById('payment-modal');
        if (paymentModal) {
            const modal = bootstrap.Modal.getInstance(paymentModal);
            if (modal) modal.hide();
        }
        
        // Trigger enrollment completion
        if (window.enrollmentSystem) {
            window.enrollmentSystem.completeEnrollment(transaction.courseId);
        } else {
            // Fallback if enrollment system not available
            window.location.href = `dashboard-student.html?course=${transaction.courseId}&enrolled=true`;
        }
    }

    /**
     * Load transactions from localStorage
     */
    loadTransactions() {
        const stored = localStorage.getItem('paymentTransactions');
        return stored ? JSON.parse(stored) : [];
    }

    /**
     * Save transactions to localStorage
     */
    saveTransactions() {
        localStorage.setItem('paymentTransactions', JSON.stringify(this.transactions));
    }

    /**
     * Get user payment history
     */
    getUserPaymentHistory() {
        const userId = this.getCurrentUser().id;
        return this.transactions.filter(t => t.userId === userId);
    }

    /**
     * Render payment history to a container
     */
    renderPaymentHistory(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const history = this.getUserPaymentHistory();
        
        if (history.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info">
                    No payment history found.
                </div>
            `;
            return;
        }
        
        let html = `
            <div class="table-responsive">
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Course</th>
                            <th>Amount</th>
                            <th>Method</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        history.forEach(transaction => {
            const course = this.getCourseById(transaction.courseId);
            const courseTitle = course ? course.title : 'Unknown Course';
            
            html += `
                <tr>
                    <td>${new Date(transaction.timestamp).toLocaleDateString()}</td>
                    <td>${courseTitle}</td>
                    <td>${transaction.currency} ${transaction.amount.toFixed(2)}</td>
                    <td>${this.formatPaymentMethod(transaction.paymentMethod)}</td>
                    <td><span class="badge bg-success">${transaction.status}</span></td>
                </tr>
            `;
        });
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        container.innerHTML = html;
    }

    /**
     * Format payment method for display
     */
    formatPaymentMethod(method) {
        switch (method) {
            case 'credit_card':
                return 'Credit Card';
            case 'paypal':
                return 'PayPal';
            default:
                return method;
        }
    }

    /**
     * Get course by ID
     */
    getCourseById(courseId) {
        // Try to get from enrollment system first
        if (window.enrollmentSystem && window.enrollmentSystem.courses) {
            const course = window.enrollmentSystem.courses.find(c => c.id === courseId);
            if (course) return course;
        }
        
        // Fallback to sample data
        return {
            id: courseId,
            title: 'French Course'
        };
    }

    /**
     * Get current user info
     */
    getCurrentUser() {
        // In a real app, this would come from the authentication system
        return {
            id: 'user-123',
            name: 'Current User',
            role: 'student'
        };
    }

    /**
     * Show notification to the user
     */
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} alert-dismissible fade show`;
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        `;

        // Add to page
        const container = document.querySelector('.dashboard-content') || document.body;
        container.insertBefore(notification, container.firstChild);

        // Auto dismiss after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

// Initialize payment system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const paymentSystem = new PaymentSystem();
    
    // Expose to global scope for use in other scripts
    window.paymentSystem = paymentSystem;
    
    // Render payment history if container exists
    paymentSystem.renderPaymentHistory('payment-history-container');
});