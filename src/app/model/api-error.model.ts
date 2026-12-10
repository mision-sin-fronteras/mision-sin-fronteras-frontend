import { HttpErrorResponse } from '@angular/common/http';

// ApiErrorResponse del backend
export interface ApiError {
  ok: boolean;
  status: number;
  error: string;
  mensaje: string;
  path: string;
  timestamp: string;
}

export function mensajeError(e: unknown): string {
  const err = e as HttpErrorResponse;
  if (err?.status === 0) return 'No se pudo conectar con el servidor.';
  return err?.error?.mensaje ?? 'Ocurrió un error. Intentá de nuevo.';
}
