import { useState, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, FileSpreadsheet, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import * as XLSX from 'xlsx';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ImportDialog({ open, onOpenChange, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState([]);
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.xlsx') && !selectedFile.name.endsWith('.xls')) {
        toast.error('Por favor selecciona un archivo Excel (.xlsx o .xls)');
        return;
      }
      setFile(selectedFile);
      previewFile(selectedFile);
      setImportResult(null);
    }
  };

  const previewFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        
        // Take first 6 rows for preview (including header)
        setPreview(jsonData.slice(0, 6));
      } catch (error) {
        console.error('Error al previsualizar archivo:', error);
        toast.error('Error al leer el archivo');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImport = async () => {
    if (!file) {
      toast.error('Por favor selecciona un archivo');
      return;
    }

    setLoading(true);
    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const base64 = btoa(
            new Uint8Array(e.target.result).reduce(
              (data, byte) => data + String.fromCharCode(byte),
              ''
            )
          );

          const response = await axios.post(`${API}/equipos/import`, {
            content: base64,
            filename: file.name
          });

          setImportResult(response.data);
          
          if (response.data.importados > 0) {
            toast.success(`Se importaron ${response.data.importados} equipos exitosamente`);
            onSuccess();
          }
          
          if (response.data.rechazados > 0) {
            toast.warning(`${response.data.rechazados} registros fueron rechazados`);
          }
        } catch (error) {
          console.error('Error al importar:', error);
          toast.error(error.response?.data?.detail || 'Error al importar el archivo');
        } finally {
          setLoading(false);
        }
      };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error('Error al procesar archivo:', error);
      toast.error('Error al procesar el archivo');
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setPreview([]);
    setImportResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onOpenChange(false);
  };

  const downloadTemplate = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ['tipo', 'marca', 'modelo', 'serial', 'estado', 'ubicacion'],
      ['Computadora', 'Dell', 'Latitude 5420', 'SN123456', 'Operativo', 'Oficina 201'],
      ['Impresora', 'HP', 'LaserJet Pro', 'SN789012', 'Mantenimiento', 'Sala de impresión'],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Equipos');
    XLSX.writeFile(wb, 'plantilla_inventario.xlsx');
    toast.success('Plantilla descargada');
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="import-dialog">
        <DialogHeader>
          <DialogTitle className="text-2xl">Importar Equipos desde Excel</DialogTitle>
          <DialogDescription>
            Carga un archivo Excel con los datos de los equipos. El archivo debe tener las columnas: tipo, marca, modelo, serial, estado, ubicacion.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Template Download */}
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium text-sm">Plantilla de Excel</p>
                <p className="text-xs text-muted-foreground">Descarga la plantilla con el formato correcto</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadTemplate}
              data-testid="download-template-btn"
            >
              Descargar Plantilla
            </Button>
          </div>

          {/* File Upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
              data-testid="file-input"
            />
            <label htmlFor="file-upload">
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors">
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="font-medium mb-1">
                  {file ? file.name : 'Click para seleccionar un archivo Excel'}
                </p>
                <p className="text-sm text-muted-foreground">
                  Formatos soportados: .xlsx, .xls
                </p>
              </div>
            </label>
          </div>

          {/* Preview */}
          {preview.length > 0 && !importResult && (
            <div>
              <h4 className="font-semibold mb-2">Vista Previa (Primeras 5 filas)</h4>
              <div className="border border-border rounded-lg overflow-x-auto">
                <table className="w-full text-sm">
                  <tbody>
                    {preview.map((row, i) => (
                      <tr key={i} className={i === 0 ? 'bg-muted' : 'hover:bg-muted/30'}>
                        {row.map((cell, j) => (
                          <td key={j} className="px-3 py-2 border-b border-border">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Import Result */}
          {importResult && (
            <div className="space-y-4">
              <h4 className="font-semibold">Resultado de Importación</h4>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="stat-card">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <p className="stat-label">Importados</p>
                  </div>
                  <p className="stat-value text-green-600">{importResult.importados}</p>
                </div>

                <div className="stat-card">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <p className="stat-label">Rechazados</p>
                  </div>
                  <p className="stat-value text-red-600">{importResult.rechazados}</p>
                </div>

                <div className="stat-card">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-primary" />
                    <p className="stat-label">Total</p>
                  </div>
                  <p className="stat-value">{importResult.total}</p>
                </div>
              </div>

              {importResult.duplicados.length > 0 && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="font-medium text-sm mb-2">Seriales Duplicados:</p>
                  <div className="text-xs space-y-1">
                    {importResult.duplicados.slice(0, 5).map((serial, i) => (
                      <p key={i} className="data-text">{serial}</p>
                    ))}
                    {importResult.duplicados.length > 5 && (
                      <p className="text-muted-foreground">...y {importResult.duplicados.length - 5} más</p>
                    )}
                  </div>
                </div>
              )}

              {importResult.errores.length > 0 && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="font-medium text-sm mb-2">Errores:</p>
                  <div className="text-xs space-y-1">
                    {importResult.errores.map((error, i) => (
                      <p key={i}>{error}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            data-testid="import-close-btn"
          >
            {importResult ? 'Cerrar' : 'Cancelar'}
          </Button>
          {!importResult && (
            <Button
              onClick={handleImport}
              disabled={!file || loading}
              data-testid="import-submit-btn"
            >
              {loading ? 'Importando...' : 'Importar Equipos'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}