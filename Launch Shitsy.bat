@echo off
cd /d "%~dp0"
call node_modules\.bin\electron.cmd desktop.cjs
if errorlevel 1 pause