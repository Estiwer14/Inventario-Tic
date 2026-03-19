# Sistema de Inventario Digital de Equipos TIC

Sistema completo de gestión de inventario de equipos tecnológicos con funcionalidad offline. Aplicación web local construida con React + FastAPI + SQLite.

## 📋 Características

- ✅ Gestión completa de equipos (CRUD)
- ✅ Validación de números de serie duplicados
- ✅ Búsqueda y filtros en tiempo real
- ✅ Importación masiva desde Excel
- ✅ Exportación a Excel
- ✅ Respaldo manual de base de datos
- ✅ Campos personalizables por equipo
- ✅ Dashboard con estadísticas
- ✅ Funcionamiento 100% offline

## 🛠️ Requisitos Previos

Antes de instalar, asegúrate de tener instalado:

- **Python 3.11 o superior** - [Descargar Python](https://www.python.org/downloads/)
- **Node.js 18 o superior** - [Descargar Node.js](https://nodejs.org/)
- **Yarn** - Se instala después de Node.js con: `npm install -g yarn`

### Verificar instalación:

```bash
python --version    # Debe mostrar Python 3.11+
node --version      # Debe mostrar v18+
yarn --version      # Debe mostrar versión de Yarn
```

## 📦 Instalación

### 1. Clonar o descargar el proyecto

Descarga el proyecto y descomprímelo en tu carpeta deseada, o si usas Git:

```bash
git clone <url-del-repositorio>
cd <nombre-del-proyecto>
```

### 2. Configurar Backend (Python)

```bash
# Navegar a la carpeta backend
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# En Windows:
venv\Scripts\activate
# En Linux/Mac:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt
```

### 3. Configurar Frontend (React)

```bash
# Navegar a la carpeta frontend (desde la raíz del proyecto)
cd frontend

# Instalar dependencias
yarn install
```

## ⚙️ Configuración

### Backend (.env)

El archivo `backend/.env` ya está preconfigurado, pero puedes modificarlo si lo necesitas:

```env
# backend/.env
MONGO_URL="mongodb://localhost:27017"  # No usado (SQLite es la BD)
DB_NAME="test_database"                # No usado (SQLite es la BD)
CORS_ORIGINS="*"
```

**Nota:** Este sistema usa SQLite, por lo que no necesitas MongoDB. La base de datos se crea automáticamente en `backend/inventory.db`

### Frontend (.env)

El archivo `frontend/.env` debe configurarse:

```env
# frontend/.env
REACT_APP_BACKEND_URL=http://localhost:8001
```

**Importante:** Si cambias el puerto del backend, actualiza esta URL.

## 🚀 Ejecución

### Opción 1: Ejecutar manualmente (Desarrollo)

Necesitarás **dos terminales** abiertas:

**Terminal 1 - Backend:**
```bash
cd backend
# Activar entorno virtual si no está activo
# Windows: venv\Scripts\activate
# Linux/Mac: source venv/bin/activate

# Ejecutar servidor
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
yarn start
```

La aplicación se abrirá automáticamente en `http://localhost:3000`

### Opción 2: Script de inicio rápido (Recomendado)

**Windows - Crear `iniciar.bat`:**
```batch
@echo off
echo Iniciando Sistema de Inventario TIC...

start "Backend" cmd /k "cd backend && venv\Scripts\activate && uvicorn server:app --host 0.0.0.0 --port 8001 --reload"

timeout /t 5 /nobreak

start "Frontend" cmd /k "cd frontend && yarn start"

echo Sistema iniciado. Presiona cualquier tecla para cerrar esta ventana.
pause
```

**Linux/Mac - Crear `iniciar.sh`:**
```bash
#!/bin/bash
echo "Iniciando Sistema de Inventario TIC..."

# Iniciar backend en segundo plano
cd backend
source venv/bin/activate
uvicorn server:app --host 0.0.0.0 --port 8001 --reload &
BACKEND_PID=$!

# Esperar 5 segundos
sleep 5

# Iniciar frontend
cd ../frontend
yarn start &
FRONTEND_PID=$!

echo "Sistema iniciado!"
echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo "Presiona Ctrl+C para detener"

# Esperar a que se detengan
wait
```

Dar permisos de ejecución (Linux/Mac):
```bash
chmod +x iniciar.sh
./iniciar.sh
```

## 📖 Uso del Sistema

### 1. Agregar Equipos

1. Click en el botón **"Agregar Equipo"** en el sidebar
2. Completa los campos obligatorios:
   - Tipo (ej: Computadora, Impresora, Monitor)
   - Marca
   - Modelo
   - Número de Serie (debe ser único)
   - Estado (ej: Operativo, Mantenimiento, Dañado)
   - Ubicación
3. (Opcional) Agrega campos personalizados con el botón **"+ Agregar Campo"**
4. Click en **"Guardar Equipo"**

### 2. Buscar y Filtrar

- **Búsqueda:** Escribe en la barra de búsqueda para buscar por serial, marca, modelo o ubicación
- **Filtros:** Click en el botón "Filtros" para filtrar por tipo, estado o ubicación específicos

### 3. Editar/Eliminar Equipos

- **Editar:** Click en el ícono de lápiz en la columna "Acciones"
- **Eliminar:** Click en el ícono de basura y confirma la eliminación

### 4. Importar desde Excel

1. Click en **"Importar Excel"** en el sidebar
2. Descarga la plantilla de ejemplo si es tu primera vez
3. Completa la plantilla con tus equipos
4. Arrastra o selecciona el archivo
5. Revisa la vista previa y click en **"Importar Equipos"**

**Formato del Excel:**
- Columnas requeridas: `tipo`, `marca`, `modelo`, `serial`, `estado`, `ubicacion`
- Primera fila debe contener los encabezados
- Los seriales duplicados serán rechazados automáticamente

### 5. Exportar a Excel

1. Click en **"Exportar Excel"** en el sidebar
2. El archivo se descargará automáticamente con todos los equipos del inventario

### 6. Crear Respaldo

1. Click en **"Crear Respaldo"** en el sidebar
2. Se creará una copia de la base de datos en `backend/backups/`
3. Nombre del archivo: `inventory_backup_YYYYMMDD_HHMMSS.db`

**Restaurar un respaldo:**
- Copia el archivo `.db` del respaldo deseado
- Reemplaza el archivo `backend/inventory.db`
- Reinicia el backend

## 📁 Estructura del Proyecto

```
proyecto/
├── backend/
│   ├── server.py              # API FastAPI principal
│   ├── requirements.txt       # Dependencias Python
│   ├── .env                   # Variables de entorno
│   ├── inventory.db           # Base de datos SQLite (se crea automáticamente)
│   └── backups/               # Carpeta de respaldos (se crea automáticamente)
│
├── frontend/
│   ├── public/                # Archivos públicos
│   ├── src/
│   │   ├── components/        # Componentes React
│   │   │   ├── Sidebar.js
│   │   │   ├── Header.js
│   │   │   ├── EquiposTable.js
│   │   │   ├── StatsCards.js
│   │   │   ├── AddEquipoDialog.js
│   │   │   ├── EditEquipoDialog.js
│   │   │   ├── ImportDialog.js
│   │   │   └── DeleteConfirmDialog.js
│   │   ├── pages/
│   │   │   └── Dashboard.js   # Página principal
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json           # Dependencias Node.js
│   └── .env                   # Variables de entorno
│
└── README.md                  # Este archivo
```

## 🔧 Solución de Problemas

### El backend no inicia

**Error: `ModuleNotFoundError`**
```bash
# Asegúrate de tener el entorno virtual activado
cd backend
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Reinstala dependencias
pip install -r requirements.txt
```

**Error: Puerto 8001 ya en uso**
```bash
# Windows - Liberar puerto:
netstat -ano | findstr :8001
taskkill /PID <PID> /F

# Linux/Mac - Liberar puerto:
lsof -ti:8001 | xargs kill -9
```

### El frontend no inicia

**Error: `yarn: command not found`**
```bash
npm install -g yarn
```

**Error: Dependencias faltantes**
```bash
cd frontend
rm -rf node_modules
yarn install
```

### La aplicación no se conecta al backend

1. Verifica que el backend esté corriendo en `http://localhost:8001`
2. Prueba acceder a `http://localhost:8001/api/` en tu navegador
3. Verifica el archivo `frontend/.env` que tenga:
   ```
   REACT_APP_BACKEND_URL=http://localhost:8001
   ```

### Los cambios en el código no se reflejan

**Backend:**
- Asegúrate de usar `--reload` al iniciar uvicorn
- Reinicia el servidor manualmente

**Frontend:**
- React tiene hot-reload automático
- Si no funciona, presiona `Ctrl+C` y ejecuta `yarn start` de nuevo

### Base de datos corrupta

```bash
# Restaurar desde respaldo
cd backend
cp backups/inventory_backup_YYYYMMDD_HHMMSS.db inventory.db

# O crear nueva base de datos (perderás datos)
rm inventory.db
# Reinicia el backend y se creará automáticamente
```

## 🌐 Acceso desde Otros Dispositivos en la Red Local

Para acceder desde otros dispositivos (tablets, teléfonos) en tu red:

1. Obtén tu IP local:
   ```bash
   # Windows:
   ipconfig
   # Linux/Mac:
   ifconfig
   ```
   Busca algo como `192.168.1.XXX`

2. Modifica el backend para escuchar en todas las interfaces (ya configurado por defecto):
   ```bash
   uvicorn server:app --host 0.0.0.0 --port 8001
   ```

3. Actualiza `frontend/.env`:
   ```env
   REACT_APP_BACKEND_URL=http://192.168.1.XXX:8001
   ```

4. Accede desde otro dispositivo: `http://192.168.1.XXX:3000`

## 📊 Información Adicional

### Tecnologías Utilizadas

- **Backend:**
  - FastAPI - Framework web moderno y rápido
  - SQLite - Base de datos ligera y portátil
  - aiosqlite - Driver async para SQLite
  - openpyxl - Manejo de archivos Excel

- **Frontend:**
  - React 19 - Biblioteca UI
  - Shadcn/UI - Componentes UI modernos
  - XLSX - Librería para leer/escribir Excel
  - Axios - Cliente HTTP
  - Sonner - Sistema de notificaciones toast

### Recomendaciones de Uso

1. **Respaldos regulares:** Crea respaldos semanalmente usando el botón en el sidebar
2. **Ubicación de respaldos:** Copia la carpeta `backend/backups/` a un disco externo o nube periódicamente
3. **Exportación mensual:** Exporta a Excel mensualmente para archivos administrativos
4. **Validación de datos:** El sistema valida automáticamente duplicados, pero revisa la calidad de los datos importados

### Limitaciones Conocidas

- Sistema de usuario único (no tiene autenticación)
- Base de datos SQLite (ideal para equipos únicos, no recomendado para acceso simultáneo masivo)
- Requiere que backend y frontend estén corriendo para funcionar

## 📞 Soporte

Si encuentras problemas:

1. Revisa la sección "Solución de Problemas"
2. Verifica los logs de la consola (tanto backend como frontend)
3. Asegúrate de tener las versiones correctas de Python y Node.js

## 📝 Licencia

Este sistema fue desarrollado para uso institucional en la gestión de equipos TIC.

---

**¡Sistema listo para usar! 🚀**

Cualquier duda, consulta la documentación o revisa los comentarios en el código fuente.
