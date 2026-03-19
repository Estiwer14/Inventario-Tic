import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { useState, useMemo } from "react";

export default function Header({ searchTerm, onSearchChange, filters, onFilterChange, equipos }) {
  const [showFilters, setShowFilters] = useState(false);

  // Extract unique values for filters
  const uniqueValues = useMemo(() => {
    const tipos = [...new Set(equipos.map(e => e.tipo).filter(Boolean))];
    const estados = [...new Set(equipos.map(e => e.estado).filter(Boolean))];
    const ubicaciones = [...new Set(equipos.map(e => e.ubicacion).filter(Boolean))];
    return { tipos, estados, ubicaciones };
  }, [equipos]);

  const hasActiveFilters = filters.tipo || filters.estado || filters.ubicacion;

  const clearFilters = () => {
    onFilterChange({ tipo: "", estado: "", ubicacion: "" });
  };

  return (
    <header className="sticky top-0 h-16 border-b border-border bg-background/80 backdrop-blur-md z-10" data-testid="header">
      <div className="h-full px-8 flex items-center gap-4">
        <div className="flex-1 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar por serial, marca, modelo..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
              data-testid="search-input"
            />
          </div>

          <Popover open={showFilters} onOpenChange={setShowFilters}>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="gap-2"
                data-testid="filter-btn"
              >
                <Filter className="w-4 h-4" />
                Filtros
                {hasActiveFilters && (
                  <span className="ml-1 w-2 h-2 bg-accent rounded-full" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm">Filtros</h4>
                  {hasActiveFilters && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={clearFilters}
                      data-testid="clear-filters-btn"
                    >
                      Limpiar
                    </Button>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <Label className="text-xs font-bold uppercase tracking-widest">Tipo</Label>
                    <Select 
                      value={filters.tipo} 
                      onValueChange={(value) => onFilterChange({ ...filters, tipo: value })}
                    >
                      <SelectTrigger className="mt-1.5" data-testid="filter-tipo">
                        <SelectValue placeholder="Todos los tipos" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value=" ">Todos los tipos</SelectItem>
                        {uniqueValues.tipos.map(tipo => (
                          <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-xs font-bold uppercase tracking-widest">Estado</Label>
                    <Select 
                      value={filters.estado} 
                      onValueChange={(value) => onFilterChange({ ...filters, estado: value })}
                    >
                      <SelectTrigger className="mt-1.5" data-testid="filter-estado">
                        <SelectValue placeholder="Todos los estados" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value=" ">Todos los estados</SelectItem>
                        {uniqueValues.estados.map(estado => (
                          <SelectItem key={estado} value={estado}>{estado}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-xs font-bold uppercase tracking-widest">Ubicación</Label>
                    <Select 
                      value={filters.ubicacion} 
                      onValueChange={(value) => onFilterChange({ ...filters, ubicacion: value })}
                    >
                      <SelectTrigger className="mt-1.5" data-testid="filter-ubicacion">
                        <SelectValue placeholder="Todas las ubicaciones" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value=" ">Todas las ubicaciones</SelectItem>
                        {uniqueValues.ubicaciones.map(ubicacion => (
                          <SelectItem key={ubicacion} value={ubicacion}>{ubicacion}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
}