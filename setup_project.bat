@echo off
setlocal enabledelayedexpansion

echo ===================================================
echo   WORKMATCH - Project Setup and Dependency Installer
echo ===================================================
echo.

set ROOT_DIR=%~dp0
echo Workspace root is: %ROOT_DIR%
echo.

:: --- STEP 1: BACKEND SETUP ---
echo [1/3] Setting up Python Django Backend...
cd /d "%ROOT_DIR%backend"

if exist venv (
    echo - Found existing venv. Since the folder moved, this virtual environment is broken. Removing it...
    rmdir /s /q venv
)

echo - Creating a new virtual environment...
python -m venv venv
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to create python virtual environment. Please check if Python is installed.
    goto website_setup
)

echo - Activating virtual environment and upgrading pip...
call venv\Scripts\activate.bat
python -m pip install --upgrade pip

echo - Installing Python requirements from requirements.txt...
pip install -r requirements.txt
if %ERRORLEVEL% neq 0 (
    echo.
    echo [WARNING] Some python packages failed to install.
    echo If mysqlclient failed, don't worry! Pymysql is installed and registered as a fallback in __init__.py.
    echo.
)

echo - Checking database setup...
echo Make sure MySQL server is running on your machine and database credentials in backend/.env are correct.
echo.
set /p run_db="Do you want to attempt creating the database and running migrations now? (y/n): "
if /i "%run_db%"=="y" (
    echo Running create_db.py...
    python create_db.py
    echo Running migrations...
    python manage.py migrate
    
    set /p pop_db="Do you want to seed the database with mock data? (y/n): "
    if /i "%pop_db%"=="y" (
        python populate_db.py
    )
)

call deactivate
echo Django Backend Setup completed successfully!
echo.

:: --- STEP 2: WEBSITE SETUP ---
:website_setup
echo [2/3] Setting up React Website...
cd /d "%ROOT_DIR%WORKMATCH WEBSITE"

if exist node_modules (
    echo - Removing existing node_modules to avoid path issues...
    rmdir /s /q node_modules
)

echo - Installing website npm packages...
call npm install
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to install website npm packages. Make sure Node.js is installed.
) else (
    echo Website setup completed successfully!
)
echo.

:: --- STEP 3: MOBILE APP SETUP ---
:mobile_setup
echo [3/3] Setting up Expo Mobile App...
cd /d "%ROOT_DIR%Mobile app"

if exist node_modules (
    echo - Removing existing node_modules...
    rmdir /s /q node_modules
)

echo - Installing mobile app npm packages...
call npm install
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to install mobile app npm packages.
) else (
    echo Mobile App setup completed successfully!
)
echo.

echo ===================================================
echo SETUP COMPLETED!
echo ===================================================
echo.
echo To run your projects:
echo 1. Backend:
echo    cd backend
echo    venv\Scripts\activate
echo    python manage.py runserver 0.0.0.0:8000
echo.
echo 2. Website:
echo    cd "WORKMATCH WEBSITE"
echo    npm run dev
echo.
echo 3. Mobile App:
echo    cd "Mobile app"
echo    npx expo start
echo.
pause
