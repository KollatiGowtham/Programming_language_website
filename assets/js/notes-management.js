/**
 * French Crash Course Platform - Notes Management System
 * Handles uploading, downloading and managing course materials
 */

class NotesManagementSystem {
    constructor() {
        this.notes = this.loadNotes();
        this.initEventListeners();
    }

    /**
     * Initialize event listeners
     */
    initEventListeners() {
        // Handle note download buttons
        document.querySelectorAll('.note-action .btn-outline-primary').forEach(button => {
            button.addEventListener('click', (e) => {
                const noteItem = e.target.closest('.note-item');
                if (noteItem) {
                    const noteTitle = noteItem.querySelector('.note-info h6').textContent;
                    const noteId = noteItem.dataset.noteId || 'unknown';
                    this.downloadNote(noteId, noteTitle);
                }
            });
        });

        // Handle note upload form (for trainers)
        const uploadForm = document.getElementById('note-upload-form');
        if (uploadForm) {
            uploadForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.uploadNote();
            });
        }

        // Handle note delete buttons (for trainers and admins)
        document.querySelectorAll('.note-delete-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const noteId = e.target.dataset.noteId;
                if (noteId) {
                    this.deleteNote(noteId);
                }
            });
        });
    }

    /**
     * Download a note
     */
    downloadNote(noteId, noteTitle) {
        // In a real application, this would make an API call to download the file
        this.showNotification(`Downloading: ${noteTitle}`, 'info');
        
        // Find note in the collection
        const note = this.notes.find(n => n.id === noteId);
        
        // Simulate download delay
        setTimeout(() => {
            if (note) {
                // In a real app, this would trigger the actual file download
                this.showNotification(`Download complete: ${noteTitle}`, 'success');
                
                // Track download in user history
                this.trackNoteActivity(noteId, 'download');
            } else {
                this.showNotification(`Error: Could not find ${noteTitle}`, 'danger');
            }
        }, 1500);
    }

    /**
     * Upload a new note (for trainers)
     */
    uploadNote() {
        const titleInput = document.getElementById('note-title');
        const descriptionInput = document.getElementById('note-description');
        const courseSelect = document.getElementById('note-course');
        const fileInput = document.getElementById('note-file');
        
        if (!titleInput || !fileInput) return;
        
        const title = titleInput.value.trim();
        const description = descriptionInput ? descriptionInput.value.trim() : '';
        const courseId = courseSelect ? courseSelect.value : 'general';
        const file = fileInput.files[0];
        
        if (!title || !file) {
            this.showNotification('Please provide a title and select a file', 'warning');
            return;
        }
        
        // Get file extension
        const fileExtension = file.name.split('.').pop().toLowerCase();
        let fileType;
        
        // Determine file type icon
        switch (fileExtension) {
            case 'pdf':
                fileType = 'pdf';
                break;
            case 'doc':
            case 'docx':
                fileType = 'word';
                break;
            case 'ppt':
            case 'pptx':
                fileType = 'ppt';
                break;
            default:
                fileType = 'text';
        }
        
        // In a real application, this would upload the file to a server
        this.showNotification('Uploading note...', 'info');
        
        // Simulate upload delay
        setTimeout(() => {
            // Create new note object
            const newNote = {
                id: 'note-' + Math.random().toString(36).substring(2, 10),
                title: title,
                description: description,
                courseId: courseId,
                fileType: fileType,
                fileSize: this.formatFileSize(file.size),
                uploadDate: new Date().toISOString(),
                uploadedBy: this.getCurrentUser().id
            };
            
            // Add to notes collection
            this.notes.push(newNote);
            this.saveNotes();
            
            // Show success message
            this.showNotification('Note uploaded successfully!', 'success');
            
            // Reset form
            if (titleInput) titleInput.value = '';
            if (descriptionInput) descriptionInput.value = '';
            if (fileInput) fileInput.value = '';
            
            // In a real app, we would refresh the notes list
            // this.refreshNotesList();
        }, 2000);
    }

    /**
     * Delete a note (for trainers and admins)
     */
    deleteNote(noteId) {
        // Confirm deletion
        if (!confirm('Are you sure you want to delete this note?')) {
            return;
        }
        
        // In a real application, this would make an API call to delete the file
        this.showNotification('Deleting note...', 'info');
        
        // Simulate deletion delay
        setTimeout(() => {
            // Find note index
            const noteIndex = this.notes.findIndex(n => n.id === noteId);
            
            if (noteIndex !== -1) {
                // Remove from array
                this.notes.splice(noteIndex, 1);
                this.saveNotes();
                
                // Show success message
                this.showNotification('Note deleted successfully!', 'success');
                
                // In a real app, we would refresh the notes list
                // this.refreshNotesList();
            } else {
                this.showNotification('Error: Note not found', 'danger');
            }
        }, 1000);
    }

    /**
     * Track note activity (download, view)
     */
    trackNoteActivity(noteId, activity) {
        const user = this.getCurrentUser();
        
        // In a real application, this would be sent to the server
        const activityData = {
            userId: user.id,
            noteId: noteId,
            activity: activity,
            timestamp: new Date().toISOString()
        };
        
        // For demo purposes, we'll just log it
        console.log('Note activity tracked:', activityData);
    }

    /**
     * Format file size in KB, MB
     */
    formatFileSize(bytes) {
        if (bytes < 1024) {
            return bytes + ' B';
        } else if (bytes < 1048576) {
            return (bytes / 1024).toFixed(1) + ' KB';
        } else {
            return (bytes / 1048576).toFixed(1) + ' MB';
        }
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
     * Load notes from localStorage
     */
    loadNotes() {
        const stored = localStorage.getItem('courseNotes');
        if (stored) {
            return JSON.parse(stored);
        }
        
        // Return sample data if nothing is stored
        return [
            {
                id: 'note-1',
                title: 'French Basics - Lesson 1',
                description: 'Introduction to French pronunciation and basic greetings',
                courseId: 'french-basics',
                fileType: 'pdf',
                fileSize: '2.3 MB',
                uploadDate: '2023-05-15T10:30:00Z',
                uploadedBy: 'trainer-1'
            },
            {
                id: 'note-2',
                title: 'Common French Phrases',
                description: 'Essential phrases for everyday conversations',
                courseId: 'french-basics',
                fileType: 'word',
                fileSize: '1.5 MB',
                uploadDate: '2023-05-13T14:20:00Z',
                uploadedBy: 'trainer-1'
            },
            {
                id: 'note-3',
                title: 'French Grammar Rules',
                description: 'Comprehensive guide to French grammar',
                courseId: 'conversational-french',
                fileType: 'ppt',
                fileSize: '4.8 MB',
                uploadDate: '2023-05-10T09:15:00Z',
                uploadedBy: 'trainer-2'
            }
        ];
    }

    /**
     * Save notes to localStorage
     */
    saveNotes() {
        localStorage.setItem('courseNotes', JSON.stringify(this.notes));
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
            const alert = bootstrap.Alert.getOrCreateInstance(notification);
            alert.close();
        }, 5000);
    }
}

// Initialize notes management system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const notesSystem = new NotesManagementSystem();
    
    // Expose to global scope for use in other scripts
    window.notesSystem = notesSystem;
});