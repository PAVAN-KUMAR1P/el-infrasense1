@echo off
setlocal
title InfraSense starter
cd /d "%~dp0"

rem --- find Python ---
set "PY="
py -3 -c "import sys" >nul 2>nul && set "PY=py -3"
if not defined PY python -c "import sys" >nul 2>nul && set "PY=python"
if not defined PY goto nopython

rem --- 1. website (needs no extra packages) ---
echo Starting the website at http://localhost:8000
start "InfraSense website - close to stop" /min %PY% -m http.server 8000 --bind 127.0.0.1 --directory dashboard
timeout /t 3 /nobreak >nul
start "" http://localhost:8000

rem --- 2. packages, kept outside OneDrive so they are not synced ---
set "VENV=%LOCALAPPDATA%\infrasense-venv"
if not exist "%VENV%\Scripts\python.exe" %PY% -m venv "%VENV%"
if not exist "%VENV%\Scripts\python.exe" goto failed
echo.
echo Installing packages. The first time can take several minutes...
"%VENV%\Scripts\python.exe" -m pip install --disable-pip-version-check -r requirements.txt openpyxl
if errorlevel 1 goto failed

rem --- 3. API ---
echo.
echo Starting the API at http://localhost:8001/docs
start "InfraSense API - close to stop" /min "%VENV%\Scripts\python.exe" -m uvicorn api.main:app --port 8001
echo.
echo Everything is started. To stop, close the two minimised InfraSense windows.
pause
exit /b 0

:nopython
echo Python was not found. Install it from https://www.python.org/downloads/
echo Tick "Add python.exe to PATH" during setup, then run this file again.
pause
exit /b 1

:failed
echo.
echo The website is running, but the packages for the API did not install.
echo Read the error shown above, fix it, then run this file again.
pause
exit /b 1
