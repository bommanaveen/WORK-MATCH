@echo off
echo ===================================================
echo   WORKMATCH - Push to Git Helper
echo ===================================================
echo.
echo This script will initialize a Git repository in this folder,
echo add your files (respecting the .gitignore), commit them,
echo and push them to:
echo https://github.com/bommanaveen/WORK-MATCH.git
echo.
pause

:: Check if git is installed
where git >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Git is not installed or not in your PATH.
    echo Please install Git from https://git-scm.com/ and try again.
    pause
    exit /b
)

:: Initialize repository if not already initialized
if not exist .git (
    echo Initializing local Git repository...
    git init
) else (
    echo Git repository already initialized.
)

:: Add files
echo Adding files to git staging...
git add .

:: Commit
echo Committing files...
git commit -m "Initial commit of finalpdd project folders"

:: Set branch name to main
echo Setting branch to main...
git branch -M main

:: Check if remote already exists, if so update it, otherwise add it
git remote get-url origin >nul 2>nul
if %ERRORLEVEL% == 0 (
    echo Updating remote origin to https://github.com/bommanaveen/WORK-MATCH.git ...
    git remote set-url origin https://github.com/bommanaveen/WORK-MATCH.git
) else (
    echo Adding remote origin https://github.com/bommanaveen/WORK-MATCH.git ...
    git remote add origin https://github.com/bommanaveen/WORK-MATCH.git
)

:: Push to remote
echo Pushing to GitHub (this may prompt for credentials/login)...
git push -u origin main

if %ERRORLEVEL% neq 0 (
    echo.
    echo [ERROR] Failed to push to remote repository.
    echo Please ensure the repository exists on GitHub, your network is connected,
    echo and you have correct write permissions.
) else (
    echo.
    echo [SUCCESS] Successfully pushed finalpdd folder to git!
)
pause
