import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

type Variant = 'exito' | 'error' | 'pendiente';

interface VariantContent {
  icon: 'check' | 'cross' | 'clock';
  accentColor: string;
  title: string;
  message: string;
  primaryLabel: string;
  primaryLink: string;
  showSecondary: boolean;
}

const CONTENT: Record<Variant, VariantContent> = {
  exito: {
    icon: 'check',
    accentColor: '#2ecc71',
    title: '¡Listo! Tu inscripción está confirmada',
    message:
      'Te esperamos en Rompe 2026. En breve vas a recibir la confirmación por email o WhatsApp.',
    primaryLabel: 'Volver al inicio',
    primaryLink: '/',
    showSecondary: false,
  },
  error: {
    icon: 'cross',
    accentColor: '#e74c3c',
    title: 'Hubo un problema con tu pago',
    message:
      'No pudimos procesar el pago. Podés intentarlo de nuevo, o escribinos si el problema persiste.',
    primaryLabel: 'Reintentar inscripción',
    primaryLink: '/inscripcion',
    showSecondary: true,
  },
  pendiente: {
    icon: 'clock',
    accentColor: '#f1c40f',
    title: 'Tu pago está siendo procesado',
    message:
      'Esto puede tardar unos minutos. Te vamos a avisar por email o WhatsApp apenas se confirme.',
    primaryLabel: 'Volver al inicio',
    primaryLink: '/',
    showSecondary: false,
  },
};

@Component({
  selector: 'app-resultado-pago',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './resultado-pago.component.html',
  styleUrl: './resultado-pago.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultadoPagoComponent {
  private readonly route = inject(ActivatedRoute);

  // La variante viene del "data" de la ruta (ver app.routes.ts)
  private readonly variant = signal<Variant>(
    (this.route.snapshot.data['variant'] as Variant) ?? 'exito',
  );

  readonly content = computed(() => CONTENT[this.variant()]);

  // Mercado Pago agrega estos query params al volver — útil para soporte
  readonly paymentId = this.route.snapshot.queryParamMap.get('payment_id');
  readonly externalReference =
    this.route.snapshot.queryParamMap.get('external_reference');
}
