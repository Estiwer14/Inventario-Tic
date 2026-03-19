import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, X } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function AddEquipoDialog({ open, onOpenChange, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tipo: "",
    marca: "",
    modelo: "",
    serial: "",
    estado: "",
    ubicacion: "",
  });
  const [camposAdicionales, setCamposAdicionales] = useState([]);
  const [serialError, setSerialError] = useState("");
  const [checkingSerial, setCheckingSerial] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === "serial") {
      checkSerial(value);
    }
  };

  const checkSerial = async (serial) => {
    if (!serial || serial.trim() === "") {
      setSerialError("");
      return;
    }

    setCheckingSerial(true);
    try {
      const response = await axios.post(`${API}/equipos/check-serial`, { serial });
      if (response.data.exists) {
        setSerialError("Este número de serie ya está registrado");
      } else {
        setSerialError("");
      }
    } catch (error) {
      console.error('Error al verificar serial:', error);
    } finally {
      setCheckingSerial(false);
    }
  };

  const agregarCampo = () => {
    setCamposAdicionales([...camposAdicionales, { nombre: "", valor: "" }]);
  };

  const eliminarCampo = (index) => {
    setCamposAdicionales(camposAdicionales.filter((_, i) => i !== index));
  };

  const actualizarCampo = (index, field, value) => {
    const nuevos = [...camposAdicionales];
    nuevos[index][field] = value;
    setCamposAdicionales(nuevos);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (serialError) {
      toast.error("No se puede guardar: número de serie duplicado");
      return;
    }

    // Validate required fields
    if (!formData.tipo || !formData.marca || !formData.modelo || !formData.serial || !formData.estado || !formData.ubicacion) {
      toast.error("Por favor completa todos los campos obligatorios");
      return;
    }

    setLoading(true);
    try {
      // Prepare additional fields
      const campos_adicionales = {};
      camposAdicionales.forEach((campo, index) => {
        if (campo.nombre && campo.valor) {
          campos_adicionales[campo.nombre] = campo.valor;
        }
      });

      const payload = {
        ...formData,
        campos_adicionales: Object.keys(campos_adicionales).length > 0 ? campos_adicionales : null
      };

      await axios.post(`${API}/equipos`, payload);
      toast.success('Equipo agregado exitosamente');
      
      // Reset form
      setFormData({
        tipo: "",
        marca: "",
        modelo: "",
        serial: "",
        estado: "",
        ubicacion: "",
      });
      setCamposAdicionales([]);
      setSerialError("");
      
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error('Error al agregar equipo:', error);
      toast.error(error.response?.data?.detail || 'Error al agregar el equipo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="add-equipo-dialog">
        <DialogHeader>
          <DialogTitle className="text-2xl">Agregar Nuevo Equipo</DialogTitle>
          <DialogDescription>
            Completa la información del equipo. Los campos marcados son obligatorios.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-bold uppercase tracking-widest">Tipo *</Label>
              <Input
                name="tipo"
                value={formData.tipo}
                onChange={handleInputChange}
                placeholder="Ej: Computadora, Impresora"
                className="mt-1.5"
                required
                data-testid="input-tipo"
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-widest">Marca *</Label>
              <Input
                name="marca"
                value={formData.marca}
                onChange={handleInputChange}
                placeholder="Ej: Dell, HP"
                className="mt-1.5"
                required
                data-testid="input-marca"
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-widest">Modelo *</Label>
              <Input
                name="modelo"
                value={formData.modelo}
                onChange={handleInputChange}
                placeholder="Ej: Latitude 5420"
                className="mt-1.5"
                required
                data-testid="input-modelo"
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-widest">Número de Serie *</Label>
              <Input
                name="serial"
                value={formData.serial}
                onChange={handleInputChange}
                placeholder="Ej: SN123456789"
                className={`mt-1.5 ${serialError ? 'border-destructive' : ''}`}
                required
                data-testid="input-serial"
              />
              {checkingSerial && <p className="text-xs text-muted-foreground mt-1">Verificando...</p>}
              {serialError && <p className="text-xs text-destructive mt-1">{serialError}</p>}
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-widest">Estado *</Label>
              <Input
                name="estado"
                value={formData.estado}
                onChange={handleInputChange}
                placeholder="Ej: Operativo, Mantenimiento"
                className="mt-1.5"
                required
                data-testid="input-estado"
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-widest">Ubicación *</Label>
              <Input
                name="ubicacion"
                value={formData.ubicacion}
                onChange={handleInputChange}
                placeholder="Ej: Oficina 201, Laboratorio"
                className="mt-1.5"
                required
                data-testid="input-ubicacion"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <Label className="text-xs font-bold uppercase tracking-widest">Campos Adicionales (Opcional)</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={agregarCampo}
                data-testid="add-campo-btn"
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar Campo
              </Button>
            </div>

            <div className="space-y-2">
              {camposAdicionales.map((campo, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Nombre del campo"
                    value={campo.nombre}
                    onChange={(e) => actualizarCampo(index, 'nombre', e.target.value)}
                    data-testid={`campo-nombre-${index}`}
                  />
                  <Input
                    placeholder="Valor"
                    value={campo.valor}
                    onChange={(e) => actualizarCampo(index, 'valor', e.target.value)}
                    data-testid={`campo-valor-${index}`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => eliminarCampo(index)}
                    data-testid={`remove-campo-${index}`}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="cancel-btn"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading || serialError || checkingSerial}
              data-testid="submit-btn"
            >
              {loading ? 'Guardando...' : 'Guardar Equipo'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}