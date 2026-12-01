@echo off
setlocal
cd /d "%~dp0"
node --test tests/assembler.test.js tests/interpreter.test.js
if errorlevel 1 exit /b 1
if not exist out mkdir out
node src/assembler.js tests/specification.json out/specification.bin --fields
if errorlevel 1 exit /b 1
node src/assembler.js tests/specification.json out/specification.bin --test
if errorlevel 1 exit /b 1
node src/assembler.js tests/copy.json out/copy.bin
if errorlevel 1 exit /b 1
node src/interpreter.js out/copy.bin out/dump.json 110 112 --input tests/input-data.json
if errorlevel 1 exit /b 1
type out\dump.json
