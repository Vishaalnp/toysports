/**
 * Production-Grade API Utility
 * 
 * Features:
 * - Automatic health checks before API calls
 * - Retry logic with exponential backoff
 * - Centralized error handling
 * - Request/response logging
 * - Automatic token attachment
 * - Network error recovery
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const HEALTH_CHECK_INTERVAL = 30000; // 30 seconds
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second base delay

// Backend health state
let backendHealth = {
    isHealthy: false,
    lastCheck: null,
    consecutiveFailures: 0
};

/**
 * Check if backend is healthy
 */
export const checkBackendHealth = async () => {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const response = await fetch(`${API_BASE_URL}/health`, {
            method: 'GET',
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
            const data = await response.json();
            const isHealthy = data.status === 'healthy' && data.database?.isConnected;
            
            backendHealth = {
                isHealthy,
                lastCheck: new Date(),
                consecutiveFailures: isHealthy ? 0 : backendHealth.consecutiveFailures + 1,
                data
            };
            
            return isHealthy;
        } else {
            backendHealth.isHealthy = false;
            backendHealth.consecutiveFailures++;
            return false;
        }
    } catch (error) {
        backendHealth.isHealthy = false;
        backendHealth.consecutiveFailures++;
        console.warn('Backend health check failed:', error.message);
        return false;
    }
};

/**
 * Quick ping check (lighter than full health check)
 */
export const pingBackend = async () => {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        
        const response = await fetch(`${API_BASE_URL}/api/ping`, {
            method: 'GET',
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        return response.ok;
    } catch (error) {
        return false;
    }
};

/**
 * Get current backend health status
 */
export const getBackendHealth = () => backendHealth;

/**
 * Sleep utility for retry delays
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Main API client with retry logic
 */
class APIClient {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.defaultHeaders = {
            'Content-Type': 'application/json'
        };
    }

    /**
     * Get auth token from localStorage
     */
    getAuthToken() {
        return localStorage.getItem('token');
    }

    /**
     * Build headers with auth token if available
     */
    buildHeaders(customHeaders = {}) {
        const headers = { ...this.defaultHeaders, ...customHeaders };
        const token = this.getAuthToken();
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        return headers;
    }

    /**
     * Make API request with retry logic
     */
    async request(endpoint, options = {}, retryCount = 0) {
        const url = `${this.baseURL}${endpoint}`;
        const headers = this.buildHeaders(options.headers);
        
        try {
            // Check backend health before making request
            if (retryCount === 0) {
                const isHealthy = await this.ensureBackendHealthy();
                if (!isHealthy) {
                    throw new Error('Backend is not available. Please try again shortly.');
                }
            }

            const config = {
                ...options,
                headers,
                credentials: 'include'
            };

            console.log(`🌐 API Request: ${options.method || 'GET'} ${endpoint}`);
            
            const response = await fetch(url, config);
            
            // Handle different status codes
            if (response.ok) {
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    const data = await response.json();
                    console.log(`✅ API Success: ${endpoint}`, data);
                    return { success: true, data };
                } else {
                    return { success: true, data: null };
                }
            }

            // Handle 401 Unauthorized
            if (response.status === 401) {
                console.warn('⚠️  Unauthorized - clearing auth state');
                localStorage.removeItem('token');
                localStorage.removeItem('currentUser');
                throw new Error('Session expired. Please login again.');
            }

            // Handle 503 Service Unavailable (DB down)
            if (response.status === 503) {
                throw new Error('Server is temporarily unavailable. Database may be disconnected.');
            }

            // Handle other errors
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.message || `Request failed with status ${response.status}`;
            
            throw new Error(errorMessage);
            
        } catch (error) {
            console.error(`❌ API Error: ${endpoint}`, error.message);

            // Retry logic for network errors
            if (this.shouldRetry(error, retryCount)) {
                const delay = this.calculateRetryDelay(retryCount);
                console.log(`⏳ Retrying in ${delay}ms... (attempt ${retryCount + 1}/${MAX_RETRIES})`);
                await sleep(delay);
                return this.request(endpoint, options, retryCount + 1);
            }

            // Return error response
            return {
                success: false,
                error: error.message,
                isNetworkError: error.name === 'TypeError' || error.message.includes('fetch')
            };
        }
    }

    /**
     * Determine if request should be retried
     */
    shouldRetry(error, retryCount) {
        if (retryCount >= MAX_RETRIES) return false;
        
        // Retry on network errors
        if (error.name === 'TypeError' || error.message.includes('fetch')) {
            return true;
        }
        
        // Retry on 503 errors
        if (error.message.includes('503') || error.message.includes('unavailable')) {
            return true;
        }
        
        return false;
    }

    /**
     * Calculate retry delay with exponential backoff
     */
    calculateRetryDelay(retryCount) {
        return RETRY_DELAY * Math.pow(2, retryCount);
    }

    /**
     * Ensure backend is healthy before proceeding
     */
    async ensureBackendHealthy() {
        // Check if we recently verified health
        if (backendHealth.lastCheck) {
            const timeSinceLastCheck = Date.now() - backendHealth.lastCheck.getTime();
            if (timeSinceLastCheck < HEALTH_CHECK_INTERVAL && backendHealth.isHealthy) {
                return true;
            }
        }

        // Perform health check
        return await checkBackendHealth();
    }

    /**
     * GET request
     */
    async get(endpoint, customHeaders = {}) {
        return this.request(endpoint, {
            method: 'GET',
            headers: customHeaders
        });
    }

    /**
     * POST request
     */
    async post(endpoint, body, customHeaders = {}) {
        return this.request(endpoint, {
            method: 'POST',
            headers: customHeaders,
            body: JSON.stringify(body)
        });
    }

    /**
     * PUT request
     */
    async put(endpoint, body, customHeaders = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            headers: customHeaders,
            body: JSON.stringify(body)
        });
    }

    /**
     * DELETE request
     */
    async delete(endpoint, customHeaders = {}) {
        return this.request(endpoint, {
            method: 'DELETE',
            headers: customHeaders
        });
    }

    /**
     * PATCH request
     */
    async patch(endpoint, body, customHeaders = {}) {
        return this.request(endpoint, {
            method: 'PATCH',
            headers: customHeaders,
            body: JSON.stringify(body)
        });
    }
}

// Export singleton instance
export const api = new APIClient();

// Auto health check interval
let healthCheckIntervalId = null;

export const startHealthMonitoring = () => {
    if (healthCheckIntervalId) return;
    
    // Initial check
    checkBackendHealth();
    
    // Periodic checks
    healthCheckIntervalId = setInterval(() => {
        checkBackendHealth();
    }, HEALTH_CHECK_INTERVAL);
    
    console.log('🔍 Backend health monitoring started');
};

export const stopHealthMonitoring = () => {
    if (healthCheckIntervalId) {
        clearInterval(healthCheckIntervalId);
        healthCheckIntervalId = null;
        console.log('🔍 Backend health monitoring stopped');
    }
};

// Export API base URL for backward compatibility
export const API_URL = API_BASE_URL;

export default api;
