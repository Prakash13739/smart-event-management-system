@echo off
title Smart EventHub Build & Bundle Utility
cd /d "%~dp0"

echo ===================================================
echo 1. Synchronizing Frontend Static Assets
echo ===================================================
python sync_frontend.py
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Frontend sync script failed. Continuing with existing static resources.
) else (
    echo Frontend assets synchronized successfully.
)
echo.

echo ===================================================
echo 2. Locating Maven
echo ===================================================
where mvn >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    set MVN_CMD=mvn
    goto :found_mvn
)

if exist "maven\apache-maven-3.9.6\bin\mvn.cmd" (
    set MVN_CMD="%CD%\maven\apache-maven-3.9.6\bin\mvn.cmd"
    goto :found_mvn
)

if exist "..\maven\apache-maven-3.9.6\bin\mvn.cmd" (
    set MVN_CMD="%CD%\..\maven\apache-maven-3.9.6\bin\mvn.cmd"
    goto :found_mvn
)

echo ERROR: Maven was not found on your system PATH or inside the workspace folders.
echo Please ensure Maven is installed or added.
pause
exit /b 1

:found_mvn
echo Maven found: %MVN_CMD%
echo.

echo ===================================================
echo 3. Packaging & Bundling Services (Maven)
echo ===================================================
echo Running clean package build... This may take a couple minutes.
call %MVN_CMD% clean package -DskipTests
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Maven build failed. Please check build logs.
    pause
    exit /b 1
)

echo.
echo ===================================================
echo BUILD & BUNDLING COMPLETED SUCCESSFULLY!
echo ===================================================
echo The final executable JARs (containing the integrated premium UI) are located in:
echo   - api-gateway\target\api-gateway-0.0.1-SNAPSHOT.jar
echo   - auth-service\target\auth-service-0.0.1-SNAPSHOT.jar
echo   - event-service\target\event-service-0.0.1-SNAPSHOT.jar
echo   - booking-service\target\booking-service-0.0.1-SNAPSHOT.jar
echo   - payment-service\target\payment-service-0.0.1-SNAPSHOT.jar
echo   - notification-service\target\notification-service-0.0.1-SNAPSHOT.jar
echo   - analytics-service\target\analytics-service-0.0.1-SNAPSHOT.jar
echo   - fraud-detection-service\target\fraud-detection-service-0.0.1-SNAPSHOT.jar
echo.
pause
