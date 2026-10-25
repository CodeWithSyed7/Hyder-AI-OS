#!/usr/bin/env bash
# ==============================================================================
# Hyder OS — Next-Gen AI Operating System (v1.0.0 Production Release)
# Automated GitHub Publication Script (Linux / macOS / Git Bash)
# ==============================================================================

set -e

echo ""
echo "=================================================================="
echo "   HYDER OS — GITHUB PUBLICATION SYSTEM (v1.0.0 FINAL RELEASE)   "
echo "=================================================================="
echo ""

# Ensure git is installed
if ! command -v git &> /dev/null; then
    echo "[!] Error: git is not installed or not in your PATH."
    exit 1
fi

REPO_URL="$1"

if [ -z "$REPO_URL" ]; then
    echo "Usage: ./publish-to-github.sh <YOUR_GITHUB_REPO_URL>"
    echo "Example: ./publish-to-github.sh https://github.com/your-username/hyder-os.git"
    echo ""
    read -p "Enter your GitHub Repository URL: " REPO_URL
fi

if [ -z "$REPO_URL" ]; then
    echo "[!] Aborted: No GitHub repository URL provided."
    exit 1
fi

echo "[*] Step 1: Initializing git repository if needed..."
if [ ! -d ".git" ]; then
    git init
    git config user.name "Hyder OS Architect"
    git config user.email "hyder-os@users.noreply.github.com"
fi

echo "[*] Step 2: Staging codebase and files..."
git add .

echo "[*] Step 3: Creating release commit..."
git commit -m "feat: Hyder OS v1.0.0 Final Production Release" || echo "Working tree already committed."

echo "[*] Step 4: Setting primary branch to 'main'..."
git branch -M main

echo "[*] Step 5: Configuring remote origin..."
if git remote | grep -q "origin"; then
    echo "[*] Updating existing remote origin to $REPO_URL"
    git remote set-url origin "$REPO_URL"
else
    echo "[*] Adding remote origin $REPO_URL"
    git remote add origin "$REPO_URL"
fi

echo "[*] Step 6: Pushing codebase to GitHub (main)..."
echo "------------------------------------------------------------------"
git push -u origin main --force

echo ""
echo "=================================================================="
echo "   SUCCESS! Hyder OS v1.0.0 has been published to GitHub!        "
echo "   Repo URL: $REPO_URL                                            "
echo "=================================================================="
echo ""
