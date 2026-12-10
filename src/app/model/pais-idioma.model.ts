import { Idioma } from './idioma.model';
import { Pais } from './pais.model';

export interface PaisIdioma {
  paisIdiomaId?: number;
  pais?: Pais;
  idioma?: Idioma;
  esOficial?: boolean;
  esPrincipal?: boolean;
}
