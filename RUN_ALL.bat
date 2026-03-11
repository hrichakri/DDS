@echo off
cls
echo ========================================
echo   DDS - Complete System Startup
echo ========================================
echo.
echo Starting Backend Server...
cd backend
start cmd /k "node server.js"
timeout /t 3 /nobreak >nul
echo.
echo Backend started on http://localhost:5000
echo.
echo Opening Frontend...
start http://localhost:5000
echo.
echo ========================================
echo   System Running!
echo ========================================
echo.
echo Frontend: http://localhost:5000
echo Admin Panel: http://localhost:5000/admin.html
echo.
echo Press any key to exit...
pause >nul
