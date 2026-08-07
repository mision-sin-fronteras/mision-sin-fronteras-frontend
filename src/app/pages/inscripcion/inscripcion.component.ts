import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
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

  // Datos de la entrada (configurable por si cambia el precio/nombre)
  readonly ticketName = input<string>('Entrada Básica');
  readonly ticketPrice = input<string>('$ 40.000');

  readonly provincias = signal<Provincia[]>([]);
  readonly localidades = signal<Localidad[]>([]);
  readonly loadingProvincias = signal(false);
  readonly loadingLocalidades = signal(false);
  readonly submitted = signal(false);

  // Estado del envío: para bloquear el botón y mostrar feedback
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombreCompleto: ['', Validators.required],
    telefono: ['', Validators.required],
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
      error: () => this.loadingProvincias.set(false),
    });
  }

  onProvinciaChange(nombreProvincia: string): void {
    // Reseteamos localidad cada vez que cambia la provincia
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
        },
      });
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set(null);

    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);

    const formValues = this.form.getRawValue(); 

    const payload: RegistroUsuarioRequest = {
      ...formValues,
      condicionAlimenticia: formValues.condicionAlimenticia === 'Sí'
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
          // Con el uuid de la transacción, armamos la preferencia de pago
          let payload : CrearPreferenciaRequestMP = {
              uuid: registro.uuid,
              origin: 'vcp-register',
              title: 'Rompe 2026 - JVNS-Vida con Propósito',
              quantity: 1, // PARAMETRIZAR CON EL PRECIO DEL EVENTO
              unitPrice: 40000,
              currencyId: 'ARS'
          };
          return this.mercadoPagoService.crearPreferencia(payload);
        }),
      )
      .subscribe({
        next: (preferencia) => {
          if (!preferencia.ok || !preferencia.redirectUrl) {
            this.submitting.set(false);
            this.errorMessage.set(
              preferencia.mensaje ??
                'No se pudo generar el link de pago. Probá de nuevo.',
            );
            return;
          }
          // Redirige al checkout de Mercado Pago (deja submitting en true:
          // la página está a punto de cambiar)
           this.mercadoPagoService.abrirCheckout(preferencia.preferenceId);
        },
        error: (err) => {
          console.error('Error en el flujo de inscripción:', err);
          this.submitting.set(false);
          this.errorMessage.set(
            'Ocurrió un error al procesar la inscripción. Probá de nuevo en unos minutos.',
          );
        },
      });
  }
}