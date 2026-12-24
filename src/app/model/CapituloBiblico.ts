// Bloque del contenido de un capítulo (content-type=json de API.Bible)
export interface BloqueApi {
  name?: string;     // 'para', 'verse', 'char', 'note'...
  type: string;      // 'tag' o 'text'
  text?: string;
  attrs?: { style?: string; number?: string; verseId?: string; [clave: string]: unknown };
  items?: BloqueApi[];
}

export interface EnlaceCapitulo {
  id: string;
  number: string;
  bookId?: string;
}

// Respuesta de GET /api/biblias/{bibliaId}/libros/{libroId}/capitulos
export interface CapituloResumen {
  id: string;
  bibleId?: string;
  number: string;
  bookId: string;
  reference?: string;
}

// Respuesta de GET /api/biblias/{bibliaId}/capitulos/{capituloId}
export interface CapituloBiblico {
  id: string;
  bibleId: string;
  number: string;
  bookId: string;
  reference: string;
  verseCount?: number;
  copyright?: string;
  content: BloqueApi[];
  next?: EnlaceCapitulo;
  previous?: EnlaceCapitulo;
  fumsToken?: string;   // para el reporte obligatorio de uso (FUMS)
}
