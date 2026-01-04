@echo off
echo ========================================
echo SmartDCA - FedEx DCA Management System
echo ========================================
echo.
echo Starting Backend Server...
cd backend
start cmd /k "npm start || node server.js"
timeout /t 3 /nobreak >nul
echo.
echo Starting Frontend Server...
cd ..\frontend
start cmd /k "npm run dev"
echo.
echo ========================================
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Press any key to continue...
pause >nul
