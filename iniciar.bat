@echo off
echo ========================================
echo   Sistema de Inventario TIC
echo   Iniciando servicios...
echo ========================================
echo.

echo [1/2] Iniciando Backend (FastAPI)...
start "Backend - Inventario TIC" cmd /k "cd backend && venv\Scripts\activate && uvicorn server:app --host 0.0.0.0 --port 8001 --reload"

echo [*] Esperando 5 segundos para que el backend se inicie...
timeout /t 5 /nobreak > nul

echo [2/2] Iniciando Frontend (React)...
start "Frontend - Inventario TIC" cmd /k "cd frontend && yarn start"

echo.
echo ========================================
echo   Sistema iniciado correctamente!
echo ========================================
echo.
echo   Backend:  http://localhost:8001
echo   Frontend: http://localhost:3000
echo.
echo   La aplicacion se abrira automaticamente
echo   en tu navegador.
echo.
echo   Presiona cualquier tecla para cerrar
echo   esta ventana (los servicios seguiran
echo   ejecutandose en las otras ventanas).
echo ========================================
pause > nul
