export interface Usuario {
  usuarioId?: number;
  nombre?: string;
  email?: string;
  rol?: string;
  activo?: boolean;
  fechaCreacion?: string;
}

// POST /api/auth/login
export interface LoginRequest { userName: string; password: string; }
export interface LoginResponse { userName: string; mensaje: string; rol: string; token: string; }
