# NVM for Windows - Installation & Setup Guide

## 📥 Step 1: Download NVM for Windows

1. **Open your browser** and go to:
   ```
   https://github.com/coreybutler/nvm-windows/releases
   ```

2. **Download the latest version**:
   - Look for the latest release (e.g., 1.1.12 or newer)
   - Click on `nvm-setup.exe` to download
   - File size: ~3-4 MB

## 🔧 Step 2: Install NVM

1. **Close all terminal/PowerShell windows** (important!)

2. **Run the installer** (`nvm-setup.exe`):
   - Click "Next" through the installation wizard
   - **Default installation path**: `C:\Users\zunai\AppData\Roaming\nvm`
   - **Symlink path**: `C:\Program Files\nodejs`
   - Click "Install"

3. **Complete the installation**:
   - Click "Finish"

## ✅ Step 3: Verify NVM Installation

1. **Open a NEW PowerShell window** (as Administrator recommended)

2. **Check NVM version**:
   ```powershell
   nvm version
   ```
   Expected output: `1.1.12` (or your installed version)

3. **List installed Node versions**:
   ```powershell
   nvm list
   ```
   Should show your current Node 14.17.1

## 📦 Step 4: Install Node.js 20 (LTS)

```powershell
# Install Node 20
nvm install 20

# This will download and install Node.js 20.x.x
# Wait for download to complete (may take 1-2 minutes)
```

## 🔄 Step 5: Switch to Node 20

```powershell
# Use Node 20
nvm use 20

# Verify the switch
node -v
# Should show: v20.x.x

npm -v
# Should show: 10.x.x (or similar)
```

## 🎯 Step 6: Set Node 20 as Default (Optional)

```powershell
# Make Node 20 the default for new terminals
nvm alias default 20
```

## 🧪 Step 7: Install Playwright and Run Tests

```powershell
# Navigate to tests folder
cd C:\Users\zunai\nwc-pharmacy\tests

# Install Playwright browsers
npx playwright install chromium

# Run the tests
npm test
```

## 🔄 Switching Between Node Versions

### Use Node 20 (for Playwright tests):
```powershell
nvm use 20
node -v  # v20.x.x
```

### Use Node 14 (for legacy projects):
```powershell
nvm use 14
node -v  # v14.17.1
```

### List all installed versions:
```powershell
nvm list
```

## 📝 Common NVM Commands

| Command | Description |
|---------|-------------|
| `nvm list` | Show installed Node versions |
| `nvm list available` | Show available Node versions to install |
| `nvm install 20` | Install Node.js version 20 |
| `nvm use 20` | Switch to Node 20 |
| `nvm uninstall 14` | Remove Node 14 |
| `nvm current` | Show currently active version |

## ⚠️ Troubleshooting

### Issue: "nvm: command not found"
**Solution**: 
- Restart your terminal/PowerShell
- Run as Administrator
- Reinstall NVM

### Issue: "Access denied"
**Solution**: 
- Run PowerShell as Administrator
- Check antivirus isn't blocking

### Issue: Node version doesn't change
**Solution**:
- Close ALL terminal windows
- Open a new PowerShell window
- Run `nvm use 20` again

## 🎉 After Successful Setup

Once Node 20 is active, you can:

1. **Run Playwright tests**:
   ```powershell
   cd C:\Users\zunai\nwc-pharmacy\tests
   npm test
   ```

2. **Keep both versions**:
   - Node 14 for existing projects
   - Node 20 for modern tools like Playwright

## 📞 Need Help?

If you encounter issues:
1. Check NVM GitHub issues: https://github.com/coreybutler/nvm-windows/issues
2. Ensure you're running PowerShell as Administrator
3. Restart your computer if switching doesn't work

---

## 🚀 Quick Reference Card

```powershell
# Installation verification
nvm version

# Install Node 20
nvm install 20

# Switch to Node 20
nvm use 20

# Verify
node -v

# Install Playwright
cd tests
npx playwright install chromium

# Run tests
npm test
```

**Download Link**: https://github.com/coreybutler/nvm-windows/releases
