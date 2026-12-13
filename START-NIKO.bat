@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this again. & pause & exit /b 1)
if not exist node_modules\.niko-ready (
  echo Installing, first time only. This needs internet and takes a few minutes.
  call npm ci || (echo Install failed. & pause & exit /b 1)
  echo ok> node_modules\.niko-ready
)
call npm run build || (echo Build failed. & pause & exit /b 1)
call npm start
if errorlevel 1 pause
