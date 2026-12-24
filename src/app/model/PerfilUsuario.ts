// Respuesta de GET /api/mi/perfil
export interface PerfilUsuario {
  usuarioId: number;
  userName: string;
  rol?: string;
  nombrePublico?: string;
  biografia?: string;
  fechaNacimiento?: string;  // yyyy-MM-dd
  fotoPerfil?: string;       // nombre del archivo; la URL se arma con PerfilService.urlFoto()
}

// Cuerpo de PUT /api/mi/perfil
export interface PerfilActualizar {
  nombrePublico?: string;
  biografia?: string;
  fechaNacimiento?: string | null;
}
