@echo off
title Smart EventHub Static Server
cd /d "%~dp0"
echo ===================================================
echo Starting Python Static Web Server on http://localhost:8000
echo ===================================================
echo.
python serve.py
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Python failed to start the server.
    echo Please make sure Python is installed and added to your PATH.
    echo.
)
pause
