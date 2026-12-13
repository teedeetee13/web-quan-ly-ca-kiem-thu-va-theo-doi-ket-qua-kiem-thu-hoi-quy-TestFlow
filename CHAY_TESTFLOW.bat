@echo off
cd /d "%~dp0"
echo Dang khoi dong TestFlow...
node start.mjs %*
if errorlevel 1 (
  echo.
  echo Co loi xay ra khi khoi dong TestFlow.
  pause
)
