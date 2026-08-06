import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../enviroments/environment';
import { MercadoPagoPreferenceResponse } from '../models/mercadopago.model';

declare var MercadoPago: any;

@Injectable({
  providedIn: 'root'
})
export class MercadoPagoService {
  private http = inject(HttpClient);
  private mp: any;

  constructor() {
    this.mp = new MercadoPago(environment.mercadoPagoPublicKey, {
      locale: 'es-AR' 
    });
  }


crearPreferencia(uuid: string): Observable<MercadoPagoPreferenceResponse> {
    const payload = {
      external_reference: uuid
    };

    // 3. Tipamos el método post<> también
    return this.http.post<MercadoPagoPreferenceResponse>(`${environment.vcpPaymentURL}/mercado-pago/preferencias`, payload);
  }

  // Levanta el checkout pro de Mercado Pago
  abrirCheckout(preferenceId: string) {
    this.mp.checkout({
      preference: {
        id: preferenceId
      },
      autoOpen: true // Abre el modal de pago automáticamente
    });
  }
}