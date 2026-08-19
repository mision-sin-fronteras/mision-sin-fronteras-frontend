import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MercadoPagoService } from '../../services/mercadopago.service';
import { CrearPreferenciaRequestMP } from '../../models/mercadopagoReq';
import { ToastService } from '../../services/toast.service';
import { environment } from '../../enviroments/environment';

interface DatosInscripcion {
  uuid: string;
  nombreCompleto: string;
  email: string;
  dni: number;
}

type Fase = 'idle' | 'generando-link';

@Component({
  selector: 'app-metodo-pago',
  standalone: true,
  imports: [],
  templateUrl: './metodo-pago.component.html',
  styleUrl: './metodo-pago.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetodoPagoComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly mercadoPagoService = inject(MercadoPagoService);
  private readonly toast = inject(ToastService);

  readonly datos = signal<DatosInscripcion | null>(null);
  readonly fase = signal<Fase>('idle');

  ngOnInit(): void {
  const rawState = this.router.getCurrentNavigation()?.extras.state
    ?? history.state;

  const state = rawState as DatosInscripcion | undefined;

  if (!state?.uuid) {
    this.toast.show('Primero completá el formulario de inscripción.', 'error');
    this.router.navigate(['/inscripcion']);
    return;
  }

  this.datos.set(state);
}

  elegirEfectivo(): void {
    this.router.navigate(['/inscripcion/pendiente']);
  }

  elegirTransferencia(): void {
    const datos = this.datos();
    if (!datos) return;

    this.fase.set('generando-link');

    const mpPayload: CrearPreferenciaRequestMP = {
      uuid: datos.uuid,
      nombreCompleto: datos.nombreCompleto,
      email: datos.email,
      dni: datos.dni,
      origin: 'vcp-register',
      title: 'Rompe 2026 - JVNS-Vida con Propósito',
      unitPrice: 20,
    };

    this.mercadoPagoService.crearPreferencia(mpPayload).subscribe({
      next: (preferencia) => {
        if (!preferencia.ok || !preferencia.init_point || !preferencia.sandbox_init_point) {
          this.fase.set('idle');
          this.toast.show(
            preferencia.mensaje ?? 'No se pudo generar el link de pago. Probá de nuevo.',
            'error',
          );
          return;
        }
        const urlRedirect = environment.production
          ? preferencia.init_point
          : preferencia.sandbox_init_point;
        window.location.href = urlRedirect;
      },
      error: (err) => {
        console.error('Error al generar la preferencia de pago:', err);
        this.fase.set('idle');
        this.toast.show(
          'Ocurrió un error al generar el link de pago. Probá de nuevo en unos minutos.',
          'error',
        );
      },
    });
  }
}