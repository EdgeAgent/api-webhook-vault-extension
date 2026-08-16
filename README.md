<div align="center">

# 🔐 API & Webhook Vault Extension
### *Secure Chrome Extension for Credential Management & Real-Time Cost Monitoring*

[![GitHub stars](https://img.shields.io/github/stars/EdgeAgent/api-webhook-vault-extension?style=for-the-badge&logo=github&color=blue)](https://github.com/EdgeAgent/api-webhook-vault-extension/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![Security: Enterprise Grade](https://img.shields.io/badge/Security-Encrypted-success?style=for-the-badge)]()

**Never leak an API key again.** The **API & Webhook Vault Extension** is an enterprise-grade Chrome extension designed to securely store, manage, and audit API keys, bearer tokens, and webhook endpoints directly within your browser, complete with real-time usage tracking and cost monitoring.

</div>

---

## 🚀 Core Features

- **Client-Side Encryption:** All credentials are encrypted using industry-standard AES-GCM encryption before local storage. Zero-knowledge architecture ensures your keys never touch unencrypted third-party servers.
- **Real-Time Cost Monitoring:** Track token consumption and API expenses across OpenAI, Anthropic, and custom LLM providers in real time.
- **Webhook Inspector:** Capture, inspect, and replay incoming and outgoing webhooks with zero friction during local development.
- **Scoped Permissions:** Assign granular permissions to specific domains and extensions to prevent unauthorized credential leakage.

---

## 📊 Security & Architecture Overview

```text
+-----------------------------------------------------------------+
|                       Chrome Extension                          |
|  +--------------------+   AES-GCM   +------------------------+  |
|  |   User Dashboard   | ------------> | Local Encrypted Vault  |  |
|  +--------------------+             +------------------------+  |
|            |                                    |               |
|            v                                    v               |
|  +--------------------+             +------------------------+  |
|  | Cost & Usage Tracker|<------------| Secure Webhook Interceptor|
|  +--------------------+             +------------------------+  |
+-----------------------------------------------------------------+
```

---

## ⚙️ Installation & Development

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/EdgeAgent/api-webhook-vault-extension.git
   ```
2. **Install Dependencies:**
   ```bash
   npm install
   ```
3. **Build the Extension:**
   ```bash
   npm run build
   ```
4. **Load in Chrome:**
   - Navigate to `chrome://extensions/`
   - Enable **Developer mode**
   - Click **Load unpacked** and select the `dist/` directory.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---
**Author:** EDGE Agency Engineering & Manus AI
