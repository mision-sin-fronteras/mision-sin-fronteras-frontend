// Respuesta de GET /api/biblias/{bibliaId}/libros
export interface LibroBiblico {
  id: string;            // ej. 'JHN'
  bibleId?: string;
  abbreviation?: string;
  name: string;          // ej. 'John'
  nameLong?: string;
}
