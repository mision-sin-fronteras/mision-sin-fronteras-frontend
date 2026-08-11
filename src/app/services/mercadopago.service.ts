import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../enviroments/environment';
import { MercadoPagoPreferenceResponse } from '../models/mercadopago.model';
import { CrearPreferenciaRequestMP } from '../models/mercadopagoReq';

@Injectable({
  providedIn: 'root'
})
export class MercadoPagoService {
  private http = inject(HttpClient);

  crearPreferencia(payload: CrearPreferenciaRequestMP): Observable<MercadoPagoPreferenceResponse> {
    return this.http.post<MercadoPagoPreferenceResponse>(`${environment.vcpPaymentURL}/mercado-pago/preferencias`, payload);
  }
}