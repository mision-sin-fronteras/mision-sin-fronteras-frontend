import { Component, OnInit, signal, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UsuarioAdminService } from '../../services/usuario-admin.service';
import { UsuarioDTO, EstadoTransaccion, UsuarioFiltro } from '../../models/usuario.model';
import { PageResponse } from '../../models/page.model';
import { ToastService } from '../../services/toast.service';

export interface OpcionOrden {
  label: string;
  value: string;
  sort: string;
}

@Component({
  selector: 'app-usuarios-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './usuario-admin.component.html',
  styleUrl: './usuario-admin.component.css'
})
export class UsuariosAdminComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  filtroForm: FormGroup;

  readonly usuarios = signal<UsuarioDTO[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly paginaActual = signal(0);
  readonly totalPaginas = signal(0);
  readonly totalElementos = signal(0);
  readonly tamanoPagina = signal(10);
  readonly totalAcreditados = signal(0);
  readonly totalNoAcreditados = signal(0);
  readonly cargandoExcel = signal(false);

  readonly estados = Object.values(EstadoTransaccion);
  readonly EstadoTransaccion = EstadoTransaccion; // expone el enum al template

  readonly opcionesOrden: OpcionOrden[] = [
    { label: 'Orden alfabético (A-Z)', value: 'alfabetico', sort: 'nombreCompleto,asc' },
    { label: 'Inscripciones recientes', value: 'recientes', sort: 'fechaCreacion,desc' },
    { label: 'Antiguos inscriptos', value: 'antiguos', sort: 'fechaCreacion,asc' }
  ];

  constructor(
    private fb: FormBuilder,
    private usuarioAdminService: UsuarioAdminService,
    private toast: ToastService
  ) {
    this.filtroForm = this.fb.group({
      nombreCompleto: [''],
      dni: [''],
      localidad: [''],
      estado: [''],
      orden: ['recientes']
    });
  }

  ngOnInit(): void {
    this.buscar(0);

    this.filtroForm.valueChanges
      .pipe(
        debounceTime(400),
        distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.buscar(0));
  }

  buscar(page: number = 0): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    const valores = this.filtroForm.value;
    const ordenSeleccionado = valores.orden;

    let sortStr: string | undefined;
    let fechaDesdeParam: string | undefined;
    let fechaHastaParam: string | undefined;

    const haceUnaSemana = new Date();
    haceUnaSemana.setDate(haceUnaSemana.getDate() - 7);
    const fechaLimite = haceUnaSemana.toISOString().split('T')[0];

    if (ordenSeleccionado === 'recientes') {
      sortStr = 'fechaCreacion,desc';
      fechaDesdeParam = fechaLimite;
    } else if (ordenSeleccionado === 'antiguos') {
      sortStr = 'fechaCreacion,asc';
      fechaHastaParam = fechaLimite;
    } else if (ordenSeleccionado === 'alfabetico') {
      sortStr = 'nombreCompleto,asc';
    }

    const filtro: UsuarioFiltro = {
      nombreCompleto: valores.nombreCompleto || undefined,
      dni: valores.dni ? Number(valores.dni) : undefined,
      localidad: valores.localidad || undefined,
      estado: valores.estado || undefined,
      sort: sortStr,
      fechaDesde: fechaDesdeParam,
      fechaHasta: fechaHastaParam
    };

    this.usuarioAdminService.findAll(filtro, page, this.tamanoPagina())
      .subscribe({
        next: (response: PageResponse<UsuarioDTO>) => {
          this.usuarios.set(response.content);
          this.paginaActual.set(response.number);
          this.totalPaginas.set(response.totalPages);
          this.totalElementos.set(response.totalElements);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.errorMessage.set(
            err.status === 403
              ? 'No tenés permisos de administrador para ver esta lista.'
              : err.status === 401
              ? 'Tu sesión expiró. Iniciá sesión de nuevo.'
              : 'Ocurrió un error al buscar los usuarios.'
          );
          this.isLoading.set(false);
        }
      });
      this.actualizarContadores(filtro);
  }

exportarExcel(): void {
    this.cargandoExcel.set(true);

    this.usuarioAdminService.exportarExcel().subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `usuarios_${new Date().toISOString().slice(0, 10)}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.cargandoExcel.set(false);
      },
      error: (err) => {
        console.error('Error al exportar Excel:', err);
        this.cargandoExcel.set(false);
      }
    });
  }

  private actualizarContadores(filtroBase: UsuarioFiltro): void {
  this.usuarioAdminService
    .findAll({ ...filtroBase, estado: EstadoTransaccion.ACREDITADO }, 0, 1)
    .subscribe({
      next: (res) => this.totalAcreditados.set(res.totalElements),
      error: () => this.totalAcreditados.set(0)
    });

  this.usuarioAdminService
    .findAll({ ...filtroBase, estado: EstadoTransaccion.NO_ACREDITADO }, 0, 1)
    .subscribe({
      next: (res) => this.totalNoAcreditados.set(res.totalElements),
      error: () => this.totalNoAcreditados.set(0)
    });
}

  limpiarFiltros(): void {
    this.filtroForm.reset({
      nombreCompleto: '',
      dni: '',
      localidad: '',
      estado: '',
      orden: 'recientes'
    });
  }

  irAPagina(page: number): void {
    if (page < 0 || page >= this.totalPaginas()) return;
    this.buscar(page);
  }
  

  paginaSiguiente(): void {
    this.irAPagina(this.paginaActual() + 1);
  }

  paginaAnterior(): void {
    this.irAPagina(this.paginaActual() - 1);
  }

  acreditarUsuario(usuario: UsuarioDTO): void {
  if (usuario.estado !== EstadoTransaccion.NO_ACREDITADO) {
    this.toast.show('Solo se pueden acreditar usuarios en estado No Acreditado.', 'error');
    return;
  }
  if (!usuario.transaccionUuid) {
    this.toast.show(
      'No se pudo acreditar: falta el identificador de la transacción.',
      'error'
    );
    return;
  }
  if (!confirm(`¿Confirmás acreditar a ${usuario.nombreCompleto}?`)) return;

  this.usuarioAdminService.acreditar(usuario.transaccionUuid).subscribe({
    next: () => {
      usuario.estado = EstadoTransaccion.ACREDITADO;
      this.toast.show('Usuario acreditado con éxito.', 'success');
      this.buscar(this.paginaActual());
    },
    error: () => this.toast.show('No se pudo acreditar al usuario. Probá de nuevo.', 'error')
  });
}


  eliminarUsuario(usuario: UsuarioDTO): void {
    if (!confirm(`¿Confirmás eliminar a ${usuario.nombreCompleto}? Esta acción no se puede deshacer.`)) return;

    this.usuarioAdminService.eliminar(usuario.id).subscribe({
      next: () => {
        this.toast.show('Usuario eliminado con éxito.', 'success');
        this.buscar(this.paginaActual());
      },
      error: (err) => {
        this.toast.show(
          err.status === 409
            ? 'Solo se pueden eliminar usuarios en estado No Acreditado.'
            : 'No se pudo eliminar al usuario. Probá de nuevo.',
          'error'
        );
      }
    });
  }
}