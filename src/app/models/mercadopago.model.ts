export interface MercadoPagoPreferenceRequest {
  uuid: string; // el mismo uuid que devolvió el registro de usuario
}

export interface MercadoPagoPreferenceResponse {
  ok: boolean;
  redirectUrl: string; // init_point de Mercado Pago al que redirigimos
  preferenceId: string;
  mensaje?: string;
}
