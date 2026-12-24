// Versículo guardado o resaltado (solo guarda la referencia; el texto se pide a API.Bible)
export interface VersiculoMarcado {
  id: number;
  traduccionId: number;
  bibleId: string;
  abreviatura: string;
  libroCodigo: string;     // ej. 'JHN'
  libroNombre: string;
  libroOrden: number;
  capitulo: number;
  versiculoInicio: number;
  versiculoFin: number;
  color?: string;          // solo en resaltados
  fecha?: string;
  pasajeId: string;        // ej. 'JHN.1.12-JHN.1.13'
  capituloId: string;      // ej. 'JHN.1'
}

export interface GuardarVersiculoRequest {
  traduccionId: number;
  libroCodigo: string;
  capitulo: number;
  versiculoInicio: number;
  versiculoFin: number;
}

export interface ResaltarRequest {
  traduccionId: number;
  libroCodigo: string;
  capitulo: number;
  versiculos: number[];
  color: string;
}
