import { Package, CheckCircle, AlertCircle, MapPin } from "lucide-react";

export default function StatsCards({ stats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="stats-cards">
      <div className="stat-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="stat-label">Total Equipos</p>
            <p className="stat-value" data-testid="stat-total">{stats.total}</p>
          </div>
          <Package className="w-8 h-8 text-primary" />
        </div>
      </div>

      <div className="stat-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="stat-label">Tipos</p>
            <p className="stat-value" data-testid="stat-tipos">{Object.keys(stats.por_tipo).length}</p>
          </div>
          <CheckCircle className="w-8 h-8 text-accent" />
        </div>
      </div>

      <div className="stat-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="stat-label">Estados</p>
            <p className="stat-value" data-testid="stat-estados">{Object.keys(stats.por_estado).length}</p>
          </div>
          <AlertCircle className="w-8 h-8 text-primary" />
        </div>
      </div>

      <div className="stat-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="stat-label">Ubicaciones</p>
            <p className="stat-value" data-testid="stat-ubicaciones">{Object.keys(stats.por_ubicacion).length}</p>
          </div>
          <MapPin className="w-8 h-8 text-accent" />
        </div>
      </div>
    </div>
  );
}