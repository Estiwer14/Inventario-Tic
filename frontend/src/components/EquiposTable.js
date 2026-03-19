import { Edit, Trash2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";

function getEstadoBadgeClass(estado) {
  const estadoLower = estado?.toLowerCase() || '';
  if (estadoLower.includes('operativo') || estadoLower.includes('funcionando') || estadoLower.includes('activo')) {
    return 'badge-operational';
  }
  if (estadoLower.includes('mantenimiento') || estadoLower.includes('reparación')) {
    return 'badge-maintenance';
  }
  if (estadoLower.includes('dañado') || estadoLower.includes('roto') || estadoLower.includes('inactivo')) {
    return 'badge-broken';
  }
  return 'badge-default';
}

export default function EquiposTable({ equipos, loading, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="table-container" data-testid="equipos-table-loading">
        <div className="p-8 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-12" />
          ))}
        </div>
      </div>
    );
  }

  if (equipos.length === 0) {
    return (
      <div className="table-container" data-testid="equipos-table-empty">
        <div className="empty-state">
          <Package className="empty-state-icon" />
          <h3 className="text-lg font-semibold mb-2">No hay equipos registrados</h3>
          <p className="text-sm">Comienza agregando tu primer equipo al inventario</p>
        </div>
      </div>
    );
  }

  return (
    <div className="table-container" data-testid="equipos-table">
      <table>
        <thead>
          <tr>
            <th>Serial</th>
            <th>Tipo</th>
            <th>Marca</th>
            <th>Modelo</th>
            <th>Estado</th>
            <th>Ubicación</th>
            <th className="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {equipos.map((equipo) => (
            <tr key={equipo.id} data-testid={`equipo-row-${equipo.id}`}>
              <td>
                <span className="data-text font-semibold">{equipo.serial}</span>
              </td>
              <td>{equipo.tipo}</td>
              <td>{equipo.marca}</td>
              <td>{equipo.modelo}</td>
              <td>
                <span className={`badge ${getEstadoBadgeClass(equipo.estado)}`}>
                  {equipo.estado}
                </span>
              </td>
              <td>{equipo.ubicacion}</td>
              <td>
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(equipo)}
                    data-testid={`edit-equipo-${equipo.id}`}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(equipo)}
                    data-testid={`delete-equipo-${equipo.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}