#!/bin/bash

echo "========================================"
echo "  Sistema de Inventario TIC"
echo "  Iniciando servicios..."
echo "========================================"
echo ""

# Colores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para limpiar procesos al salir
cleanup() {
    echo ""
    echo "Deteniendo servicios..."
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
        echo "Backend detenido"
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
        echo "Frontend detenido"
    fi
    exit 0
}

# Capturar Ctrl+C
trap cleanup INT TERM

echo -e "${BLUE}[1/2]${NC} Iniciando Backend (FastAPI)..."
cd backend
source venv/bin/activate
uvicorn server:app --host 0.0.0.0 --port 8001 --reload > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

echo -e "${BLUE}[*]${NC} Esperando 5 segundos para que el backend se inicie..."
sleep 5

echo -e "${BLUE}[2/2]${NC} Iniciando Frontend (React)..."
cd frontend
yarn start > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo ""
echo "========================================"
echo -e "  ${GREEN}Sistema iniciado correctamente!${NC}"
echo "========================================"
echo ""
echo "  Backend:  http://localhost:8001"
echo "  Frontend: http://localhost:3000"
echo ""
echo "  Backend PID:  $BACKEND_PID"
echo "  Frontend PID: $FRONTEND_PID"
echo ""
echo "  Logs:"
echo "  - Backend:  backend.log"
echo "  - Frontend: frontend.log"
echo ""
echo "  Presiona Ctrl+C para detener todos"
echo "  los servicios."
echo "========================================"

# Esperar indefinidamente
wait
