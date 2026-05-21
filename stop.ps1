# Stop All Services
# Right-click -> Run with PowerShell

Write-Host ""
Write-Host "  ========================================" -ForegroundColor Cyan
Write-Host "     Stop All Services" -ForegroundColor Cyan
Write-Host "  ========================================" -ForegroundColor Cyan
Write-Host ""

# Stop backend (port 8081)
Write-Host "  Stopping backend (port 8081)..." -ForegroundColor Yellow
$backendPorts = netstat -aon | Select-String ":8081" | Select-String "LISTENING"
if ($backendPorts) {
    foreach ($line in $backendPorts) {
        $pid = ($line -split '\s+')[-1]
        if ($pid -match '^\d+$') {
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            Write-Host "    Killed PID: $pid" -ForegroundColor Green
        }
    }
} else {
    Write-Host "    No backend process found" -ForegroundColor Gray
}

# Stop frontend (port 3000)
Write-Host "  Stopping frontend (port 3000)..." -ForegroundColor Yellow
$frontendPorts = netstat -aon | Select-String ":3000" | Select-String "LISTENING"
if ($frontendPorts) {
    foreach ($line in $frontendPorts) {
        $pid = ($line -split '\s+')[-1]
        if ($pid -match '^\d+$') {
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            Write-Host "    Killed PID: $pid" -ForegroundColor Green
        }
    }
} else {
    Write-Host "    No frontend process found" -ForegroundColor Gray
}

# Close related windows
Get-Process | Where-Object { $_.MainWindowTitle -match "Backend|Frontend|Yundongchang" } | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "  ========================================" -ForegroundColor Cyan
Write-Host "     All services stopped" -ForegroundColor Green
Write-Host "  ========================================" -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter to exit"
