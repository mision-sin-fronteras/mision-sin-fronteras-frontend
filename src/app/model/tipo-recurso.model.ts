export interface TipoRecurso {
  tipoRecursoId?: number;
  tipoNombre?: string;
  tipoDescripcion?: string;
  tipoActivo?: boolean;
}

// Claves para reconocer el tipo por su nombre (sin acentos, minúsculas, "contiene").
// Ajustalas si en tu tabla TIPO_RECURSO los nombres son otros.
export const TIPO = { DEVOCIONAL: 'devocional', VERSICULO: 'versicul', VIDEO: 'video' } as const;
export type ClaveTipo = (typeof TIPO)[keyof typeof TIPO];

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const coincideTipo = (t: TipoRecurso | undefined, clave: ClaveTipo): boolean =>
  !!t?.tipoNombre && norm(t.tipoNombre).includes(clave);
