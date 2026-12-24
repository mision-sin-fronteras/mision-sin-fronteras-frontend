// Respuesta de POST /api/biblias/sincronizar
export interface SincronizacionTraducciones {
  traduccionesNuevas: number;
  traduccionesExistentes: number;
  idiomasNoEncontrados: number;
  totalRecibidas: number;
}
