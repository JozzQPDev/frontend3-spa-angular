export interface Cliente {
  id: number;
  nombres: string;
  documento?: string | null;
  telefono?: string | null;
  email?: string | null;
  fechaNacimiento?: string | null;
  alergiasNotas?: string | null;
  preferencias?: string | null;
}

export interface ClientePayload {
  nombres: string;
  documento?: string | null;
  telefono?: string | null;
  email?: string | null;
  fechaNacimiento?: string | null;
  alergiasNotas?: string | null;
  preferencias?: string | null;
}
