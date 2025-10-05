# Contributing to API & Webhook Vault

Thank you for your interest in contributing to the API & Webhook Vault Chrome extension! We welcome contributions from the community.

## 🚀 Getting Started

### Prerequisites
- Google Chrome (latest version)
- Basic knowledge of HTML, CSS, and JavaScript
- Familiarity with Chrome Extension development

### Development Setup
1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/api-webhook-vault-extension.git
   cd api-webhook-vault-extension
   ```
3. Load the extension in Chrome:
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the project folder

## 🛠️ Development Guidelines

### Code Style
- Use consistent indentation (2 spaces)
- Follow JavaScript ES6+ standards
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused

### File Structure
- `popup.html/css/js` - Main extension interface
- `background.js` - Service worker for background tasks
- `content.js` - Content script for API tracking
- `manifest.json` - Extension configuration

### Testing
Before submitting a pull request:
1. Test the extension in Chrome
2. Verify all features work as expected
3. Test with different API configurations
4. Check for console errors
5. Ensure no data leaks or security issues

## 📝 How to Contribute

### Reporting Bugs
1. Check existing issues first
2. Create a new issue with:
   - Clear description of the bug
   - Steps to reproduce
   - Expected vs actual behavior
   - Chrome version and extension version
   - Screenshots if applicable

### Suggesting Features
1. Check if the feature already exists or is planned
2. Create an issue with:
   - Clear description of the feature
   - Use case and benefits
   - Possible implementation approach

### Submitting Code Changes
1. Create a new branch for your feature:
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. Make your changes
3. Test thoroughly
4. Commit with clear messages:
   ```bash
   git commit -m "Add: New feature description"
   ```
5. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
6. Create a pull request

### Pull Request Guidelines
- Provide a clear description of changes
- Reference related issues
- Include screenshots for UI changes
- Ensure all tests pass
- Keep changes focused and atomic

## 🔒 Security Considerations

This extension handles sensitive API keys and data. When contributing:

### Security Best Practices
- Never log or expose API keys
- Use Chrome's secure storage APIs
- Validate all user inputs
- Follow principle of least privilege
- No external network requests except to user-configured APIs

### Code Review Focus
- Data handling and storage
- Input validation and sanitization
- Permission usage
- Privacy implications

## 📋 Types of Contributions

### Code Contributions
- Bug fixes
- New features
- Performance improvements
- Code refactoring
- Security enhancements

### Non-Code Contributions
- Documentation improvements
- UI/UX design suggestions
- Testing and bug reports
- Feature suggestions
- Translation support

## 🎯 Priority Areas

We're particularly interested in contributions for:
- Enhanced analytics and reporting
- Better API service integrations
- Improved user interface
- Performance optimizations
- Security enhancements
- Cross-browser compatibility

## 📞 Getting Help

If you need help with contributing:
- Check the existing documentation
- Look at similar issues or pull requests
- Create a discussion on GitHub
- Reach out to maintainers

## 🏆 Recognition

Contributors will be:
- Listed in the project README
- Credited in release notes
- Invited to join the contributor team (for regular contributors)

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for helping make API & Webhook Vault better for everyone! 🚀
