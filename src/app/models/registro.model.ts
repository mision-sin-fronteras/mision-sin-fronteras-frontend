export interface RegistroUsuarioRequest {
  nombreCompleto: string;
  telefono: number | null;
  email: string;
  dni: string;
  iglesia: string;
  provincia: string;
  localidad: string;
  condicionAlimenticia: boolean;
  observaciones: string;
}

export interface RegistroUsuarioResponse {
  ok: boolean;
  uuid: string; // uuid de la transacción — se lo pasamos a Mercado Pago
  mensaje?: string;
  nombreCompleto: string;
  email: string;
  dni: number;
}
