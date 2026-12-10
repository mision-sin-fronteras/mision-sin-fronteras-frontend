export interface Idioma {
  idiomaId?: number;
  nombre?: string;
  codigoIso?: string;
  codigoBcp47?: string;
  nombreNativo?: string;
  activo?: boolean;
}

const ISO3: Record<string, string> = {
  hin: 'hi', urd: 'ur', ara: 'ar', ben: 'bn', eng: 'en', spa: 'es', fas: 'fa', pes: 'fa', pan: 'pa', tam: 'ta', tur: 'tr', pus: 'ps',
};
const RTL = ['ar', 'ur', 'fa', 'he', 'ps', 'sd'];

// Código corto ('es', 'hi', 'ur'...) a partir de codigoBcp47 / codigoIso (acepta 'hi', 'hin' o 'hi-IN').
export function codigoCorto(i?: Idioma | null): string {
  const base = (i?.codigoBcp47 || i?.codigoIso || 'es').toLowerCase().split(/[-_]/)[0];
  return ISO3[base] ?? base.slice(0, 2);
}
export const esRtl = (i?: Idioma | null): boolean => RTL.includes(codigoCorto(i));
