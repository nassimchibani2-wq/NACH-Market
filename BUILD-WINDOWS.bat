@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (echo Node.js 20 LTS is required.& pause & exit /b 1)
call npm install --no-audit --no-fund
if errorlevel 1 goto failed
call npm run dist
if errorlevel 1 goto failed
echo SUCCESS: Check the dist folder.
pause
exit /b 0
:failed
echo BUILD FAILED. Read the error above.
pause
exit /b 1
