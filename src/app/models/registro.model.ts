export interface RegistroUsuarioRequest {
  nombreCompleto: string;
  telefono: string;
  email: string;
  dni: string;
  iglesia: string;
  pastor: string;
  provincia: string;
  localidad: string;
  condicionAlimenticia: string;
  observaciones: string;
}

export interface RegistroUsuarioResponse {
  ok: boolean;
  uuid: string; // uuid de la transacción — se lo pasamos a Mercado Pago
  mensaje?: string;
}
