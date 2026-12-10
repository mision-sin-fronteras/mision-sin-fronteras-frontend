import { Categoria } from './categoria.model';
import { Idioma } from './idioma.model';
import { TipoRecurso } from './tipo-recurso.model';

export type EstadoRecurso = 'BORRADOR' | 'PUBLICADO' | 'DESACTIVADO';

// RecursoDTO. Convención usada por el front:
//   devocional → titulo + descripcion (texto) + referenciaExterna (versículo, ej. "Juan 3:16")
//   versículo  → descripcion (texto del versículo) + referenciaExterna (cita)
//   video      → titulo + urlContenido (+ urlImagen como miniatura)
export interface Recurso {
  recursoId?: number;
  titulo?: string;
  descripcion?: string;
  idioma?: Idioma;
  tipoRecurso?: TipoRecurso;
  categoria?: Categoria;
  urlContenido?: string;
  urlImagen?: string;
  fuente?: string;
  referenciaExterna?: string;
  licencia?: string;
  publicado?: boolean;
  fechaCreacion?: string;
  estado?: EstadoRecurso;
}
