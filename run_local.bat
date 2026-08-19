@echo off
title Smart EventHub Local Launcher

echo Checking Maven availability...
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

echo.
echo ============================================================
echo ERROR: Maven (mvn) was not found in your PATH or workspace!
echo Please make sure Maven is installed and added to your PATH.
echo ============================================================
echo.
pause
exit /b 1

:found_mvn
echo Using Maven: %MVN_CMD%
echo.
echo Checking Docker Compose availability...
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

echo Starting MySQL database container...
docker-compose up mysql -d
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Failed to start MySQL database container.
    pause
    exit /b 1
)

echo Waiting for database to initialize (5s)...
timeout /t 5 /nobreak > nul

echo Starting Service Registry (Eureka Server)...
start "Eureka Server" cmd /c "cd eureka-server && call %MVN_CMD% spring-boot:run || pause"

echo Waiting for Service Registry to boot (10s)...
timeout /t 10 /nobreak > nul

echo Starting API Gateway...
start "API Gateway" cmd /c "cd api-gateway && call %MVN_CMD% spring-boot:run || pause"

echo Starting Auth Service...
start "Auth Service" cmd /c "cd auth-service && call %MVN_CMD% spring-boot:run || pause"

echo Starting Event Service...
start "Event Service" cmd /c "cd event-service && call %MVN_CMD% spring-boot:run || pause"

echo Starting Booking Service...
start "Booking Service" cmd /c "cd booking-service && call %MVN_CMD% spring-boot:run || pause"

echo Starting Payment Service...
start "Payment Service" cmd /c "cd payment-service && call %MVN_CMD% spring-boot:run || pause"

echo Starting Notification Service...
start "Notification Service" cmd /c "cd notification-service && call %MVN_CMD% spring-boot:run || pause"

echo Starting Analytics Service...
start "Analytics Service" cmd /c "cd analytics-service && call %MVN_CMD% spring-boot:run || pause"

echo Starting Fraud Detection Service...
start "Fraud Detection Service" cmd /c "cd fraud-detection-service && call %MVN_CMD% spring-boot:run || pause"

echo.
echo ============================================================
echo All services have been launched in separate console windows!
echo ============================================================
echo.
echo Access the Frontend at: http://localhost:8080
echo Access the Eureka Service Registry at: http://localhost:8761
echo.
pause
