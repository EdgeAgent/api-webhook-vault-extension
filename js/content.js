// Content script for API call interception and tracking
class APICallTracker {
    constructor() {
        this.originalFetch = window.fetch;
        this.originalXHROpen = XMLHttpRequest.prototype.open;
        this.originalXHRSend = XMLHttpRequest.prototype.send;
        this.trackedAPIs = new Map();
        
        this.init();
    }

    async init() {
        await this.loadTrackedAPIs();
        this.interceptFetch();
        this.interceptXHR();
        
        // Listen for storage changes to update tracked APIs
        chrome.storage.onChanged.addListener((changes) => {
            if (changes.apis) {
                this.loadTrackedAPIs();
            }
        });
    }

    async loadTrackedAPIs() {
        try {
            const result = await chrome.storage.local.get(['apis']);
            const apis = result.apis || [];
            
            this.trackedAPIs.clear();
            apis.forEach(api => {
                if (api.url) {
                    // Create a URL pattern matcher
                    const urlPattern = this.createURLPattern(api.url);
                    this.trackedAPIs.set(urlPattern, {
                        id: api.id,
                        name: api.name,
                        costPer1K: api.costPer1K || 0,
                        baseUrl: api.url
                    });
                }
            });
        } catch (error) {
            console.error('Error loading tracked APIs:', error);
        }
    }

    createURLPattern(baseUrl) {
        try {
            const url = new URL(baseUrl);
            return url.hostname;
        } catch {
            return baseUrl;
        }
    }

    interceptFetch() {
        const self = this;
        
        window.fetch = async function(...args) {
            const startTime = Date.now();
            let url, options;
            
            if (typeof args[0] === 'string') {
                url = args[0];
                options = args[1] || {};
            } else if (args[0] instanceof Request) {
                url = args[0].url;
                options = {
                    method: args[0].method,
                    headers: args[0].headers
                };
            }
            
            try {
                const response = await self.originalFetch.apply(this, args);
                const endTime = Date.now();
                const responseTime = endTime - startTime;
                
                // Track the API call
                await self.trackAPICall(url, {
                    method: options.method || 'GET',
                    responseTime,
                    statusCode: response.status,
                    success: response.ok
                });
                
                return response;
            } catch (error) {
                const endTime = Date.now();
                const responseTime = endTime - startTime;
                
                // Track failed API call
                await self.trackAPICall(url, {
                    method: options.method || 'GET',
                    responseTime,
                    statusCode: 0,
                    success: false,
                    error: error.message
                });
                
                throw error;
            }
        };
    }

    interceptXHR() {
        const self = this;
        
        XMLHttpRequest.prototype.open = function(method, url, ...args) {
            this._apiTracker = {
                method,
                url,
                startTime: null
            };
            
            return self.originalXHROpen.apply(this, [method, url, ...args]);
        };
        
        XMLHttpRequest.prototype.send = function(...args) {
            if (this._apiTracker) {
                this._apiTracker.startTime = Date.now();
                
                const originalOnReadyStateChange = this.onreadystatechange;
                this.onreadystatechange = function() {
                    if (this.readyState === 4 && this._apiTracker) {
                        const endTime = Date.now();
                        const responseTime = endTime - this._apiTracker.startTime;
                        
                        // Track the API call
                        self.trackAPICall(this._apiTracker.url, {
                            method: this._apiTracker.method,
                            responseTime,
                            statusCode: this.status,
                            success: this.status >= 200 && this.status < 300
                        });
                    }
                    
                    if (originalOnReadyStateChange) {
                        originalOnReadyStateChange.apply(this, arguments);
                    }
                };
            }
            
            return self.originalXHRSend.apply(this, args);
        };
    }

    async trackAPICall(url, callData) {
        try {
            const matchedAPI = this.findMatchingAPI(url);
            if (!matchedAPI) {
                return; // Not a tracked API
            }
            
            const endpoint = this.extractEndpoint(url, matchedAPI.baseUrl);
            const cost = this.calculateCost(matchedAPI.costPer1K);
            
            // Send tracking data to background script
            chrome.runtime.sendMessage({
                action: 'recordAPICall',
                data: {
                    apiId: matchedAPI.id,
                    endpoint,
                    responseTime: callData.responseTime,
                    statusCode: callData.statusCode,
                    cost,
                    method: callData.method,
                    success: callData.success,
                    timestamp: new Date().toISOString(),
                    url: url
                }
            });
            
            // Show visual indicator for tracked calls (optional)
            if (this.shouldShowIndicator()) {
                this.showAPICallIndicator(matchedAPI.name, callData.success);
            }
            
        } catch (error) {
            console.error('Error tracking API call:', error);
        }
    }

    findMatchingAPI(url) {
        try {
            const urlObj = new URL(url);
            const hostname = urlObj.hostname;
            
            for (const [pattern, apiData] of this.trackedAPIs) {
                if (hostname.includes(pattern) || pattern.includes(hostname)) {
                    return apiData;
                }
            }
            
            return null;
        } catch {
            // If URL parsing fails, try simple string matching
            for (const [pattern, apiData] of this.trackedAPIs) {
                if (url.includes(pattern)) {
                    return apiData;
                }
            }
            return null;
        }
    }

    extractEndpoint(url, baseUrl) {
        try {
            const urlObj = new URL(url);
            const baseUrlObj = new URL(baseUrl);
            
            // Remove base URL to get the endpoint
            let endpoint = urlObj.pathname;
            if (urlObj.search) {
                endpoint += urlObj.search;
            }
            
            return endpoint || '/';
        } catch {
            return url;
        }
    }

    calculateCost(costPer1K) {
        return costPer1K / 1000; // Cost per single call
    }

    shouldShowIndicator() {
        // Only show indicator if user has enabled it in settings
        // For now, return false to avoid cluttering the page
        return false;
    }

    showAPICallIndicator(apiName, success) {
        // Create a small, non-intrusive indicator
        const indicator = document.createElement('div');
        indicator.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${success ? '#2ecc71' : '#e74c3c'};
            color: white;
            padding: 8px 12px;
            border-radius: 4px;
            font-size: 12px;
            z-index: 10000;
            opacity: 0.9;
            transition: opacity 0.3s ease;
            pointer-events: none;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        `;
        indicator.textContent = `${apiName} API ${success ? '✓' : '✗'}`;
        
        document.body.appendChild(indicator);
        
        // Remove after 2 seconds
        setTimeout(() => {
            indicator.style.opacity = '0';
            setTimeout(() => {
                if (indicator.parentNode) {
                    indicator.parentNode.removeChild(indicator);
                }
            }, 300);
        }, 2000);
    }

    // Method to manually track API calls (for developers)
    static trackCall(apiName, endpoint, options = {}) {
        const tracker = window.apiVaultTracker;
        if (tracker) {
            const matchedAPI = Array.from(tracker.trackedAPIs.values())
                .find(api => api.name === apiName);
            
            if (matchedAPI) {
                tracker.trackAPICall(endpoint, {
                    method: options.method || 'GET',
                    responseTime: options.responseTime || 0,
                    statusCode: options.statusCode || 200,
                    success: options.success !== false
                });
            }
        }
    }
}

// Initialize the tracker
const apiVaultTracker = new APICallTracker();
window.apiVaultTracker = apiVaultTracker;

// Expose tracking method globally for manual tracking
window.APIVault = {
    trackCall: APICallTracker.trackCall
};
