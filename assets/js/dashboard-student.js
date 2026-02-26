/**
 * French Crash Course Platform - Student Dashboard JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize components
    initCharts();
    setupCourseEnrollment();
    setupTestSystem();
    setupNotesManagement();
    
    // Toggle sidebar on mobile
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            document.querySelector('.dashboard-sidebar').classList.toggle('active');
        });
    }
    
    // Close sidebar when clicking outside on mobile
    const sidebarCloseBtn = document.querySelector('.sidebar-toggle-btn');
    if (sidebarCloseBtn) {
        sidebarCloseBtn.addEventListener('click', function() {
            document.querySelector('.dashboard-sidebar').classList.remove('active');
        });
    }
});

/**
 * Initialize dashboard charts
 */
function initCharts() {
    // Learning progress chart
    const ctx = document.getElementById('learningProgressChart');
    if (ctx) {
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
                datasets: [{
                    label: 'Quiz Scores',
                    data: [65, 70, 68, 75, 82, 80],
                    borderColor: '#4154f1',
                    tension: 0.3,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    }
}

/**
 * Course enrollment system with 6-month auto-expiry
 */
function setupCourseEnrollment() {
    // Handle course enrollment form submission
    const enrollForm = document.querySelector('#enrollCourseModal form');
    if (enrollForm) {
        enrollForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const courseId = document.getElementById('courseSelect').value;
            const trainerId = document.getElementById('trainerSelect').value;
            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').id;
            
            // Validate form
            if (!courseId || !trainerId) {
                showAlert('Please select both course and trainer', 'danger');
                return;
            }
            
            // Simulate enrollment process
            enrollInCourse(courseId, trainerId, paymentMethod);
        });
    }
    
    // Enroll course button in modal
    const enrollButton = document.querySelector('#enrollCourseModal .btn-primary');
    if (enrollButton) {
        enrollButton.addEventListener('click', function() {
            // Get form data
            const courseId = document.getElementById('courseSelect').value;
            const trainerId = document.getElementById('trainerSelect').value;
            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').id;
            
            // Validate form
            if (!courseId || !trainerId) {
                showAlert('Please select both course and trainer', 'danger');
                return;
            }
            
            // Simulate enrollment process
            enrollInCourse(courseId, trainerId, paymentMethod);
        });
    }
}

/**
 * Enroll in a course with 6-month expiry
 */
function enrollInCourse(courseId, trainerId, paymentMethod) {
    // In a real application, this would make an API call to the backend
    
    // Simulate API call
    setTimeout(function() {
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('enrollCourseModal'));
        modal.hide();
        
        // Show success message
        showAlert('Successfully enrolled in the course! Your access will expire in 6 months.', 'success');
        
        // In a real application, the page would be refreshed or updated with the new course
        setTimeout(function() {
            // Simulate page refresh
            showAlert('Refreshing course list...', 'info');
        }, 2000);
    }, 1500);
}

/**
 * Testing system setup (daily, weekly, monthly exams)
 */
function setupTestSystem() {
    // Handle test buttons
    const testButtons = document.querySelectorAll('.test-action button');
    testButtons.forEach(button => {
        button.addEventListener('click', function() {
            const testType = this.closest('.upcoming-test').querySelector('.test-info h6').textContent;
            
            if (this.textContent === 'Take Test') {
                startTest(testType);
            } else {
                showAlert(`Preparing study materials for: ${testType}`, 'info');
            }
        });
    });
}

/**
 * Start a test
 */
function startTest(testType) {
    // In a real application, this would load the test from the backend
    
    // Simulate loading test
    showAlert(`Loading test: ${testType}`, 'info');
    
    // In a real application, this would redirect to the test page or open a test modal
    setTimeout(function() {
        // Simulate test start
        showAlert('Test loaded successfully!', 'success');
    }, 1500);
}

/**
 * Notes management system
 */
function setupNotesManagement() {
    // Handle note download buttons
    const noteButtons = document.querySelectorAll('.note-action button');
    noteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const noteTitle = this.closest('.note-item').querySelector('.note-info h6').textContent;
            downloadNote(noteTitle);
        });
    });
}

/**
 * Download a note
 */
function downloadNote(noteTitle) {
    // In a real application, this would download the file from the server
    
    // Simulate download
    showAlert(`Downloading: ${noteTitle}`, 'info');
    
    // Simulate successful download
    setTimeout(function() {
        showAlert('Download complete!', 'success');
    }, 1500);
}

/**
 * Show alert message
 */
function showAlert(message, type = 'info') {
    // Create alert element
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    // Add to page
    const alertContainer = document.querySelector('.dashboard-content');
    alertContainer.insertBefore(alertDiv, alertContainer.firstChild);
    
    // Auto dismiss after 5 seconds
    setTimeout(function() {
        const alert = bootstrap.Alert.getOrCreateInstance(alertDiv);
        alert.close();
    }, 5000);
}