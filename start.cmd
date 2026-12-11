@echo off
chcp 65001 >nul
cd /d "%~dp0"

if not exist "node_modules" (
  echo Первый запуск: устанавливаю зависимости...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo Не удалось установить зависимости. Проверьте, установлен ли Node.js.
    pause
    exit /b 1
  )
)

echo.
echo Запускаю Study Planner...
echo После появления адреса откройте его в браузере.
echo Чтобы остановить приложение, нажмите Ctrl+C.
echo.
call npm.cmd run dev
pause
