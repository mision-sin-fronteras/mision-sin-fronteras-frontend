export interface UsuarioDTO {
  id: number;
  nombreCompleto: string;
  telefono: number;
  dni: number;
  iglesia: string;
  email: string;
  provincia: string;
  localidad: string;
  condicionAlimenticia: boolean;
  observaciones: string;
  transaccionUuid: string;
   estado: EstadoTransaccion;
}

export enum EstadoTransaccion {
  NO_ACREDITADO = 'NO_ACREDITADO',
  EN_PROCESO_ACREDITACION = 'EN_PROCESO_ACREDITACION',
  ACREDITADO = 'ACREDITADO'
}

export interface UsuarioFiltro {
  nombreCompleto?: string;
  dni?: number;
  localidad?: string;
  estado?: EstadoTransaccion;
  sort?: string;
  fechaDesde?: string;
  fechaHasta?: string;
}