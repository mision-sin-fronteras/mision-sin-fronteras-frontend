// Page<T> de Spring Data (GET /api/recursos/filtros)
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
