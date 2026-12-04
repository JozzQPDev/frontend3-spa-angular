export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  nombreCompleto: string;
  email: string;
  rol: string;
  especialistaId?: number | null;
}

export interface Session {
  id: number;
  nombreCompleto: string;
  email: string;
  rol: string;
  especialistaId?: number | null;
}
