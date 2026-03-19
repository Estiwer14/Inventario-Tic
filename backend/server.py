from fastapi import FastAPI, APIRouter, HTTPException, Response
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import aiosqlite
import json
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
import shutil
import io

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# SQLite database path
DB_PATH = ROOT_DIR / 'inventory.db'
BACKUP_DIR = ROOT_DIR / 'backups'
BACKUP_DIR.mkdir(exist_ok=True)

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize database
async def init_db():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute('''
            CREATE TABLE IF NOT EXISTS equipos (
                id TEXT PRIMARY KEY,
                tipo TEXT NOT NULL,
                marca TEXT NOT NULL,
                modelo TEXT NOT NULL,
                serial TEXT NOT NULL UNIQUE,
                estado TEXT NOT NULL,
                ubicacion TEXT NOT NULL,
                campos_adicionales TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        ''')
        await db.commit()

# Models
class EquipoBase(BaseModel):
    tipo: str = Field(..., min_length=1)
    marca: str = Field(..., min_length=1)
    modelo: str = Field(..., min_length=1)
    serial: str = Field(..., min_length=1)
    estado: str = Field(..., min_length=1)
    ubicacion: str = Field(..., min_length=1)
    campos_adicionales: Optional[Dict[str, Any]] = None

    @field_validator('serial')
    @classmethod
    def validate_serial(cls, v):
        return v.strip().upper()

class EquipoCreate(EquipoBase):
    pass

class EquipoUpdate(EquipoBase):
    pass

class Equipo(EquipoBase):
    id: str
    created_at: str
    updated_at: str

class ImportResult(BaseModel):
    total: int
    importados: int
    rechazados: int
    duplicados: List[str]
    errores: List[str]

class BackupResult(BaseModel):
    success: bool
    filename: str
    timestamp: str

# Helper functions
def get_db():
    return aiosqlite.connect(DB_PATH)

async def check_serial_exists(serial: str, exclude_id: Optional[str] = None) -> bool:
    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        if exclude_id:
            cursor = await db.execute(
                'SELECT COUNT(*) FROM equipos WHERE serial = ? AND id != ?',
                (serial.strip().upper(), exclude_id)
            )
        else:
            cursor = await db.execute(
                'SELECT COUNT(*) FROM equipos WHERE serial = ?',
                (serial.strip().upper(),)
            )
        result = await cursor.fetchone()
        return result[0] > 0

# Routes
@api_router.get("/")
async def root():
    return {"message": "Sistema de Inventario TIC API"}

@api_router.get("/equipos", response_model=List[Equipo])
async def get_equipos(
    search: Optional[str] = None,
    tipo: Optional[str] = None,
    estado: Optional[str] = None,
    ubicacion: Optional[str] = None
):
    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        query = 'SELECT * FROM equipos WHERE 1=1'
        params = []
        
        if search:
            query += ' AND (serial LIKE ? OR marca LIKE ? OR modelo LIKE ? OR ubicacion LIKE ?)'
            search_param = f'%{search}%'
            params.extend([search_param, search_param, search_param, search_param])
        
        if tipo:
            query += ' AND tipo = ?'
            params.append(tipo)
        
        if estado:
            query += ' AND estado = ?'
            params.append(estado)
        
        if ubicacion:
            query += ' AND ubicacion = ?'
            params.append(ubicacion)
        
        query += ' ORDER BY created_at DESC'
        
        cursor = await db.execute(query, params)
        rows = await cursor.fetchall()
        
        equipos = []
        for row in rows:
            equipo_dict = dict(row)
            if equipo_dict['campos_adicionales']:
                equipo_dict['campos_adicionales'] = json.loads(equipo_dict['campos_adicionales'])
            equipos.append(Equipo(**equipo_dict))
        
        return equipos

@api_router.get("/equipos/{equipo_id}", response_model=Equipo)
async def get_equipo(equipo_id: str):
    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute('SELECT * FROM equipos WHERE id = ?', (equipo_id,))
        row = await cursor.fetchone()
        
        if not row:
            raise HTTPException(status_code=404, detail="Equipo no encontrado")
        
        equipo_dict = dict(row)
        if equipo_dict['campos_adicionales']:
            equipo_dict['campos_adicionales'] = json.loads(equipo_dict['campos_adicionales'])
        
        return Equipo(**equipo_dict)

@api_router.post("/equipos", response_model=Equipo)
async def create_equipo(equipo: EquipoCreate):
    # Check for duplicate serial
    if await check_serial_exists(equipo.serial):
        raise HTTPException(status_code=400, detail="El número de serie ya existe")
    
    equipo_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        campos_adicionales_json = json.dumps(equipo.campos_adicionales) if equipo.campos_adicionales else None
        
        await db.execute(
            '''INSERT INTO equipos 
               (id, tipo, marca, modelo, serial, estado, ubicacion, campos_adicionales, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
            (equipo_id, equipo.tipo, equipo.marca, equipo.modelo, equipo.serial.strip().upper(),
             equipo.estado, equipo.ubicacion, campos_adicionales_json, now, now)
        )
        await db.commit()
    
    return Equipo(
        id=equipo_id,
        tipo=equipo.tipo,
        marca=equipo.marca,
        modelo=equipo.modelo,
        serial=equipo.serial.strip().upper(),
        estado=equipo.estado,
        ubicacion=equipo.ubicacion,
        campos_adicionales=equipo.campos_adicionales,
        created_at=now,
        updated_at=now
    )

@api_router.put("/equipos/{equipo_id}", response_model=Equipo)
async def update_equipo(equipo_id: str, equipo: EquipoUpdate):
    # Check if equipo exists
    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute('SELECT * FROM equipos WHERE id = ?', (equipo_id,))
        existing = await cursor.fetchone()
        
        if not existing:
            raise HTTPException(status_code=404, detail="Equipo no encontrado")
    
    # Check for duplicate serial (excluding current equipo)
    if await check_serial_exists(equipo.serial, equipo_id):
        raise HTTPException(status_code=400, detail="El número de serie ya existe")
    
    now = datetime.now(timezone.utc).isoformat()
    campos_adicionales_json = json.dumps(equipo.campos_adicionales) if equipo.campos_adicionales else None
    
    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        await db.execute(
            '''UPDATE equipos 
               SET tipo=?, marca=?, modelo=?, serial=?, estado=?, ubicacion=?, 
                   campos_adicionales=?, updated_at=?
               WHERE id=?''',
            (equipo.tipo, equipo.marca, equipo.modelo, equipo.serial.strip().upper(),
             equipo.estado, equipo.ubicacion, campos_adicionales_json, now, equipo_id)
        )
        await db.commit()
    
    return Equipo(
        id=equipo_id,
        tipo=equipo.tipo,
        marca=equipo.marca,
        modelo=equipo.modelo,
        serial=equipo.serial.strip().upper(),
        estado=equipo.estado,
        ubicacion=equipo.ubicacion,
        campos_adicionales=equipo.campos_adicionales,
        created_at=dict(existing)['created_at'],
        updated_at=now
    )

@api_router.delete("/equipos/{equipo_id}")
async def delete_equipo(equipo_id: str):
    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute('SELECT * FROM equipos WHERE id = ?', (equipo_id,))
        existing = await cursor.fetchone()
        
        if not existing:
            raise HTTPException(status_code=404, detail="Equipo no encontrado")
        
        await db.execute('DELETE FROM equipos WHERE id = ?', (equipo_id,))
        await db.commit()
    
    return {"message": "Equipo eliminado exitosamente"}

@api_router.post("/equipos/check-serial")
async def check_serial(data: dict):
    serial = data.get('serial', '').strip().upper()
    exclude_id = data.get('exclude_id')
    
    if not serial:
        return {"exists": False}
    
    exists = await check_serial_exists(serial, exclude_id)
    return {"exists": exists}

@api_router.post("/equipos/import", response_model=ImportResult)
async def import_equipos(file_data: dict):
    try:
        # Parse base64 file data
        import base64
        file_content = base64.b64decode(file_data['content'])
        
        wb = load_workbook(filename=io.BytesIO(file_content))
        ws = wb.active
        
        total = 0
        importados = 0
        rechazados = 0
        duplicados = []
        errores = []
        
        # Skip header row
        for idx, row in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
            if not any(row):  # Skip empty rows
                continue
            
            total += 1
            
            try:
                # Expected columns: tipo, marca, modelo, serial, estado, ubicacion
                if len(row) < 6:
                    errores.append(f"Fila {idx}: Faltan columnas requeridas")
                    rechazados += 1
                    continue
                
                tipo, marca, modelo, serial, estado, ubicacion = row[:6]
                
                # Validate required fields
                if not all([tipo, marca, modelo, serial, estado, ubicacion]):
                    errores.append(f"Fila {idx}: Campos obligatorios vacíos")
                    rechazados += 1
                    continue
                
                serial = str(serial).strip().upper()
                
                # Check for duplicates
                if await check_serial_exists(serial):
                    duplicados.append(serial)
                    rechazados += 1
                    continue
                
                # Create equipo
                equipo_id = str(uuid.uuid4())
                now = datetime.now(timezone.utc).isoformat()
                
                # Parse additional fields if present
                campos_adicionales = {}
                if len(row) > 6:
                    for i, value in enumerate(row[6:], start=7):
                        if value:
                            campos_adicionales[f"campo_{i}"] = str(value)
                
                campos_adicionales_json = json.dumps(campos_adicionales) if campos_adicionales else None
                
                async with get_db() as db:
                    db.row_factory = aiosqlite.Row
                    await db.execute(
                        '''INSERT INTO equipos 
                           (id, tipo, marca, modelo, serial, estado, ubicacion, campos_adicionales, created_at, updated_at)
                           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                        (equipo_id, str(tipo), str(marca), str(modelo), serial,
                         str(estado), str(ubicacion), campos_adicionales_json, now, now)
                    )
                    await db.commit()
                
                importados += 1
                
            except Exception as e:
                errores.append(f"Fila {idx}: {str(e)}")
                rechazados += 1
        
        return ImportResult(
            total=total,
            importados=importados,
            rechazados=rechazados,
            duplicados=duplicados,
            errores=errores[:10]  # Limit to first 10 errors
        )
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error al procesar archivo: {str(e)}")

@api_router.get("/equipos/export/excel")
async def export_equipos():
    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute('SELECT * FROM equipos ORDER BY created_at DESC')
        rows = await cursor.fetchall()
        
        # Create workbook
        wb = Workbook()
        ws = wb.active
        ws.title = "Inventario Equipos"
        
        # Header style
        header_fill = PatternFill(start_color="4F46E5", end_color="4F46E5", fill_type="solid")
        header_font = Font(bold=True, color="FFFFFF")
        
        # Headers
        headers = ['ID', 'Tipo', 'Marca', 'Modelo', 'Serial', 'Estado', 'Ubicación', 'Fecha Creación', 'Última Actualización']
        for col, header in enumerate(headers, start=1):
            cell = ws.cell(row=1, column=col, value=header)
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal='center', vertical='center')
        
        # Data
        for row_idx, row in enumerate(rows, start=2):
            row_dict = dict(row)
            ws.cell(row=row_idx, column=1, value=row_dict['id'])
            ws.cell(row=row_idx, column=2, value=row_dict['tipo'])
            ws.cell(row=row_idx, column=3, value=row_dict['marca'])
            ws.cell(row=row_idx, column=4, value=row_dict['modelo'])
            ws.cell(row=row_idx, column=5, value=row_dict['serial'])
            ws.cell(row=row_idx, column=6, value=row_dict['estado'])
            ws.cell(row=row_idx, column=7, value=row_dict['ubicacion'])
            ws.cell(row=row_idx, column=8, value=row_dict['created_at'])
            ws.cell(row=row_idx, column=9, value=row_dict['updated_at'])
        
        # Adjust column widths
        for col in ws.columns:
            max_length = 0
            column = col[0].column_letter
            for cell in col:
                try:
                    if len(str(cell.value)) > max_length:
                        max_length = len(cell.value)
                except:
                    pass
            adjusted_width = min(max_length + 2, 50)
            ws.column_dimensions[column].width = adjusted_width
        
        # Save to bytes
        output = io.BytesIO()
        wb.save(output)
        output.seek(0)
        
        filename = f"inventario_equipos_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
        
        return Response(
            content=output.getvalue(),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )

@api_router.post("/backup", response_model=BackupResult)
async def create_backup():
    try:
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        backup_filename = f"inventory_backup_{timestamp}.db"
        backup_path = BACKUP_DIR / backup_filename
        
        # Copy database file
        shutil.copy2(DB_PATH, backup_path)
        
        return BackupResult(
            success=True,
            filename=backup_filename,
            timestamp=timestamp
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al crear respaldo: {str(e)}")

@api_router.get("/stats")
async def get_stats():
    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        # Total equipos
        cursor = await db.execute('SELECT COUNT(*) FROM equipos')
        total = (await cursor.fetchone())[0]
        
        # Por tipo
        cursor = await db.execute('SELECT tipo, COUNT(*) as count FROM equipos GROUP BY tipo')
        por_tipo = {row[0]: row[1] for row in await cursor.fetchall()}
        
        # Por estado
        cursor = await db.execute('SELECT estado, COUNT(*) as count FROM equipos GROUP BY estado')
        por_estado = {row[0]: row[1] for row in await cursor.fetchall()}
        
        # Por ubicación
        cursor = await db.execute('SELECT ubicacion, COUNT(*) as count FROM equipos GROUP BY ubicacion')
        por_ubicacion = {row[0]: row[1] for row in await cursor.fetchall()}
        
        return {
            'total': total,
            'por_tipo': por_tipo,
            'por_estado': por_estado,
            'por_ubicacion': por_ubicacion
        }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    await init_db()
    logger.info("Base de datos inicializada")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Aplicación cerrada")