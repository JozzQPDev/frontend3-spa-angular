export interface Servicio {
  id: number;
  categoriaId: number;
  categoriaNombre?: string;
  nombre: string;
  descripcion?: string | null;
  duracionMin: number;
  precioBase: number;
  comisionPct?: number | null;
}

export interface ServicioPayload {
  categoriaId: number;
  nombre: string;
  descripcion?: string | null;
  duracionMin: number;
  precioBase: number;
  comisionPct?: number | null;
}
