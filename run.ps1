# Yundongchang - One-click Start Script
# Right-click -> Run with PowerShell

$ErrorActionPreference = "SilentlyContinue"

Write-Host ""
Write-Host "  ========================================" -ForegroundColor Cyan
Write-Host "     Yundongchang - Smart Venue Booking" -ForegroundColor Cyan
Write-Host "  ========================================" -ForegroundColor Cyan
Write-Host ""

# Config
$JAVA_HOME = $env:JAVA_HOME
if (-not $JAVA_HOME) {
    Write-Host "  [ERROR] JAVA_HOME not set. Please set JAVA_HOME environment variable." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "        Using JAVA_HOME: $JAVA_HOME" -ForegroundColor Green
$PROJECT_DIR = $PSScriptRoot

# 1. Check Java
Write-Host "  [1/4] Checking Java..." -ForegroundColor Yellow
if (!(Test-Path "$JAVA_HOME\bin\java.exe")) {
    Write-Host "  [ERROR] JDK not found" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "        Java OK" -ForegroundColor Green

# 2. Check Redis
Write-Host "  [2/4] Checking Redis..." -ForegroundColor Yellow
$redis = Get-Process -Name "redis-server" -ErrorAction SilentlyContinue
if ($null -eq $redis) {
    Write-Host "        Starting Redis..." -ForegroundColor Yellow
    Start-Process "C:\Program Files\Redis\redis-server.exe" "C:\Program Files\Redis\redis.windows.conf" -WindowStyle Hidden
    Start-Sleep -Seconds 2
    Write-Host "        Redis started" -ForegroundColor Green
} else {
    Write-Host "        Redis running" -ForegroundColor Green
}

# 3. Check MySQL
Write-Host "  [3/4] Checking MySQL..." -ForegroundColor Yellow
$mysql = Get-Process -Name "mysqld" -ErrorAction SilentlyContinue
if ($null -eq $mysql) {
    Write-Host "  [ERROR] MySQL not running" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "        MySQL running" -ForegroundColor Green

# 4. Start app
Write-Host "  [4/4] Starting application..." -ForegroundColor Yellow
Write-Host ""

$JAR_FILE = "$PROJECT_DIR\target\yundongchang-0.0.1-SNAPSHOT.jar"

if (Test-Path $JAR_FILE) {
    Write-Host "        Starting backend with jar (port 8081)..." -ForegroundColor Yellow
    $backend = Start-Process cmd -ArgumentList "/k", "cd /d $PROJECT_DIR && set JAVA_HOME=$JAVA_HOME && java -jar $JAR_FILE" -WindowStyle Normal -PassThru
} else {
    Write-Host "        Starting backend with mvn (port 8081)..." -ForegroundColor Yellow
    $backend = Start-Process cmd -ArgumentList "/k", "cd /d $PROJECT_DIR && set JAVA_HOME=$JAVA_HOME && mvn spring-boot:run" -WindowStyle Normal -PassThru
}

Write-Host "        Waiting for backend..." -ForegroundColor Yellow
$waited = 0
while ($waited -lt 45) {
    Start-Sleep -Seconds 1
    $waited += 1
    $port = Get-NetTCPConnection -LocalPort 8081 -ErrorAction SilentlyContinue | Where-Object { $_.State -eq "Listen" }
    if ($port) {
        Write-Host "        Backend ready" -ForegroundColor Green
        break
    }
    Write-Host "        Waiting... $waited s" -ForegroundColor DarkGray
}
if ($waited -ge 45) {
    Write-Host "  [WARN] Backend timeout, continuing..." -ForegroundColor Yellow
}

Write-Host "        Starting frontend (port 3000)..." -ForegroundColor Yellow
$frontend = Start-Process cmd -ArgumentList "/k", "cd /d ${PROJECT_DIR}frontend && npm run dev" -WindowStyle Normal -PassThru

Write-Host "        Waiting for frontend..." -ForegroundColor Yellow
$waited = 0
while ($waited -lt 30) {
    Start-Sleep -Seconds 2
    $waited += 2
    $port = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Where-Object { $_.State -eq "Listen" }
    if ($port) {
        Write-Host "        Frontend ready" -ForegroundColor Green
        break
    }
    Write-Host "        Waiting... $waited s" -ForegroundColor DarkGray
}
if ($waited -ge 30) {
    Write-Host "  [WARN] Frontend timeout, opening browser..." -ForegroundColor Yellow
}

Write-Host "        Opening browser..." -ForegroundColor Yellow
Start-Process "http://localhost:3000"

Write-Host ""
Write-Host "  ========================================" -ForegroundColor Cyan
Write-Host "     Yundongchang started!" -ForegroundColor Green
Write-Host "  ----------------------------------------" -ForegroundColor Cyan
Write-Host "     Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "     Backend:  http://localhost:8081" -ForegroundColor White
Write-Host "     Stop:     run stop.ps1" -ForegroundColor White
Write-Host "  ========================================" -ForegroundColor Cyan
Write-Host ""
Start-Sleep -Seconds 3
