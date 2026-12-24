// GET / PUT /api/mi/preferencias-lectura
export interface PreferenciasLectura {
  colorResaltado: string;
  colorPalabrasJesus: string;
  palabrasJesusActivadas: boolean;
  tamanoLetra: number;
  interlineado: number;
  versionPredeterminadaId?: number | null;
  notasPiePagina: boolean;
  barraAudio: boolean;
}
