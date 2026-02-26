/**
 * French Crash Course Platform - Testing System
 * Handles daily, weekly, and monthly assessments with auto-grading for MCQs
 */

class TestingSystem {
    constructor() {
        this.tests = this.loadTests();
        this.userAnswers = {};
        this.currentTest = null;
        this.initEventListeners();
    }

    /**
     * Initialize event listeners
     */
    initEventListeners() {
        // Start test button
        document.querySelectorAll('.start-test-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const testId = e.target.dataset.testId;
                if (testId) {
                    this.startTest(testId);
                }
            });
        });

        // Submit test button
        const submitButton = document.getElementById('submit-test-btn');
        if (submitButton) {
            submitButton.addEventListener('click', () => {
                this.submitTest();
            });
        }
    }

    /**
     * Start a test
     */
    startTest(testId) {
        // Find the test in our collection
        const test = this.tests.find(t => t.id === testId);
        if (!test) {
            this.showNotification('Test not found', 'danger');
            return;
        }

        this.currentTest = test;
        this.userAnswers = {};

        // Update UI to show test
        const testContainer = document.getElementById('test-container');
        if (!testContainer) return;

        // Create test UI
        let questionsHtml = '';
        test.questions.forEach((question, index) => {
            questionsHtml += `
                <div class="card mb-4 test-question" data-question-id="${question.id}">
                    <div class="card-header bg-light">
                        <h5 class="mb-0">Question ${index + 1}</h5>
                    </div>
                    <div class="card-body">
                        <p class="question-text">${question.text}</p>
                        ${this.renderQuestionOptions(question)}
                    </div>
                </div>
            `;
        });

        testContainer.innerHTML = `
            <div class="test-header mb-4">
                <h3>${test.title}</h3>
                <p>${test.description}</p>
                <div class="d-flex justify-content-between align-items-center">
                    <span class="badge bg-primary">${test.type} Test</span>
                    <span class="badge bg-info">${test.questions.length} Questions</span>
                    <span class="badge bg-warning">${test.timeLimit} Minutes</span>
                </div>
            </div>
            <div class="test-questions">
                ${questionsHtml}
            </div>
            <div class="test-footer mt-4 d-flex justify-content-between">
                <button class="btn btn-secondary" id="save-progress-btn">Save Progress</button>
                <button class="btn btn-primary" id="submit-test-btn">Submit Test</button>
            </div>
        `;

        // Add event listeners to the options
        document.querySelectorAll('.test-question input[type="radio"], .test-question input[type="checkbox"]').forEach(input => {
            input.addEventListener('change', (e) => {
                const questionId = e.target.name.split('-')[1];
                const optionId = e.target.value;
                
                // For MCQs with single answer
                if (e.target.type === 'radio') {
                    this.userAnswers[questionId] = optionId;
                } 
                // For MCQs with multiple answers
                else if (e.target.type === 'checkbox') {
                    if (!this.userAnswers[questionId]) {
                        this.userAnswers[questionId] = [];
                    }
                    
                    if (e.target.checked) {
                        this.userAnswers[questionId].push(optionId);
                    } else {
                        this.userAnswers[questionId] = this.userAnswers[questionId].filter(id => id !== optionId);
                    }
                }
            });
        });

        // Add event listener for save progress button
        const saveButton = document.getElementById('save-progress-btn');
        if (saveButton) {
            saveButton.addEventListener('click', () => {
                this.saveProgress();
            });
        }

        // Start test timer
        this.startTimer(test.timeLimit);
    }

    /**
     * Render question options based on question type
     */
    renderQuestionOptions(question) {
        if (question.type === 'mcq-single') {
            return question.options.map(option => `
                <div class="form-check">
                    <input class="form-check-input" type="radio" name="question-${question.id}" id="option-${option.id}" value="${option.id}">
                    <label class="form-check-label" for="option-${option.id}">
                        ${option.text}
                    </label>
                </div>
            `).join('');
        } else if (question.type === 'mcq-multiple') {
            return question.options.map(option => `
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" name="question-${question.id}" id="option-${option.id}" value="${option.id}">
                    <label class="form-check-label" for="option-${option.id}">
                        ${option.text}
                    </label>
                </div>
            `).join('');
        } else if (question.type === 'subjective') {
            return `
                <div class="form-group">
                    <textarea class="form-control" id="answer-${question.id}" rows="4" placeholder="Type your answer here..."></textarea>
                </div>
            `;
        }
        return '';
    }

    /**
     * Start test timer
     */
    startTimer(minutes) {
        const timerElement = document.createElement('div');
        timerElement.className = 'test-timer alert alert-warning';
        timerElement.id = 'test-timer';
        
        const testHeader = document.querySelector('.test-header');
        if (testHeader) {
            testHeader.appendChild(timerElement);
        }
        
        const totalSeconds = minutes * 60;
        let secondsRemaining = totalSeconds;
        
        const updateTimer = () => {
            const minutesLeft = Math.floor(secondsRemaining / 60);
            const secondsLeft = secondsRemaining % 60;
            
            timerElement.textContent = `Time Remaining: ${minutesLeft}:${secondsLeft < 10 ? '0' : ''}${secondsLeft}`;
            
            if (secondsRemaining <= 300) { // 5 minutes warning
                timerElement.classList.remove('alert-warning');
                timerElement.classList.add('alert-danger');
            }
            
            if (secondsRemaining <= 0) {
                clearInterval(timerInterval);
                this.submitTest(true); // Auto-submit when time is up
            }
            
            secondsRemaining--;
        };
        
        updateTimer(); // Initial update
        const timerInterval = setInterval(updateTimer, 1000);
    }

    /**
     * Save test progress
     */
    saveProgress() {
        if (!this.currentTest) return;
        
        // In a real app, this would save to server
        localStorage.setItem(`test-progress-${this.currentTest.id}`, JSON.stringify({
            testId: this.currentTest.id,
            answers: this.userAnswers,
            timestamp: new Date().toISOString()
        }));
        
        this.showNotification('Progress saved successfully', 'success');
    }

    /**
     * Submit test for grading
     */
    submitTest(isAutoSubmit = false) {
        if (!this.currentTest) return;
        
        if (isAutoSubmit) {
            this.showNotification('Time\'s up! Your test has been automatically submitted.', 'warning');
        }
        
        // Calculate score for MCQs
        const results = this.gradeTest();
        
        // Save results
        this.saveTestResults(results);
        
        // Show results
        this.displayTestResults(results);
    }

    /**
     * Grade the test automatically for MCQs
     */
    gradeTest() {
        if (!this.currentTest) return null;
        
        const results = {
            testId: this.currentTest.id,
            testTitle: this.currentTest.title,
            testType: this.currentTest.type,
            timestamp: new Date().toISOString(),
            totalQuestions: this.currentTest.questions.length,
            answeredQuestions: Object.keys(this.userAnswers).length,
            correctAnswers: 0,
            score: 0,
            maxScore: 0,
            questionResults: []
        };
        
        // Process each question
        this.currentTest.questions.forEach(question => {
            const userAnswer = this.userAnswers[question.id];
            let isCorrect = false;
            let points = 0;
            
            // Calculate max possible score
            results.maxScore += question.points;
            
            // Grade based on question type
            if (question.type === 'mcq-single') {
                isCorrect = userAnswer === question.correctAnswer;
                points = isCorrect ? question.points : 0;
            } 
            else if (question.type === 'mcq-multiple') {
                // For multiple choice, all correct options must be selected and no incorrect ones
                if (Array.isArray(userAnswer) && Array.isArray(question.correctAnswers)) {
                    const allCorrectSelected = question.correctAnswers.every(answer => 
                        userAnswer.includes(answer)
                    );
                    const noIncorrectSelected = userAnswer.every(answer => 
                        question.correctAnswers.includes(answer)
                    );
                    
                    isCorrect = allCorrectSelected && noIncorrectSelected;
                    points = isCorrect ? question.points : 0;
                }
            }
            else if (question.type === 'subjective') {
                // Subjective questions need manual grading
                isCorrect = null; // Pending manual review
                points = null; // Pending manual review
            }
            
            // Add to correct answers count if correct
            if (isCorrect === true) {
                results.correctAnswers++;
                results.score += points;
            }
            
            // Add to question results
            results.questionResults.push({
                questionId: question.id,
                questionText: question.text,
                userAnswer: userAnswer,
                correctAnswer: question.type === 'mcq-single' ? question.correctAnswer : question.correctAnswers,
                isCorrect: isCorrect,
                points: points,
                maxPoints: question.points,
                needsReview: question.type === 'subjective'
            });
        });
        
        // Calculate percentage score
        results.percentage = results.maxScore > 0 ? 
            Math.round((results.score / results.maxScore) * 100) : 0;
        
        return results;
    }

    /**
     * Save test results
     */
    saveTestResults(results) {
        if (!results) return;
        
        // Get existing results
        let userResults = JSON.parse(localStorage.getItem('userTestResults') || '[]');
        
        // Add new results
        userResults.push(results);
        
        // Save back to storage
        localStorage.setItem('userTestResults', JSON.stringify(userResults));
    }

    /**
     * Display test results to user
     */
    displayTestResults(results) {
        if (!results) return;
        
        const testContainer = document.getElementById('test-container');
        if (!testContainer) return;
        
        // Create results UI
        let questionResultsHtml = '';
        results.questionResults.forEach((result, index) => {
            let statusBadge = '';
            
            if (result.needsReview) {
                statusBadge = '<span class="badge bg-info">Pending Review</span>';
            } else if (result.isCorrect) {
                statusBadge = '<span class="badge bg-success">Correct</span>';
            } else {
                statusBadge = '<span class="badge bg-danger">Incorrect</span>';
            }
            
            questionResultsHtml += `
                <div class="card mb-3 ${result.isCorrect ? 'border-success' : result.needsReview ? 'border-info' : 'border-danger'}">
                    <div class="card-header d-flex justify-content-between align-items-center">
                        <h6 class="mb-0">Question ${index + 1}</h6>
                        ${statusBadge}
                    </div>
                    <div class="card-body">
                        <p>${result.questionText}</p>
                        <div class="row">
                            <div class="col-md-6">
                                <p><strong>Your Answer:</strong> ${this.formatAnswer(result.userAnswer)}</p>
                            </div>
                            <div class="col-md-6">
                                ${!result.needsReview ? `<p><strong>Correct Answer:</strong> ${this.formatAnswer(result.correctAnswer)}</p>` : ''}
                            </div>
                        </div>
                        ${!result.needsReview ? `<p><strong>Points:</strong> ${result.points} / ${result.maxPoints}</p>` : '<p><em>This question will be reviewed by your trainer</em></p>'}
                    </div>
                </div>
            `;
        });
        
        // Determine result message and color
        let resultMessage = '';
        let resultClass = '';
        
        if (results.percentage >= 90) {
            resultMessage = 'Excellent! You\'ve mastered this material.';
            resultClass = 'success';
        } else if (results.percentage >= 70) {
            resultMessage = 'Good job! You have a solid understanding.';
            resultClass = 'primary';
        } else if (results.percentage >= 50) {
            resultMessage = 'You passed, but there\'s room for improvement.';
            resultClass = 'warning';
        } else {
            resultMessage = 'You need to review this material more thoroughly.';
            resultClass = 'danger';
        }
        
        testContainer.innerHTML = `
            <div class="test-results">
                <div class="card mb-4">
                    <div class="card-header bg-${resultClass} text-white">
                        <h3 class="mb-0">Test Results: ${results.testTitle}</h3>
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-6">
                                <h4>Score: ${results.score} / ${results.maxScore} (${results.percentage}%)</h4>
                                <p>${resultMessage}</p>
                            </div>
                            <div class="col-md-6">
                                <div class="d-flex justify-content-between mb-2">
                                    <span>Total Questions:</span>
                                    <span>${results.totalQuestions}</span>
                                </div>
                                <div class="d-flex justify-content-between mb-2">
                                    <span>Answered Questions:</span>
                                    <span>${results.answeredQuestions}</span>
                                </div>
                                <div class="d-flex justify-content-between mb-2">
                                    <span>Correct Answers:</span>
                                    <span>${results.correctAnswers}</span>
                                </div>
                                <div class="d-flex justify-content-between">
                                    <span>Date Completed:</span>
                                    <span>${new Date(results.timestamp).toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <h4 class="mb-3">Question Details</h4>
                ${questionResultsHtml}
                
                <div class="mt-4">
                    <button class="btn btn-primary" id="back-to-tests-btn">Back to Tests</button>
                    <button class="btn btn-outline-primary" id="download-results-btn">Download Results</button>
                </div>
            </div>
        `;
        
        // Add event listeners
        const backButton = document.getElementById('back-to-tests-btn');
        if (backButton) {
            backButton.addEventListener('click', () => {
                // In a real app, this would navigate back to the tests list
                window.location.href = '#tests';
            });
        }
        
        const downloadButton = document.getElementById('download-results-btn');
        if (downloadButton) {
            downloadButton.addEventListener('click', () => {
                this.downloadTestResults(results);
            });
        }
    }

    /**
     * Format answer for display
     */
    formatAnswer(answer) {
        if (Array.isArray(answer)) {
            return answer.join(', ');
        }
        return answer || 'No answer provided';
    }

    /**
     * Download test results as PDF (simulated)
     */
    downloadTestResults(results) {
        // In a real app, this would generate a PDF
        this.showNotification('Downloading test results...', 'info');
        
        setTimeout(() => {
            this.showNotification('Test results downloaded successfully', 'success');
        }, 1500);
    }

    /**
     * Load tests from localStorage or return sample data
     */
    loadTests() {
        const stored = localStorage.getItem('courseTests');
        if (stored) {
            return JSON.parse(stored);
        }
        
        // Return sample data if nothing is stored
        return [
            {
                id: 'test-daily-1',
                title: 'Daily French Practice - Greetings',
                description: 'Test your knowledge of basic French greetings and introductions',
                type: 'Daily',
                timeLimit: 15, // minutes
                questions: [
                    {
                        id: 'q1',
                        text: 'How do you say "Hello" in French?',
                        type: 'mcq-single',
                        options: [
                            { id: 'a', text: 'Bonjour' },
                            { id: 'b', text: 'Au revoir' },
                            { id: 'c', text: 'Merci' },
                            { id: 'd', text: 'S\'il vous plaît' }
                        ],
                        correctAnswer: 'a',
                        points: 1
                    },
                    {
                        id: 'q2',
                        text: 'Which of the following are ways to say "goodbye" in French?',
                        type: 'mcq-multiple',
                        options: [
                            { id: 'a', text: 'Au revoir' },
                            { id: 'b', text: 'À bientôt' },
                            { id: 'c', text: 'Bonjour' },
                            { id: 'd', text: 'À demain' }
                        ],
                        correctAnswers: ['a', 'b', 'd'],
                        points: 2
                    },
                    {
                        id: 'q3',
                        text: 'Translate the following sentence to English: "Comment vous appelez-vous?"',
                        type: 'subjective',
                        points: 3
                    }
                ]
            },
            {
                id: 'test-weekly-1',
                title: 'Weekly Assessment - Basic Vocabulary',
                description: 'Test your knowledge of essential French vocabulary from this week\'s lessons',
                type: 'Weekly',
                timeLimit: 30, // minutes
                questions: [
                    {
                        id: 'q1',
                        text: 'What is the French word for "book"?',
                        type: 'mcq-single',
                        options: [
                            { id: 'a', text: 'Livre' },
                            { id: 'b', text: 'Cahier' },
                            { id: 'c', text: 'Stylo' },
                            { id: 'd', text: 'Crayon' }
                        ],
                        correctAnswer: 'a',
                        points: 1
                    },
                    {
                        id: 'q2',
                        text: 'Select all the days of the week in French:',
                        type: 'mcq-multiple',
                        options: [
                            { id: 'a', text: 'Lundi' },
                            { id: 'b', text: 'Mardi' },
                            { id: 'c', text: 'Janvier' },
                            { id: 'd', text: 'Mercredi' },
                            { id: 'e', text: 'Avril' },
                            { id: 'f', text: 'Jeudi' }
                        ],
                        correctAnswers: ['a', 'b', 'd', 'f'],
                        points: 2
                    },
                    {
                        id: 'q3',
                        text: 'Write a short paragraph introducing yourself in French (name, age, where you live, what you do).',
                        type: 'subjective',
                        points: 5
                    }
                ]
            },
            {
                id: 'test-monthly-1',
                title: 'Monthly Evaluation - Beginner French',
                description: 'Comprehensive assessment of your first month learning French',
                type: 'Monthly',
                timeLimit: 60, // minutes
                questions: [
                    {
                        id: 'q1',
                        text: 'Which of these is the correct conjugation of the verb "être" (to be) for "nous"?',
                        type: 'mcq-single',
                        options: [
                            { id: 'a', text: 'sommes' },
                            { id: 'b', text: 'sont' },
                            { id: 'c', text: 'est' },
                            { id: 'd', text: 'suis' }
                        ],
                        correctAnswer: 'a',
                        points: 1
                    },
                    {
                        id: 'q2',
                        text: 'Select all correct statements about French articles:',
                        type: 'mcq-multiple',
                        options: [
                            { id: 'a', text: '"Le" is a masculine definite article' },
                            { id: 'b', text: '"La" is a feminine definite article' },
                            { id: 'c', text: '"Un" is a feminine indefinite article' },
                            { id: 'd', text: '"Des" is a plural indefinite article' }
                        ],
                        correctAnswers: ['a', 'b', 'd'],
                        points: 2
                    },
                    {
                        id: 'q3',
                        text: 'Write a dialogue between two people meeting for the first time in French.',
                        type: 'subjective',
                        points: 5
                    }
                ]
            }
        ];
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

// Initialize testing system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const testingSystem = new TestingSystem();
    
    // Expose to global scope for use in other scripts
    window.testingSystem = testingSystem;
});