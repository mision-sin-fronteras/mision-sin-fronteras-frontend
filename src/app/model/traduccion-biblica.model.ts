import { Idioma } from './idioma.model';

export interface TraduccionBiblica {
  traduccionId?: number;
  idioma?: Idioma;
  nombre?: string;
  abreviatura?: string;
  descripcion?: string;
  proveedor?: string;
  codigoExterno?: string;
  urlFuente?: string;
  licencia?: string;
  activo?: boolean;
}
