// Background script for API Vault Extension
class APIVaultBackground {
    constructor() {
        this.init();
    }

    init() {
        // Listen for extension installation
        chrome.runtime.onInstalled.addListener((details) => {
            if (details.reason === 'install') {
                this.onInstall();
            }
        });

        // Listen for messages from content scripts or popup
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            this.handleMessage(message, sender, sendResponse);
            return true; // Keep the message channel open for async responses
        });

        // Set up periodic usage tracking cleanup
        this.setupPeriodicCleanup();
    }

    async onInstall() {
        // Initialize default data structure
        const defaultData = {
            apis: [],
            webhooks: [],
            usage: {},
            settings: {
                autoTrackUsage: true,
                notifyOnHighUsage: true,
                monthlyBudget: 100,
                theme: 'light'
            }
        };

        await chrome.storage.local.set(defaultData);
        
        // Show welcome notification
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: 'API Vault Installed!',
            message: 'Your secure API and webhook vault is ready to use.'
        });
    }

    async handleMessage(message, sender, sendResponse) {
        switch (message.action) {
            case 'recordAPICall':
                await this.recordAPICall(message.data);
                sendResponse({ success: true });
                break;
                
            case 'getUsageStats':
                const stats = await this.getUsageStats();
                sendResponse(stats);
                break;
                
            case 'exportData':
                const exportData = await this.exportData();
                sendResponse(exportData);
                break;
                
            case 'importData':
                const importResult = await this.importData(message.data);
                sendResponse(importResult);
                break;
                
            default:
                sendResponse({ error: 'Unknown action' });
        }
    }

    async recordAPICall(data) {
        const { apiId, endpoint, responseTime, statusCode, cost } = data;
        
        try {
            const result = await chrome.storage.local.get(['usage']);
            const usage = result.usage || {};
            
            const today = new Date().toDateString();
            const hour = new Date().getHours();
            
            if (!usage[apiId]) {
                usage[apiId] = {
                    calls: 0,
                    totalCost: 0,
                    dailyUsage: {},
                    hourlyUsage: {},
                    endpoints: {},
                    responseTimeStats: {
                        total: 0,
                        count: 0,
                        average: 0
                    },
                    statusCodes: {}
                };
            }
            
            const apiUsage = usage[apiId];
            
            // Update basic stats
            apiUsage.calls++;
            apiUsage.totalCost += cost || 0;
            
            // Update daily usage
            if (!apiUsage.dailyUsage[today]) {
                apiUsage.dailyUsage[today] = 0;
            }
            apiUsage.dailyUsage[today]++;
            
            // Update hourly usage
            const hourKey = `${today}-${hour}`;
            if (!apiUsage.hourlyUsage[hourKey]) {
                apiUsage.hourlyUsage[hourKey] = 0;
            }
            apiUsage.hourlyUsage[hourKey]++;
            
            // Update endpoint stats
            if (endpoint) {
                if (!apiUsage.endpoints[endpoint]) {
                    apiUsage.endpoints[endpoint] = 0;
                }
                apiUsage.endpoints[endpoint]++;
            }
            
            // Update response time stats
            if (responseTime) {
                apiUsage.responseTimeStats.total += responseTime;
                apiUsage.responseTimeStats.count++;
                apiUsage.responseTimeStats.average = 
                    apiUsage.responseTimeStats.total / apiUsage.responseTimeStats.count;
            }
            
            // Update status code stats
            if (statusCode) {
                if (!apiUsage.statusCodes[statusCode]) {
                    apiUsage.statusCodes[statusCode] = 0;
                }
                apiUsage.statusCodes[statusCode]++;
            }
            
            await chrome.storage.local.set({ usage });
            
            // Check for budget alerts
            await this.checkBudgetAlerts(apiUsage);
            
        } catch (error) {
            console.error('Error recording API call:', error);
        }
    }

    async checkBudgetAlerts(apiUsage) {
        const result = await chrome.storage.local.get(['settings']);
        const settings = result.settings || {};
        
        if (!settings.notifyOnHighUsage || !settings.monthlyBudget) {
            return;
        }
        
        const monthlySpend = this.calculateMonthlySpend(apiUsage);
        const budgetPercentage = (monthlySpend / settings.monthlyBudget) * 100;
        
        if (budgetPercentage >= 90) {
            chrome.notifications.create({
                type: 'basic',
                iconUrl: 'icons/icon48.png',
                title: 'Budget Alert!',
                message: `You've used ${budgetPercentage.toFixed(1)}% of your monthly API budget.`
            });
        }
    }

    calculateMonthlySpend(apiUsage) {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        let monthlySpend = 0;
        
        Object.entries(apiUsage.dailyUsage || {}).forEach(([dateStr, calls]) => {
            const date = new Date(dateStr);
            if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
                // This is a simplified calculation - in reality, you'd need to track cost per call
                monthlySpend += calls * 0.001; // Assuming $0.001 per call as default
            }
        });
        
        return monthlySpend;
    }

    async getUsageStats() {
        try {
            const result = await chrome.storage.local.get(['usage', 'apis']);
            const usage = result.usage || {};
            const apis = result.apis || [];
            
            const stats = {
                totalCalls: 0,
                totalCost: 0,
                apiCount: apis.length,
                topAPIs: [],
                recentActivity: []
            };
            
            // Calculate totals and find top APIs
            const apiStats = [];
            Object.entries(usage).forEach(([apiId, apiUsage]) => {
                stats.totalCalls += apiUsage.calls || 0;
                stats.totalCost += apiUsage.totalCost || 0;
                
                const api = apis.find(a => a.id === apiId);
                if (api) {
                    apiStats.push({
                        name: api.name,
                        calls: apiUsage.calls || 0,
                        cost: apiUsage.totalCost || 0
                    });
                }
            });
            
            // Sort and get top 5 APIs
            stats.topAPIs = apiStats
                .sort((a, b) => b.calls - a.calls)
                .slice(0, 5);
            
            return stats;
        } catch (error) {
            console.error('Error getting usage stats:', error);
            return null;
        }
    }

    async exportData() {
        try {
            const result = await chrome.storage.local.get(['apis', 'webhooks', 'usage', 'settings']);
            
            const exportData = {
                version: '1.0',
                exportDate: new Date().toISOString(),
                data: result
            };
            
            return {
                success: true,
                data: JSON.stringify(exportData, null, 2)
            };
        } catch (error) {
            console.error('Error exporting data:', error);
            return { success: false, error: error.message };
        }
    }

    async importData(importDataString) {
        try {
            const importData = JSON.parse(importDataString);
            
            if (!importData.data) {
                throw new Error('Invalid import data format');
            }
            
            // Validate data structure
            const { apis, webhooks, usage, settings } = importData.data;
            
            if (apis && Array.isArray(apis)) {
                await chrome.storage.local.set({ apis });
            }
            
            if (webhooks && Array.isArray(webhooks)) {
                await chrome.storage.local.set({ webhooks });
            }
            
            if (usage && typeof usage === 'object') {
                await chrome.storage.local.set({ usage });
            }
            
            if (settings && typeof settings === 'object') {
                await chrome.storage.local.set({ settings });
            }
            
            return { success: true, message: 'Data imported successfully' };
        } catch (error) {
            console.error('Error importing data:', error);
            return { success: false, error: error.message };
        }
    }

    setupPeriodicCleanup() {
        // Clean up old usage data every day
        chrome.alarms.create('cleanupUsageData', { 
            delayInMinutes: 1440, // 24 hours
            periodInMinutes: 1440 
        });
        
        chrome.alarms.onAlarm.addListener((alarm) => {
            if (alarm.name === 'cleanupUsageData') {
                this.cleanupOldUsageData();
            }
        });
    }

    async cleanupOldUsageData() {
        try {
            const result = await chrome.storage.local.get(['usage']);
            const usage = result.usage || {};
            
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            
            Object.keys(usage).forEach(apiId => {
                const apiUsage = usage[apiId];
                
                // Clean up old daily usage data
                if (apiUsage.dailyUsage) {
                    Object.keys(apiUsage.dailyUsage).forEach(dateStr => {
                        const date = new Date(dateStr);
                        if (date < thirtyDaysAgo) {
                            delete apiUsage.dailyUsage[dateStr];
                        }
                    });
                }
                
                // Clean up old hourly usage data
                if (apiUsage.hourlyUsage) {
                    Object.keys(apiUsage.hourlyUsage).forEach(hourKey => {
                        const [dateStr] = hourKey.split('-');
                        const date = new Date(dateStr);
                        if (date < thirtyDaysAgo) {
                            delete apiUsage.hourlyUsage[hourKey];
                        }
                    });
                }
            });
            
            await chrome.storage.local.set({ usage });
        } catch (error) {
            console.error('Error cleaning up usage data:', error);
        }
    }
}

// Initialize background script
new APIVaultBackground();
