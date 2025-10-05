# API & Webhook Vault - Chrome Extension

<div align="center">
  <img src="icons/icon128.png" alt="API Vault Logo" width="128" height="128">
  
  **Secure Chrome extension for storing API keys and webhooks with usage tracking and cost monitoring**
  
  [![Chrome Web Store](https://img.shields.io/badge/Chrome-Web%20Store-blue?style=flat-square&logo=google-chrome)](https://chrome.google.com/webstore)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
  [![Version](https://img.shields.io/badge/version-1.0.0-green?style=flat-square)](https://github.com/EdgeAgent/api-webhook-vault-extension/releases)
</div>

## 🚀 Features

### 🔐 Secure Storage
- **API Key Management**: Store and organize your API keys securely with local encryption
- **Webhook Management**: Save webhook URLs, secrets, and configurations
- **Password Protection**: All sensitive data is masked by default with toggle visibility
- **Local Storage Only**: No external servers - everything stays on your device

### 📊 Smart Tracking
- **Automatic Monitoring**: Real-time tracking of API calls across all websites
- **Cost Calculation**: Monitor spending based on your API pricing models
- **Usage Analytics**: Comprehensive daily, weekly, and monthly statistics
- **Performance Metrics**: Track response times and success rates

### 📈 Analytics Dashboard
- **Visual Charts**: Interactive usage trends and cost breakdowns
- **Budget Alerts**: Get notified when approaching spending limits
- **API Performance**: Monitor response times and error rates
- **Export Data**: Backup and restore your vault data anytime

## 🎯 Quick Start

### Installation

1. **Download the Extension**
   ```bash
   git clone https://github.com/EdgeAgent/api-webhook-vault-extension.git
   cd api-webhook-vault-extension
   ```

2. **Install in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked" and select the project folder
   - Pin the extension to your toolbar

3. **Start Using**
   - Click the API Vault icon in your toolbar
   - Add your first API key using "+ Add API"
   - The extension automatically starts tracking usage!

### Adding Your First API

1. Click the extension icon
2. Navigate to the "APIs" tab
3. Click "+ Add API" and fill in:
   - **API Name**: Friendly identifier (e.g., "OpenAI GPT-4")
   - **API Key**: Your actual API key (securely masked)
   - **Base URL**: API endpoint (e.g., "https://api.openai.com")
   - **Cost per 1K calls**: For cost tracking (optional)
   - **Description**: Additional notes

## 🛠️ Technical Details

### Architecture
- **Manifest V3**: Latest Chrome extension standard
- **Service Worker**: Background processing for tracking
- **Content Scripts**: Automatic API call interception
- **Local Storage**: Chrome's secure storage API

### File Structure
```
api-vault-extension/
├── manifest.json          # Extension configuration
├── popup.html             # Main interface
├── css/
│   └── popup.css          # Styling
├── js/
│   ├── popup.js           # Main functionality
│   ├── background.js      # Background service worker
│   └── content.js         # API call tracking
├── icons/                 # Extension icons
└── docs/                  # Documentation
```

### Permissions
- **storage**: Local data storage
- **notifications**: Budget alerts
- **alarms**: Periodic cleanup
- **host_permissions**: API call monitoring

## 🔒 Privacy & Security

### Privacy First
- **No Data Collection**: We don't collect any personal information
- **Local Storage Only**: All data remains on your device
- **No External Servers**: No cloud storage or third-party services
- **Open Source**: Full transparency with public code

### Security Features
- Chrome's secure storage API encryption
- API keys masked in the interface
- Sandboxed execution environment
- No network requests except to your configured APIs

## 📱 Screenshots

<div align="center">
  <img src="docs/screenshots/main-interface.png" alt="Main Interface" width="300">
  <img src="docs/screenshots/analytics.png" alt="Analytics Dashboard" width="300">
  <img src="docs/screenshots/add-api.png" alt="Add API Modal" width="300">
</div>

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Clone your fork locally
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Reporting Issues
- Use the [GitHub Issues](https://github.com/EdgeAgent/api-webhook-vault-extension/issues) page
- Include Chrome version and extension version
- Provide steps to reproduce the issue

## 📋 Roadmap

- [ ] Chrome Web Store publication
- [ ] Firefox extension port
- [ ] Advanced analytics features
- [ ] API key sharing (encrypted)
- [ ] Team collaboration features
- [ ] Integration with popular API services

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Icons designed with security and trust in mind
- Built with modern web technologies
- Inspired by the need for better API management tools

## 📞 Support

- **Documentation**: Check the [docs](docs/) folder
- **Issues**: [GitHub Issues](https://github.com/EdgeAgent/api-webhook-vault-extension/issues)
- **Discussions**: [GitHub Discussions](https://github.com/EdgeAgent/api-webhook-vault-extension/discussions)

---

<div align="center">
  <strong>Secure your APIs. Track your usage. Stay in control.</strong>
  
  Made with ❤️ by the API Vault Team
</div>
