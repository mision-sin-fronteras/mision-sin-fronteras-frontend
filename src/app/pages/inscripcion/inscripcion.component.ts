import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  input,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Provincia, ProvinciasService } from '../../services/provincias.service';
import { Localidad, LocalidadesService } from '../../services/localidades.service';
import { RegistroService } from '../../services/registro.service';
import { RegistroUsuarioRequest } from '../../models/registro.model';
import { ToastService } from '../../services/toast.service';

type SubmitPhase = 'idle' | 'registrando';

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
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly ticketName = input<string>('Entrada Básica');
  readonly ticketPrice = input<string>('$ 40.000');

  private readonly PROVINCIA_DEFAULT = 'Córdoba';
  private readonly LOCALIDAD_DEFAULT = 'Villa Carlos Paz';
  private readonly IGLESIA_DEFAULT = 'Vida con Propósito';

  readonly provincias = signal<Provincia[]>([]);
  readonly localidades = signal<Localidad[]>([]);
  readonly loadingProvincias = signal(false);
  readonly loadingLocalidades = signal(false);
  readonly submitted = signal(false);

  readonly esVidaConProposito = signal(true);

  readonly phase = signal<SubmitPhase>('idle');
  readonly isSubmitting = computed(() => this.phase() !== 'idle');

  readonly submitLabel = computed(() => {
    switch (this.phase()) {
      case 'registrando':
        return 'Enviando...';
      default:
        return 'Inscribirme';
    }
  });

  readonly overlayLabel = computed(() => {
    switch (this.phase()) {
      case 'registrando':
        return 'Enviando tus datos...';
      default:
        return '';
    }
  });

  readonly form = this.fb.nonNullable.group({
    nombreCompleto: ['', Validators.required],
    telefono: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
    email: ['', [Validators.required, Validators.email]],
    dni: ['', [Validators.required, Validators.pattern('^[0-9]{8}$')]],
    iglesia: [this.IGLESIA_DEFAULT],
    provincia: [this.PROVINCIA_DEFAULT, Validators.required],
    localidad: [{ value: this.LOCALIDAD_DEFAULT, disabled: true }, Validators.required],
    condicionAlimenticia: ['No'],
    observaciones: [''],
  });

  constructor() {
    this.loadingProvincias.set(true);
    this.provinciasService.getProvincias().subscribe({
      next: (provincias) => {
        this.provincias.set(provincias);
        this.loadingProvincias.set(false);
        this.cargarLocalidades(this.PROVINCIA_DEFAULT, this.LOCALIDAD_DEFAULT);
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
    const esLaProvinciaPorDefecto = nombreProvincia === this.PROVINCIA_DEFAULT;
    this.cargarLocalidades(
      nombreProvincia,
      esLaProvinciaPorDefecto ? this.LOCALIDAD_DEFAULT : '',
    );
  }

  private cargarLocalidades(nombreProvincia: string, valorLocalidad: string): void {
    this.form.controls.localidad.reset('');
    this.localidades.set([]);

    if (!nombreProvincia) {
      this.form.controls.localidad.disable();
      return;
    }

    this.loadingLocalidades.set(true);
    this.form.controls.localidad.disable();

    this.localidadesService.getLocalidadesPorProvincia(nombreProvincia).subscribe({
      next: (localidades) => {
        this.localidades.set(localidades);
        this.loadingLocalidades.set(false);
        this.form.controls.localidad.enable();
        if (valorLocalidad) {
          this.form.controls.localidad.setValue(valorLocalidad);
        }
      },
      error: () => {
        this.loadingLocalidades.set(false);
        this.form.controls.localidad.enable();
        this.toast.show(
          'No pudimos cargar las localidades de esa provincia. Probá de nuevo.',
          'error',
        );
      },
    });
  }

  onToggleIglesiaDefault(checked: boolean): void {
    this.esVidaConProposito.set(checked);
    if (checked) {
      this.form.controls.iglesia.setValue(this.IGLESIA_DEFAULT);
      this.form.controls.iglesia.disable();
    } else {
      this.form.controls.iglesia.enable();
      this.form.controls.iglesia.setValue('');
    }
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
      telefono: Number(formValues.telefono),
      condicionAlimenticia: formValues.condicionAlimenticia === 'Sí',
    };

    this.registroService.registrarUsuario(payload).subscribe({
      next: (registro) => {
        if (!registro.ok || !registro.uuid) {
          this.phase.set('idle');
          this.toast.show(
            registro.mensaje ?? 'No se pudo completar el registro.',
            'error',
          );
          return;
        }

        this.router.navigate(['/inscripcion/pago'], {
          state: {
            uuid: registro.uuid,
            nombreCompleto: registro.nombreCompleto,
            email: registro.email,
            dni: registro.dni,
          },
        });
      },
      error: (err) => {
        console.error('Error al registrar la inscripción:', err);
        this.phase.set('idle');
        this.toast.show(
          err?.error?.mensaje ??
            'Ocurrió un error al procesar la inscripción. Probá de nuevo en unos minutos.',
          'error',
        );
      },
    });
  }
}