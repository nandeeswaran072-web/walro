@echo off
title WALRO 2.0 - Platform Launcher
color 0B
echo ======================================================================
echo                 WALRO 2.0 - PLATFORM STARTUP SCRIPT                   
echo ======================================================================
echo.

echo [1/3] Starting WALRO Admin Portal on port 3000...
start "WALRO Admin (Port 3000)" cmd /c "cd /d F:\WALRO\walro_admin && npm run start"

timeout /t 2 /nobreak >nul

echo [2/3] Starting WALRO Customer Website on port 3001...
start "WALRO Web Platform (Port 3001)" cmd /c "cd /d F:\WALRO WEBSITE && npm run start"

timeout /t 3 /nobreak >nul

echo [3/3] Opening WALRO 2.0 Website in default browser...
start http://localhost:3001

echo.
echo ======================================================================
echo WALRO 2.0 is now running:
echo   - Web Platform:  http://localhost:3001
echo   - Admin Portal:  http://localhost:3000
echo ======================================================================
echo Keep the terminal windows open while testing.
pause
