import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import EquiposTable from "@/components/EquiposTable";
import StatsCards from "@/components/StatsCards";
import AddEquipoDialog from "@/components/AddEquipoDialog";
import EditEquipoDialog from "@/components/EditEquipoDialog";
import ImportDialog from "@/components/ImportDialog";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard() {
  const [equipos, setEquipos] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    tipo: "",
    estado: "",
    ubicacion: ""
  });
  
  // Dialog states
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedEquipo, setSelectedEquipo] = useState(null);

  useEffect(() => {
    fetchEquipos();
    fetchStats();
  }, []);

  const fetchEquipos = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filters.tipo) params.append('tipo', filters.tipo);
      if (filters.estado) params.append('estado', filters.estado);
      if (filters.ubicacion) params.append('ubicacion', filters.ubicacion);
      
      const response = await axios.get(`${API}/equipos?${params.toString()}`);
      setEquipos(response.data);
    } catch (error) {
      console.error('Error al cargar equipos:', error);
      toast.error('Error al cargar el inventario');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchEquipos();
    }, 300);
    return () => clearTimeout(debounce);
  }, [searchTerm, filters]);

  const handleAddEquipo = () => {
    setShowAddDialog(true);
  };

  const handleEditEquipo = (equipo) => {
    setSelectedEquipo(equipo);
    setShowEditDialog(true);
  };

  const handleDeleteEquipo = (equipo) => {
    setSelectedEquipo(equipo);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    try {
      await axios.delete(`${API}/equipos/${selectedEquipo.id}`);
      toast.success('Equipo eliminado exitosamente');
      fetchEquipos();
      fetchStats();
      setShowDeleteDialog(false);
      setSelectedEquipo(null);
    } catch (error) {
      console.error('Error al eliminar equipo:', error);
      toast.error('Error al eliminar el equipo');
    }
  };

  const handleExport = async () => {
    try {
      toast.info('Generando archivo Excel...');
      const response = await axios.get(`${API}/equipos/export/excel`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `inventario_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Inventario exportado exitosamente');
    } catch (error) {
      console.error('Error al exportar:', error);
      toast.error('Error al exportar el inventario');
    }
  };

  const handleBackup = async () => {
    try {
      toast.info('Creando respaldo...');
      const response = await axios.post(`${API}/backup`);
      toast.success(`Respaldo creado: ${response.data.filename}`);
    } catch (error) {
      console.error('Error al crear respaldo:', error);
      toast.error('Error al crear el respaldo');
    }
  };

  const handleImport = () => {
    setShowImportDialog(true);
  };

  const onSuccess = () => {
    fetchEquipos();
    fetchStats();
  };

  return (
    <>
      <Sidebar 
        onAddEquipo={handleAddEquipo}
        onImport={handleImport}
        onExport={handleExport}
        onBackup={handleBackup}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          searchTerm={searchTerm}
          onSearchChange={handleSearch}
          filters={filters}
          onFilterChange={setFilters}
          equipos={equipos}
        />
        
        <main className="flex-1 overflow-y-auto bg-background p-8">
          <div className="max-w-[1600px] mx-auto space-y-8">
            <div>
              <h1 className="text-4xl font-bold tracking-tight" data-testid="dashboard-title">Inventario de Equipos TIC</h1>
              <p className="text-muted-foreground mt-2">Sistema de gestión y control de equipos tecnológicos</p>
            </div>
            
            {stats && <StatsCards stats={stats} />}
            
            <EquiposTable 
              equipos={equipos}
              loading={loading}
              onEdit={handleEditEquipo}
              onDelete={handleDeleteEquipo}
            />
          </div>
        </main>
      </div>

      <AddEquipoDialog 
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onSuccess={onSuccess}
      />

      <EditEquipoDialog 
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        equipo={selectedEquipo}
        onSuccess={onSuccess}
      />

      <ImportDialog 
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
        onSuccess={onSuccess}
      />

      <DeleteConfirmDialog 
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        equipo={selectedEquipo}
        onConfirm={confirmDelete}
      />
    </>
  );
}