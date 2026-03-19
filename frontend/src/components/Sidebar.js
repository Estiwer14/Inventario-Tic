import { Package, Upload, Download, Database, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function Sidebar({ onAddEquipo, onImport, onExport, onBackup }) {
  return (
    <aside className="w-64 border-r border-border bg-muted/30 flex flex-col" data-testid="sidebar">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-md flex items-center justify-center">
            <Package className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-tight">TIC Inventory</h2>
            <p className="text-xs text-muted-foreground">Sistema v1.0</p>
          </div>
        </div>
      </div>

      <Separator />

      <nav className="flex-1 p-4 space-y-2">
        <Button 
          onClick={onAddEquipo}
          className="w-full justify-start gap-3 font-medium"
          data-testid="add-equipo-btn"
        >
          <Plus className="w-4 h-4" />
          Agregar Equipo
        </Button>

        <div className="pt-4">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-3 mb-2">
            Operaciones
          </p>
          
          <Button 
            onClick={onImport}
            variant="ghost"
            className="w-full justify-start gap-3"
            data-testid="import-btn"
          >
            <Upload className="w-4 h-4" />
            Importar Excel
          </Button>

          <Button 
            onClick={onExport}
            variant="ghost"
            className="w-full justify-start gap-3"
            data-testid="export-btn"
          >
            <Download className="w-4 h-4" />
            Exportar Excel
          </Button>

          <Button 
            onClick={onBackup}
            variant="ghost"
            className="w-full justify-start gap-3"
            data-testid="backup-btn"
          >
            <Database className="w-4 h-4" />
            Crear Respaldo
          </Button>
        </div>
      </nav>

      <div className="p-4 border-t border-border">
        <div className="bg-background border border-border rounded-md p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Sistema Offline</p>
          <p className="text-xs text-muted-foreground">Funcionamiento local</p>
        </div>
      </div>
    </aside>
  );
}