@echo off
cd /d "%~dp0"
where python >nul 2>nul && (python publish.py) || (py publish.py)
echo.
pause
