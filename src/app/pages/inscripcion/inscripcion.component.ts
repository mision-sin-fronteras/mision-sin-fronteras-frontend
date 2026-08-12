import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  input,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { switchMap } from 'rxjs';
import { Provincia, ProvinciasService } from '../../services/provincias.service';
import { Localidad, LocalidadesService } from '../../services/localidades.service';
import { RegistroService } from '../../services/registro.service';
import { MercadoPagoService } from '../../services/mercadopago.service';
import { RegistroUsuarioRequest } from '../../models/registro.model';
import { CrearPreferenciaRequestMP } from '../../models/mercadopagoReq';
import { ToastService } from '../../services/toast.service';
import { environment } from '../../enviroments/environment';

type SubmitPhase = 'idle' | 'registrando' | 'redirigiendo';

@Component({
  selector: 'app-inscripcion',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './inscripcion.component.html',
  styleUrl: './inscripcion.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InscripcionComponent {
  private readonly fb = inject(FormBuilder);
  private readonly provinciasService = inject(ProvinciasService);
  private readonly localidadesService = inject(LocalidadesService);
  private readonly registroService = inject(RegistroService);
  private readonly mercadoPagoService = inject(MercadoPagoService);
  private readonly toast = inject(ToastService);

  readonly ticketName = input<string>('Entrada Básica');
  readonly ticketPrice = input<string>('$ 40.000');

  readonly provincias = signal<Provincia[]>([]);
  readonly localidades = signal<Localidad[]>([]);
  readonly loadingProvincias = signal(false);
  readonly loadingLocalidades = signal(false);
  readonly submitted = signal(false);

  // Etapa del envío: controla el botón, el overlay y sus textos
  readonly phase = signal<SubmitPhase>('idle');
  readonly isSubmitting = computed(() => this.phase() !== 'idle');

  readonly submitLabel = computed(() => {
    switch (this.phase()) {
      case 'registrando':
        return 'Enviando...';
      case 'redirigiendo':
        return 'Redirigiendo a Mercado Pago...';
      default:
        return 'Inscribirme';
    }
  });

  readonly overlayLabel = computed(() => {
    switch (this.phase()) {
      case 'registrando':
        return 'Enviando tus datos...';
      case 'redirigiendo':
        return 'Redirigiendo a Mercado Pago...';
      default:
        return '';
    }
  });

  readonly form = this.fb.nonNullable.group({
    nombreCompleto: ['', Validators.required],
    telefono: [null, Validators.required],
    email: ['', [Validators.required, Validators.email]],
    dni: ['', Validators.required],
    iglesia: [''],
    provincia: ['', Validators.required],
    localidad: [{ value: '', disabled: true }, Validators.required],
    condicionAlimenticia: ['No'],
    observaciones: [''],
  });

  constructor() {
    this.loadingProvincias.set(true);
    this.provinciasService.getProvincias().subscribe({
      next: (provincias) => {
        this.provincias.set(provincias);
        this.loadingProvincias.set(false);
      },
      error: () => {
        this.loadingProvincias.set(false);
        this.toast.show(
          'No pudimos cargar el listado de provincias. Recargá la página.',
          'error',
        );
      },
    });
  }

  onProvinciaChange(nombreProvincia: string): void {
    this.form.controls.localidad.reset('');
    this.localidades.set([]);

    if (!nombreProvincia) {
      this.form.controls.localidad.disable();
      return;
    }

    this.loadingLocalidades.set(true);
    this.form.controls.localidad.disable();

    this.localidadesService
      .getLocalidadesPorProvincia(nombreProvincia)
      .subscribe({
        next: (localidades) => {
          this.localidades.set(localidades);
          this.loadingLocalidades.set(false);
          this.form.controls.localidad.enable();
        },
        error: () => {
          this.loadingLocalidades.set(false);
          this.toast.show(
            'No pudimos cargar las localidades de esa provincia. Probá de nuevo.',
            'error',
          );
        },
      });
  }

  onSubmit(): void {
    this.submitted.set(true);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.show('Revisá los campos marcados con * antes de enviar.', 'error');
      return;
    }

    this.phase.set('registrando');

    const formValues = this.form.getRawValue();

    const payload: RegistroUsuarioRequest = {
      ...formValues,
      condicionAlimenticia: formValues.condicionAlimenticia === 'Sí',
    };

    this.registroService
      .registrarUsuario(payload)
      .pipe(
        switchMap((registro) => {
          if (!registro.ok || !registro.uuid) {
            throw new Error(
              registro.mensaje ?? 'No se pudo completar el registro.',
            );
          }

          this.phase.set('redirigiendo');

        const mpPayload: CrearPreferenciaRequestMP = {
            uuid: registro.uuid,
            nombreCompleto: registro.nombreCompleto,
            email: registro.email,
            dni: registro.dni,
            origin: 'vcp-register',
            title: 'Rompe 2026 - JVNS-Vida con Propósito',
            quantity: 1,
            unitPrice: 1000,
            currencyId: 'ARS',
        };
          return this.mercadoPagoService.crearPreferencia(mpPayload);
        }),
      )
      .subscribe({
        next: (preferencia) => {
          if (!preferencia.ok || !preferencia.init_point || !preferencia.sandbox_init_point) {
            this.phase.set('idle');
            this.toast.show(
              preferencia.mensaje ??
                'No se pudo generar el link de pago. Probá de nuevo.',
              'error',
            );
            return;
          }
          // Dejamos phase en 'redirigiendo': la página está por cambiar.
          const urlRedirect = environment.production ? preferencia.init_point : preferencia.sandbox_init_point;
          //this.mercadoPagoService.abrirCheckout(preferencia.preferenceId);
          window.location.href = urlRedirect;
        },
        error: (err) => {
          console.error('Error en el flujo de inscripción:', err);
          this.phase.set('idle');
          this.toast.show(
            err?.message ??
              'Ocurrió un error al procesar la inscripción. Probá de nuevo en unos minutos.',
            'error',
          );
        },
      });
  }
}
