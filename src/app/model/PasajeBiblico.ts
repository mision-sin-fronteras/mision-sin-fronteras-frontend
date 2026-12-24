// Respuesta de GET /api/biblias/{bibliaId}/pasajes/{pasajeId} (texto plano)
export interface PasajeBiblico {
  id: string;
  bibleId?: string;
  bookId?: string;
  reference: string;
  content: string;
  verseCount?: number;
  copyright?: string;
  fumsToken?: string;
}
