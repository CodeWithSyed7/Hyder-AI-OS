@echo off
REM ==============================================================================
REM Hyder OS - Next-Gen AI Operating System (v1.0.0 Production Release)
REM Automated GitHub Publication Batch Script (Windows)
REM ==============================================================================

cls
echo ==================================================================
echo    HYDER OS - GITHUB PUBLICATION SYSTEM (v1.0.0 FINAL RELEASE)   
echo ==================================================================
echo.

where git >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [!] Error: git is not installed or not in your PATH.
    echo Please install Git from https://git-scm.com/
    pause
    exit /b 1
)

set REPO_URL=%1

if "%REPO_URL%"=="" (
    echo Please enter your GitHub repository URL:
    echo Example: https://github.com/your-username/hyder-os.git
    echo.
    set /p REPO_URL="Repository URL: "
)

if "%REPO_URL%"=="" (
    echo [!] Aborted: No GitHub repository URL provided.
    pause
    exit /b 1
)

echo [*] Step 1: Initializing git repository if needed...
if not exist ".git" (
    git init
    git config user.name "Hyder OS Architect"
    git config user.email "hyder-os@users.noreply.github.com"
)

echo [*] Step 2: Staging codebase and files...
git add .

echo [*] Step 3: Creating release commit...
git commit -m "feat: Hyder OS v1.0.0 Final Production Release"

echo [*] Step 4: Setting primary branch to main...
git branch -M main

echo [*] Step 5: Configuring remote origin...
git remote remove origin >nul 2>nul
git remote add origin %REPO_URL%

echo [*] Step 6: Pushing codebase to GitHub (main)...
echo ------------------------------------------------------------------
git push -u origin main --force

echo.
echo ==================================================================
echo    SUCCESS! Hyder OS v1.0.0 has been published to GitHub!        
echo    Repo URL: %REPO_URL%
echo ==================================================================
echo.
pause
