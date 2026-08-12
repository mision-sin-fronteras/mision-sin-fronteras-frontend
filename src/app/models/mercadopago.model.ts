export interface MercadoPagoPreferenceRequest {
  uuid: string; // el mismo uuid que devolvió el registro de usuario
}

export interface MercadoPagoPreferenceResponse {
  ok: boolean;
  init_point: string; // init_point de Mercado Pago al que redirigimos
  sandbox_init_point: string;  // init_point de test de Mercado Pago al que redirigimos
  preferenceId: string;
  mensaje?: string;
}
