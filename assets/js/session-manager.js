/**
 * Session Management Utility
 * Handles authentication state, token management, and secure session operations
 */

class SessionManager {
    constructor() {
        this.sessionKey = 'frenchpro_session';
        this.tokenKey = 'frenchpro_token';
        this.userKey = 'frenchpro_user';
        this.rememberMeKey = 'frenchpro_remember_me';
        this.sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours
        this.init();
    }

    init() {
        this.checkSessionValidity();
        this.setupAutoLogout();
    }

    /**
     * Create a new session for authenticated user
     */
    createSession(userData, rememberMe = false) {
        try {
            // Generate secure session token
            const token = this.generateSecureToken();
            const sessionData = {
                userId: userData.id || userData.email,
                email: userData.email,
                role: userData.role,
                fullName: userData.fullName || `${userData.firstName} ${userData.lastName}`,
                token: token,
                createdAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + this.sessionTimeout).toISOString(),
                isActive: true,
                lastActivity: new Date().toISOString()
            };

            // Store session data
            sessionStorage.setItem(this.sessionKey, JSON.stringify(sessionData));
            
            // Store token separately for API calls
            sessionStorage.setItem(this.tokenKey, token);
            
            // Store user data
            sessionStorage.setItem(this.userKey, JSON.stringify(userData));

            // Handle remember me
            if (rememberMe) {
                this.setRememberMe(userData.email);
            }

            // Update activity tracker
            this.updateLastActivity();

            console.log('Session created successfully for:', userData.email);
            return true;
        } catch (error) {
            console.error('Error creating session:', error);
            return false;
        }
    }

    /**
     * Validate current session
     */
    validateSession() {
        try {
            const sessionData = this.getSessionData();
            
            if (!sessionData) {
                return false;
            }

            // Check if session has expired
            const now = new Date();
            const expiresAt = new Date(sessionData.expiresAt);
            
            if (now > expiresAt) {
                this.destroySession();
                return false;
            }

            // Check if session is still active
            if (!sessionData.isActive) {
                return false;
            }

            // Update last activity
            this.updateLastActivity();

            return true;
        } catch (error) {
            console.error('Error validating session:', error);
            return false;
        }
    }

    /**
     * Get current session data
     */
    getSessionData() {
        try {
            const sessionData = sessionStorage.getItem(this.sessionKey);
            return sessionData ? JSON.parse(sessionData) : null;
        } catch (error) {
            console.error('Error getting session data:', error);
            return null;
        }
    }

    /**
     * Get current user data
     */
    getCurrentUser() {
        try {
            const userData = sessionStorage.getItem(this.userKey);
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
    }

    /**
     * Get authentication token
     */
    getAuthToken() {
        return sessionStorage.getItem(this.tokenKey);
    }

    /**
     * Update last activity timestamp
     */
    updateLastActivity() {
        const sessionData = this.getSessionData();
        if (sessionData) {
            sessionData.lastActivity = new Date().toISOString();
            sessionStorage.setItem(this.sessionKey, JSON.stringify(sessionData));
        }
    }

    /**
     * Check session validity and redirect if needed
     */
    checkSessionValidity() {
        const isValid = this.validateSession();
        
        if (!isValid && this.isProtectedPage()) {
            this.redirectToLogin();
        }
    }

    /**
     * Determine if current page requires authentication
     */
    isProtectedPage() {
        const protectedPages = [
            'dashboard',
            'admin',
            'trainer',
            'student',
            'profile',
            'settings'
        ];

        const currentPath = window.location.pathname.toLowerCase();
        return protectedPages.some(page => currentPath.includes(page));
    }

    /**
     * Destroy current session
     */
    destroySession() {
        try {
            sessionStorage.removeItem(this.sessionKey);
            sessionStorage.removeItem(this.tokenKey);
            sessionStorage.removeItem(this.userKey);
            
            console.log('Session destroyed successfully');
            return true;
        } catch (error) {
            console.error('Error destroying session:', error);
            return false;
        }
    }

    /**
     * Logout user and cleanup
     */
    logout() {
        this.destroySession();
        this.clearRememberMe();
        this.redirectToLogin();
    }

    /**
     * Handle remember me functionality
     */
    setRememberMe(email) {
        try {
            const rememberData = {
                email: email,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem(this.rememberMeKey, JSON.stringify(rememberData));
            return true;
        } catch (error) {
            console.error('Error setting remember me:', error);
            return false;
        }
    }

    /**
     * Get remember me data
     */
    getRememberMe() {
        try {
            const rememberData = localStorage.getItem(this.rememberMeKey);
            return rememberData ? JSON.parse(rememberData) : null;
        } catch (error) {
            console.error('Error getting remember me data:', error);
            return null;
        }
    }

    /**
     * Clear remember me data
     */
    clearRememberMe() {
        try {
            localStorage.removeItem(this.rememberMeKey);
            return true;
        } catch (error) {
            console.error('Error clearing remember me:', error);
            return false;
        }
    }

    /**
     * Generate secure random token
     */
    generateSecureToken() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    /**
     * Setup automatic logout on inactivity
     */
    setupAutoLogout() {
        const inactivityTimeout = 30 * 60 * 1000; // 30 minutes
        let inactivityTimer;

        const resetTimer = () => {
            clearTimeout(inactivityTimer);
            inactivityTimer = setTimeout(() => {
                if (this.validateSession()) {
                    alert('You have been logged out due to inactivity.');
                    this.logout();
                }
            }, inactivityTimeout);
        };

        // Reset timer on user activity
        ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, resetTimer, true);
        });

        resetTimer();
    }

    /**
     * Redirect to login page
     */
    redirectToLogin() {
        const currentPage = window.location.pathname;
        const loginUrl = `/enroll.html?redirect=${encodeURIComponent(currentPage)}`;
        window.location.href = loginUrl;
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return this.validateSession();
    }

    /**
     * Get user role
     */
    getUserRole() {
        const user = this.getCurrentUser();
        return user ? user.role : null;
    }

    /**
     * Check if user has specific role
     */
    hasRole(role) {
        const userRole = this.getUserRole();
        return userRole === role;
    }

    /**
     * Check if user has any of the specified roles
     */
    hasAnyRole(roles) {
        const userRole = this.getUserRole();
        return roles.includes(userRole);
    }

    /**
     * Refresh session token
     */
    refreshSession() {
        const sessionData = this.getSessionData();
        if (sessionData) {
            sessionData.token = this.generateSecureToken();
            sessionData.expiresAt = new Date(Date.now() + this.sessionTimeout).toISOString();
            sessionStorage.setItem(this.sessionKey, JSON.stringify(sessionData));
            sessionStorage.setItem(this.tokenKey, sessionData.token);
            return true;
        }
        return false;
    }

    /**
     * Get session info for debugging
     */
    getSessionInfo() {
        const sessionData = this.getSessionData();
        const userData = this.getCurrentUser();
        
        return {
            isValid: this.validateSession(),
            user: userData,
            session: sessionData,
            token: this.getAuthToken(),
            rememberMe: this.getRememberMe()
        };
    }
}

// Create global session manager instance
const sessionManager = new SessionManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SessionManager;
}