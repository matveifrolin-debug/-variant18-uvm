@echo off
setlocal
cd /d "%~dp0"
node --test tests/assembler.test.js
exit /b %errorlevel%
