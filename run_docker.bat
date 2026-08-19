@echo off
title Smart EventHub Docker Launcher

echo ============================================================
echo 1. Synchronizing Frontend Static Assets
echo ============================================================
python sync_frontend.py
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Frontend sync script failed. Continuing with existing static resources.
) else (
    echo Frontend assets synchronized successfully.
)
echo.

echo ============================================================
echo 2. Locating Maven
echo ============================================================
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

echo ============================================================
echo 3. Packaging & Bundling Services (Local Maven Build)
echo ============================================================
echo Running clean package build... This may take a minute.
call %MVN_CMD% clean package -DskipTests
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Maven build failed. Please check build logs.
    pause
    exit /b 1
)
echo.

echo Checking Docker availability...
where docker-compose >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ============================================================
    echo ERROR: docker-compose command was not found in your PATH!
    echo Please make sure Docker Desktop is installed and running.
    echo ============================================================
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo Starting Smart EventHub Stack in Docker
echo ============================================================
echo.

echo 1/10 Starting MySQL Database...
docker-compose up mysql -d
if %ERRORLEVEL% NEQ 0 goto :error_exit

echo 2/10 Building Service Registry (Eureka Server)...
docker-compose build eureka-server
if %ERRORLEVEL% NEQ 0 goto :error_exit

echo 3/10 Building API Gateway (with static Frontend)...
docker-compose build api-gateway
if %ERRORLEVEL% NEQ 0 goto :error_exit

echo 4/10 Building Auth Service...
docker-compose build auth-service
if %ERRORLEVEL% NEQ 0 goto :error_exit

echo 5/10 Building Event Service...
docker-compose build event-service
if %ERRORLEVEL% NEQ 0 goto :error_exit

echo 6/10 Building Booking Service...
docker-compose build booking-service
if %ERRORLEVEL% NEQ 0 goto :error_exit

echo 7/10 Building Payment Service...
docker-compose build payment-service
if %ERRORLEVEL% NEQ 0 goto :error_exit

echo 8/10 Building Notification Service...
docker-compose build notification-service
if %ERRORLEVEL% NEQ 0 goto :error_exit

echo 9/10 Building Analytics Service...
docker-compose build analytics-service
if %ERRORLEVEL% NEQ 0 goto :error_exit

echo 10/10 Building Fraud Detection Service...
docker-compose build fraud-detection-service
if %ERRORLEVEL% NEQ 0 goto :error_exit

echo.
echo ============================================================
echo All images built successfully! Starting services...
echo ============================================================
echo.
docker-compose up -d

echo.
echo Access the Frontend at: http://localhost:8080
echo Access the Eureka Service Registry at: http://localhost:8761
echo.
pause
exit /b 0

:error_exit
echo.
echo ============================================================
echo ERROR: Docker build failed! Please check the output above.
echo ============================================================
echo.
pause
exit /b 1
