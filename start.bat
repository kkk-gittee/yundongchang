@echo off
title Yundongchang - Starting...

echo.
echo  ========================================
echo     Yundongchang - Smart Venue Booking
echo  ========================================
echo.

if defined JAVA_HOME (
    echo        Using JAVA_HOME: %JAVA_HOME%
) else (
    echo  [ERROR] JAVA_HOME not set. Please set JAVA_HOME environment variable.
    pause
    exit /b 1
)
set PROJECT_DIR=%~dp0

:: 1. Check Java
echo  [1/4] Checking Java...
if not exist "%JAVA_HOME%\bin\java.exe" (
    echo  [ERROR] JDK not found
    pause
    exit /b 1
)
echo        Java OK

:: 2. Check Redis
echo  [2/4] Checking Redis...
tasklist /FI "IMAGENAME eq redis-server.exe" 2>NUL | find /I "redis-server.exe" >NUL
if %ERRORLEVEL% neq 0 (
    echo        Starting Redis...
    start "" "C:\Program Files\Redis\redis-server.exe" "C:\Program Files\Redis\redis.windows.conf"
    timeout /t 2 /nobreak >nul
    echo        Redis started
) else (
    echo        Redis running
)

:: 3. Check MySQL
echo  [3/4] Checking MySQL...
tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I "mysqld.exe" >NUL
if %ERRORLEVEL% neq 0 (
    echo  [ERROR] MySQL not running
    pause
    exit /b 1
)
echo        MySQL running

:: 4. Start app
echo  [4/4] Starting application...
echo.

set JAR_FILE=%PROJECT_DIR%target\yundongchang-0.0.1-SNAPSHOT.jar

if exist "%JAR_FILE%" (
    echo        Starting backend with jar (port 8081)...
    start "Backend" cmd /k "cd /d %PROJECT_DIR% && set JAVA_HOME=%JAVA_HOME% && java -jar %JAR_FILE%"
) else (
    echo        Starting backend with mvn (port 8081)...
    start "Backend" cmd /k "cd /d %PROJECT_DIR% && set JAVA_HOME=%JAVA_HOME% && mvn spring-boot:run"
)

echo        Waiting for backend...
set /a COUNT=0
:WAIT_BACKEND
timeout /t 1 /nobreak >nul
netstat -ano 2>NUL | find ":8081" | find "LISTENING" >NUL
if %ERRORLEVEL% equ 0 (
    echo        Backend ready
    goto START_FRONTEND
)
set /a COUNT+=1
if %COUNT% lss 45 (
    echo        Waiting... %COUNT%s
    goto WAIT_BACKEND
)
echo  [WARN] Backend timeout, continuing...

:START_FRONTEND
echo        Starting frontend (port 3000)...
start "Frontend" cmd /k "cd /d %PROJECT_DIR%frontend && npm run dev"

echo        Waiting for frontend...
set /a COUNT=0
:WAIT_FRONTEND
timeout /t 2 /nobreak >nul
netstat -ano 2>NUL | find ":3000" | find "LISTENING" >NUL
if %ERRORLEVEL% equ 0 (
    echo        Frontend ready
    goto OPEN_BROWSER
)
set /a COUNT+=2
if %COUNT% lss 30 (
    echo        Waiting... %COUNT%s
    goto WAIT_FRONTEND
)
echo  [WARN] Frontend timeout, opening browser anyway...

:OPEN_BROWSER
echo        Opening browser...
start http://localhost:3000

echo.
echo  ========================================
echo     Yundongchang started!
echo  ----------------------------------------
echo     Frontend: http://localhost:3000
echo     Backend:  http://localhost:8081
echo     Stop:     run stop.bat
echo  ========================================
echo.
timeout /t 5 /nobreak >nul
