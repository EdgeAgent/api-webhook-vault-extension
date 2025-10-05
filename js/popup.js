// API Vault Extension - Main Popup Script
class APIVault {
    constructor() {
        this.apis = [];
        this.webhooks = [];
        this.usage = {};
        this.currentEditingId = null;
        this.currentEditingType = null;
        
        this.init();
    }

    async init() {
        await this.loadData();
        this.setupEventListeners();
        this.renderAPIs();
        this.renderWebhooks();
        this.updateAnalytics();
        this.renderUsageChart();
    }

    // Data Management
    async loadData() {
        try {
            const result = await chrome.storage.local.get(['apis', 'webhooks', 'usage']);
            this.apis = result.apis || [];
            this.webhooks = result.webhooks || [];
            this.usage = result.usage || {};
        } catch (error) {
            console.error('Error loading data:', error);
        }
    }

    async saveData() {
        try {
            await chrome.storage.local.set({
                apis: this.apis,
                webhooks: this.webhooks,
                usage: this.usage
            });
        } catch (error) {
            console.error('Error saving data:', error);
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // API Management
        document.getElementById('addApiBtn').addEventListener('click', () => this.openApiModal());
        document.getElementById('closeApiModal').addEventListener('click', () => this.closeApiModal());
        document.getElementById('cancelApiBtn').addEventListener('click', () => this.closeApiModal());
        document.getElementById('apiForm').addEventListener('submit', (e) => this.saveAPI(e));
        document.getElementById('toggleApiKey').addEventListener('click', () => this.togglePasswordVisibility('apiKey'));

        // Webhook Management
        document.getElementById('addWebhookBtn').addEventListener('click', () => this.openWebhookModal());
        document.getElementById('closeWebhookModal').addEventListener('click', () => this.closeWebhookModal());
        document.getElementById('cancelWebhookBtn').addEventListener('click', () => this.closeWebhookModal());
        document.getElementById('webhookForm').addEventListener('submit', (e) => this.saveWebhook(e));
        document.getElementById('toggleWebhookSecret').addEventListener('click', () => this.togglePasswordVisibility('webhookSecret'));

        // Search functionality
        document.getElementById('apiSearch').addEventListener('input', (e) => this.searchAPIs(e.target.value));
        document.getElementById('webhookSearch').addEventListener('input', (e) => this.searchWebhooks(e.target.value));

        // Modal close on outside click
        document.getElementById('apiModal').addEventListener('click', (e) => {
            if (e.target.id === 'apiModal') this.closeApiModal();
        });
        document.getElementById('webhookModal').addEventListener('click', (e) => {
            if (e.target.id === 'webhookModal') this.closeWebhookModal();
        });
    }

    // Tab Management
    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // Update analytics if switching to analytics tab
        if (tabName === 'analytics') {
            this.updateAnalytics();
            this.renderUsageChart();
        }
    }

    // API Management
    openApiModal(api = null) {
        this.currentEditingId = api ? api.id : null;
        this.currentEditingType = 'api';
        
        const modal = document.getElementById('apiModal');
        const title = document.getElementById('apiModalTitle');
        const form = document.getElementById('apiForm');
        
        title.textContent = api ? 'Edit API Key' : 'Add API Key';
        
        if (api) {
            document.getElementById('apiName').value = api.name;
            document.getElementById('apiKey').value = api.key;
            document.getElementById('apiUrl').value = api.url || '';
            document.getElementById('apiCost').value = api.costPer1K || '';
            document.getElementById('apiDescription').value = api.description || '';
        } else {
            form.reset();
        }
        
        modal.style.display = 'block';
    }

    closeApiModal() {
        document.getElementById('apiModal').style.display = 'none';
        document.getElementById('apiForm').reset();
        this.currentEditingId = null;
        this.currentEditingType = null;
    }

    async saveAPI(e) {
        e.preventDefault();
        
        const apiData = {
            id: this.currentEditingId || Date.now().toString(),
            name: document.getElementById('apiName').value,
            key: document.getElementById('apiKey').value,
            url: document.getElementById('apiUrl').value,
            costPer1K: parseFloat(document.getElementById('apiCost').value) || 0,
            description: document.getElementById('apiDescription').value,
            createdAt: this.currentEditingId ? 
                this.apis.find(api => api.id === this.currentEditingId)?.createdAt : 
                new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (this.currentEditingId) {
            const index = this.apis.findIndex(api => api.id === this.currentEditingId);
            this.apis[index] = apiData;
        } else {
            this.apis.push(apiData);
        }

        await this.saveData();
        this.renderAPIs();
        this.closeApiModal();
        this.updateAnalytics();
    }

    async deleteAPI(id) {
        if (confirm('Are you sure you want to delete this API key?')) {
            this.apis = this.apis.filter(api => api.id !== id);
            delete this.usage[id];
            await this.saveData();
            this.renderAPIs();
            this.updateAnalytics();
        }
    }

    copyAPIKey(key) {
        navigator.clipboard.writeText(key).then(() => {
            this.showToast('API key copied to clipboard!');
        }).catch(err => {
            console.error('Failed to copy API key:', err);
        });
    }

    // Webhook Management
    openWebhookModal(webhook = null) {
        this.currentEditingId = webhook ? webhook.id : null;
        this.currentEditingType = 'webhook';
        
        const modal = document.getElementById('webhookModal');
        const title = document.getElementById('webhookModalTitle');
        const form = document.getElementById('webhookForm');
        
        title.textContent = webhook ? 'Edit Webhook' : 'Add Webhook';
        
        if (webhook) {
            document.getElementById('webhookName').value = webhook.name;
            document.getElementById('webhookUrl').value = webhook.url;
            document.getElementById('webhookSecret').value = webhook.secret || '';
            document.getElementById('webhookMethod').value = webhook.method || 'POST';
            document.getElementById('webhookDescription').value = webhook.description || '';
        } else {
            form.reset();
            document.getElementById('webhookMethod').value = 'POST';
        }
        
        modal.style.display = 'block';
    }

    closeWebhookModal() {
        document.getElementById('webhookModal').style.display = 'none';
        document.getElementById('webhookForm').reset();
        this.currentEditingId = null;
        this.currentEditingType = null;
    }

    async saveWebhook(e) {
        e.preventDefault();
        
        const webhookData = {
            id: this.currentEditingId || Date.now().toString(),
            name: document.getElementById('webhookName').value,
            url: document.getElementById('webhookUrl').value,
            secret: document.getElementById('webhookSecret').value,
            method: document.getElementById('webhookMethod').value,
            description: document.getElementById('webhookDescription').value,
            createdAt: this.currentEditingId ? 
                this.webhooks.find(webhook => webhook.id === this.currentEditingId)?.createdAt : 
                new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (this.currentEditingId) {
            const index = this.webhooks.findIndex(webhook => webhook.id === this.currentEditingId);
            this.webhooks[index] = webhookData;
        } else {
            this.webhooks.push(webhookData);
        }

        await this.saveData();
        this.renderWebhooks();
        this.closeWebhookModal();
        this.updateAnalytics();
    }

    async deleteWebhook(id) {
        if (confirm('Are you sure you want to delete this webhook?')) {
            this.webhooks = this.webhooks.filter(webhook => webhook.id !== id);
            await this.saveData();
            this.renderWebhooks();
            this.updateAnalytics();
        }
    }

    copyWebhookUrl(url) {
        navigator.clipboard.writeText(url).then(() => {
            this.showToast('Webhook URL copied to clipboard!');
        }).catch(err => {
            console.error('Failed to copy webhook URL:', err);
        });
    }

    // Rendering
    renderAPIs(filteredAPIs = null) {
        const apiList = document.getElementById('apiList');
        const apisToRender = filteredAPIs || this.apis;
        
        if (apisToRender.length === 0) {
            apiList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔑</div>
                    <h3>No API keys yet</h3>
                    <p>Add your first API key to get started</p>
                </div>
            `;
            return;
        }

        apiList.innerHTML = apisToRender.map(api => `
            <div class="api-item">
                <div class="item-header">
                    <span class="item-name">${this.escapeHtml(api.name)}</span>
                    <div class="item-actions">
                        <button class="action-btn copy-btn" onclick="vault.copyAPIKey('${api.key}')" title="Copy API Key">📋</button>
                        <button class="action-btn edit-btn" onclick="vault.openApiModal(${JSON.stringify(api).replace(/"/g, '&quot;')})" title="Edit">✏️</button>
                        <button class="action-btn delete-btn" onclick="vault.deleteAPI('${api.id}')" title="Delete">🗑️</button>
                    </div>
                </div>
                <div class="item-details">
                    ${api.url ? `<div class="item-url">🌐 ${this.escapeHtml(api.url)}</div>` : ''}
                    ${api.costPer1K ? `<div class="item-cost">💰 $${api.costPer1K}/1K calls</div>` : ''}
                    ${api.description ? `<div class="item-description">${this.escapeHtml(api.description)}</div>` : ''}
                </div>
            </div>
        `).join('');
    }

    renderWebhooks(filteredWebhooks = null) {
        const webhookList = document.getElementById('webhookList');
        const webhooksToRender = filteredWebhooks || this.webhooks;
        
        if (webhooksToRender.length === 0) {
            webhookList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔗</div>
                    <h3>No webhooks yet</h3>
                    <p>Add your first webhook to get started</p>
                </div>
            `;
            return;
        }

        webhookList.innerHTML = webhooksToRender.map(webhook => `
            <div class="webhook-item">
                <div class="item-header">
                    <span class="item-name">${this.escapeHtml(webhook.name)}</span>
                    <div class="item-actions">
                        <button class="action-btn copy-btn" onclick="vault.copyWebhookUrl('${webhook.url}')" title="Copy URL">📋</button>
                        <button class="action-btn edit-btn" onclick="vault.openWebhookModal(${JSON.stringify(webhook).replace(/"/g, '&quot;')})" title="Edit">✏️</button>
                        <button class="action-btn delete-btn" onclick="vault.deleteWebhook('${webhook.id}')" title="Delete">🗑️</button>
                    </div>
                </div>
                <div class="item-details">
                    <div class="item-url">🌐 ${this.escapeHtml(webhook.url)}</div>
                    <div class="item-method">📡 ${webhook.method}</div>
                    ${webhook.description ? `<div class="item-description">${this.escapeHtml(webhook.description)}</div>` : ''}
                </div>
            </div>
        `).join('');
    }

    // Search functionality
    searchAPIs(query) {
        if (!query.trim()) {
            this.renderAPIs();
            return;
        }
        
        const filtered = this.apis.filter(api => 
            api.name.toLowerCase().includes(query.toLowerCase()) ||
            (api.url && api.url.toLowerCase().includes(query.toLowerCase())) ||
            (api.description && api.description.toLowerCase().includes(query.toLowerCase()))
        );
        
        this.renderAPIs(filtered);
    }

    searchWebhooks(query) {
        if (!query.trim()) {
            this.renderWebhooks();
            return;
        }
        
        const filtered = this.webhooks.filter(webhook => 
            webhook.name.toLowerCase().includes(query.toLowerCase()) ||
            webhook.url.toLowerCase().includes(query.toLowerCase()) ||
            (webhook.description && webhook.description.toLowerCase().includes(query.toLowerCase()))
        );
        
        this.renderWebhooks(filtered);
    }

    // Analytics
    updateAnalytics() {
        document.getElementById('totalApis').textContent = this.apis.length;
        document.getElementById('totalWebhooks').textContent = this.webhooks.length;
        
        const totalCost = this.calculateTotalCost();
        document.getElementById('totalCost').textContent = totalCost.toFixed(2);
        document.getElementById('monthlyCost').textContent = totalCost.toFixed(2);
        
        const callsToday = this.calculateCallsToday();
        document.getElementById('callsToday').textContent = callsToday;
    }

    calculateTotalCost() {
        let total = 0;
        this.apis.forEach(api => {
            const usage = this.usage[api.id] || { calls: 0 };
            const cost = (usage.calls / 1000) * (api.costPer1K || 0);
            total += cost;
        });
        return total;
    }

    calculateCallsToday() {
        const today = new Date().toDateString();
        let total = 0;
        
        Object.values(this.usage).forEach(usage => {
            if (usage.dailyUsage && usage.dailyUsage[today]) {
                total += usage.dailyUsage[today];
            }
        });
        
        return total;
    }

    renderUsageChart() {
        const canvas = document.getElementById('usageChart');
        const ctx = canvas.getContext('2d');
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Simple chart rendering (last 7 days)
        const days = [];
        const data = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toDateString();
            days.push(date.getDate());
            
            let dayTotal = 0;
            Object.values(this.usage).forEach(usage => {
                if (usage.dailyUsage && usage.dailyUsage[dateStr]) {
                    dayTotal += usage.dailyUsage[dateStr];
                }
            });
            data.push(dayTotal);
        }
        
        // Draw chart
        const maxValue = Math.max(...data, 1);
        const chartHeight = 100;
        const chartWidth = 250;
        const barWidth = chartWidth / 7;
        
        ctx.fillStyle = '#3498db';
        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * chartHeight;
            const x = index * barWidth + 25;
            const y = chartHeight - barHeight + 20;
            
            ctx.fillRect(x, y, barWidth - 5, barHeight);
            
            // Draw day labels
            ctx.fillStyle = '#6c757d';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(days[index], x + barWidth/2 - 2.5, chartHeight + 35);
            
            ctx.fillStyle = '#3498db';
        });
    }

    // Utility functions
    togglePasswordVisibility(inputId) {
        const input = document.getElementById(inputId);
        const button = input.nextElementSibling;
        
        if (input.type === 'password') {
            input.type = 'text';
            button.textContent = '🙈';
        } else {
            input.type = 'password';
            button.textContent = '👁️';
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showToast(message) {
        // Simple toast notification
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #2ecc71;
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            z-index: 10000;
            font-size: 14px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        `;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    // Usage tracking (for future API call interception)
    async recordAPICall(apiId, cost = 0) {
        const today = new Date().toDateString();
        
        if (!this.usage[apiId]) {
            this.usage[apiId] = {
                calls: 0,
                totalCost: 0,
                dailyUsage: {}
            };
        }
        
        this.usage[apiId].calls++;
        this.usage[apiId].totalCost += cost;
        
        if (!this.usage[apiId].dailyUsage[today]) {
            this.usage[apiId].dailyUsage[today] = 0;
        }
        this.usage[apiId].dailyUsage[today]++;
        
        await this.saveData();
        this.updateAnalytics();
    }
}

// Initialize the vault when the popup loads
let vault;
document.addEventListener('DOMContentLoaded', () => {
    vault = new APIVault();
});

// Make vault globally accessible for onclick handlers
window.vault = vault;
