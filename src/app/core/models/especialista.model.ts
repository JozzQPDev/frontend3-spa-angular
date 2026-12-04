export interface Especialista {
  id: number;
  profileId?: number;
  profileEmail?: string | null;
  nombres: string;
  especialidad?: string | null;
  telefono?: string | null;
  turno?: string | null;
  comisionPct?: number | null;
}

export interface EspecialistaPayload {
  nombres: string;
  especialidad?: string | null;
  telefono?: string | null;
  turno?: string | null;
  comisionPct?: number | null;
  profileEmail?: string | null;
}
