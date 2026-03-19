# 🚀 INICIO RÁPIDO - Sistema de Inventario TIC

## Para Windows:

1. Instala los requisitos:
   - Python 3.11+ desde https://www.python.org/downloads/
   - Node.js 18+ desde https://nodejs.org/
   - Ejecuta en CMD: `npm install -g yarn`

2. Abre PowerShell o CMD en la carpeta del proyecto

3. Configura el backend:
   ```
   cd backend
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   cd ..
   ```

4. Configura el frontend:
   ```
   cd frontend
   yarn install
   cd ..
   ```

5. Ejecuta el sistema:
   - Doble click en `iniciar.bat`
   - O ejecuta: `iniciar.bat`

6. Abre tu navegador en: http://localhost:3000

---

## Para Linux/Mac:

1. Instala los requisitos:
   ```bash
   # Verifica Python
   python3 --version  # Debe ser 3.11+
   
   # Verifica Node.js
   node --version     # Debe ser v18+
   
   # Instala Yarn
   npm install -g yarn
   ```

2. Abre la terminal en la carpeta del proyecto

3. Configura el backend:
   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   cd ..
   ```

4. Configura el frontend:
   ```bash
   cd frontend
   yarn install
   cd ..
   ```

5. Ejecuta el sistema:
   ```bash
   ./iniciar.sh
   ```

6. Abre tu navegador en: http://localhost:3000

---

## ⚡ Ejecución Manual (Si los scripts no funcionan)

**Terminal 1 - Backend:**
```bash
cd backend
# Windows: venv\Scripts\activate
# Linux/Mac: source venv/bin/activate
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
yarn start
```

---

## 📚 Documentación Completa

Para más detalles, lee el archivo `README.md`

---

## ❓ Problemas Comunes

### "python no reconocido" (Windows)
- Reinstala Python y marca "Add Python to PATH"

### "venv/Scripts/activate no funciona" (Windows)
- Ejecuta en PowerShell: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

### "Permission denied" (Linux/Mac)
- Ejecuta: `chmod +x iniciar.sh`

### El backend no inicia
- Verifica que instalaste todas las dependencias: `pip install -r requirements.txt`

### El frontend no inicia
- Borra node_modules: `rm -rf frontend/node_modules`
- Reinstala: `cd frontend && yarn install`

---

**¿Necesitas ayuda? Consulta README.md para documentación completa**
