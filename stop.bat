@echo off
title Stop Services

echo.
echo  ========================================
echo     Stop All Services
echo  ========================================
echo.

:: Stop backend (port 8081)
echo  Stopping backend (port 8081)...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":8081" ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
    echo    Killed PID: %%a
)

:: Stop frontend (port 3000)
echo  Stopping frontend (port 3000)...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":3000" ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
    echo    Killed PID: %%a
)

:: Close related windows
taskkill /FI "TITLE eq Backend" /F >nul 2>&1
taskkill /FI "TITLE eq Frontend" /F >nul 2>&1

echo.
echo  ========================================
echo     All services stopped
echo  ========================================
echo.
pause
