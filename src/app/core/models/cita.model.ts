export interface Cita {
  id: number;
  clienteId: number;
  clienteNombre?: string;
  servicioId: number;
  servicioNombre?: string;
  especialistaId: number;
  especialistaNombre?: string;
  profileId?: number;
  fecha: string;
  horaInicio: string;
  horaFin?: string;
  estado: string;
  metodoPago?: string | null;
  precioServicio?: number;
  total?: number;
  observaciones?: string | null;
}

export interface CitaPayload {
  clienteId: number;
  servicioId: number;
  especialistaId: number;
  fecha: string;
  horaInicio: string;
  estado: string;
  metodoPago?: string | null;
  observaciones?: string | null;
}
