# Hyder OS v1.0.0 — GitHub Publication & Deployment Guide

> **Official Release:** Hyder OS v1.0.0 Final Production Release  
> **Status:** Production-Ready (Web Neural Frontend + Windows Desktop Commander Bridge)

---

## 🚀 Quick Publication to GitHub (30 Seconds)

You can publish this entire project to your personal or organization GitHub repository using **Method A (Automated Script)** or **Method B (Standard Git Commands)**.

---

### Method A: Automated 1-Command Script

#### On Linux / macOS / Git Bash:
```bash
chmod +x ./publish-to-github.sh
./publish-to-github.sh https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
```

#### On Windows (CMD / PowerShell):
Double-click `publish-to-github.bat` or run:
```cmd
publish-to-github.bat https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
```

The script will automatically initialize the git repository, configure branch `main`, add files, create the release commit, and push directly to your repository!

---

### Method B: Manual Git Commands

1. **Create an empty repository on GitHub:**
   - Go to [github.com/new](https://github.com/new).
   - Name it `hyder-os` (or any name you prefer).
   - Leave "Initialize with README" **unchecked** (we already have a complete README and documentation).
   - Click **Create repository**.

2. **In your local terminal inside this project folder, run:**
   ```bash
   git init
   git add .
   git commit -m "feat: Hyder OS v1.0.0 Final Production Release"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
   git push -u origin main
   ```

---

## 🔑 Authentication Note (GitHub Personal Access Token)

When prompted for your GitHub password:
- Use a **GitHub Personal Access Token (classic or fine-grained)** with `repo` permissions instead of your account password.
- You can generate one at: `https://github.com/settings/tokens`.

---

## ⚡ Running the Dual-Engine System After Cloning

Once cloned on your machine:

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure your API Key:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
3. **Launch Dual-Engine (Web Frontend + Desktop Commander):**
   ```bash
   npm start
   # or
   npm run dev:all
   ```
   - **Web Neural Interface:** `http://localhost:3000`
   - **Desktop Commander Local Bridge:** `http://127.0.0.1:9742`
