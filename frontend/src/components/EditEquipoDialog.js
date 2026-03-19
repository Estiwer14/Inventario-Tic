import { useState, useEffect } from "react";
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

export default function EditEquipoDialog({ open, onOpenChange, equipo, onSuccess }) {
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

  useEffect(() => {
    if (equipo) {
      setFormData({
        tipo: equipo.tipo || "",
        marca: equipo.marca || "",
        modelo: equipo.modelo || "",
        serial: equipo.serial || "",
        estado: equipo.estado || "",
        ubicacion: equipo.ubicacion || "",
      });

      // Load additional fields
      if (equipo.campos_adicionales) {
        const campos = Object.entries(equipo.campos_adicionales).map(([nombre, valor]) => ({
          nombre,
          valor
        }));
        setCamposAdicionales(campos);
      } else {
        setCamposAdicionales([]);
      }
    }
  }, [equipo]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === "serial" && value !== equipo?.serial) {
      checkSerial(value);
    } else if (name === "serial") {
      setSerialError("");
    }
  };

  const checkSerial = async (serial) => {
    if (!serial || serial.trim() === "") {
      setSerialError("");
      return;
    }

    setCheckingSerial(true);
    try {
      const response = await axios.post(`${API}/equipos/check-serial`, { 
        serial,
        exclude_id: equipo?.id 
      });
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

    if (!formData.tipo || !formData.marca || !formData.modelo || !formData.serial || !formData.estado || !formData.ubicacion) {
      toast.error("Por favor completa todos los campos obligatorios");
      return;
    }

    setLoading(true);
    try {
      const campos_adicionales = {};
      camposAdicionales.forEach((campo) => {
        if (campo.nombre && campo.valor) {
          campos_adicionales[campo.nombre] = campo.valor;
        }
      });

      const payload = {
        ...formData,
        campos_adicionales: Object.keys(campos_adicionales).length > 0 ? campos_adicionales : null
      };

      await axios.put(`${API}/equipos/${equipo.id}`, payload);
      toast.success('Equipo actualizado exitosamente');
      
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error('Error al actualizar equipo:', error);
      toast.error(error.response?.data?.detail || 'Error al actualizar el equipo');
    } finally {
      setLoading(false);
    }
  };

  if (!equipo) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="edit-equipo-dialog">
        <DialogHeader>
          <DialogTitle className="text-2xl">Editar Equipo</DialogTitle>
          <DialogDescription>
            Actualiza la información del equipo. Los campos marcados son obligatorios.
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
                className="mt-1.5"
                required
                data-testid="edit-input-tipo"
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-widest">Marca *</Label>
              <Input
                name="marca"
                value={formData.marca}
                onChange={handleInputChange}
                className="mt-1.5"
                required
                data-testid="edit-input-marca"
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-widest">Modelo *</Label>
              <Input
                name="modelo"
                value={formData.modelo}
                onChange={handleInputChange}
                className="mt-1.5"
                required
                data-testid="edit-input-modelo"
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-widest">Número de Serie *</Label>
              <Input
                name="serial"
                value={formData.serial}
                onChange={handleInputChange}
                className={`mt-1.5 ${serialError ? 'border-destructive' : ''}`}
                required
                data-testid="edit-input-serial"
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
                className="mt-1.5"
                required
                data-testid="edit-input-estado"
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-widest">Ubicación *</Label>
              <Input
                name="ubicacion"
                value={formData.ubicacion}
                onChange={handleInputChange}
                className="mt-1.5"
                required
                data-testid="edit-input-ubicacion"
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
                data-testid="edit-add-campo-btn"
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
                    data-testid={`edit-campo-nombre-${index}`}
                  />
                  <Input
                    placeholder="Valor"
                    value={campo.valor}
                    onChange={(e) => actualizarCampo(index, 'valor', e.target.value)}
                    data-testid={`edit-campo-valor-${index}`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => eliminarCampo(index)}
                    data-testid={`edit-remove-campo-${index}`}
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
              data-testid="edit-cancel-btn"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading || serialError || checkingSerial}
              data-testid="edit-submit-btn"
            >
              {loading ? 'Actualizando...' : 'Actualizar Equipo'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}