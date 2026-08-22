import { Component, OnInit, signal, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UsuarioAdminService } from '../../services/usuario-admin.service';
import { UsuarioDTO, EstadoTransaccion } from '../../models/usuario.model';
import { PageResponse } from '../../models/page.model';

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

  readonly estados = Object.values(EstadoTransaccion);
  readonly EstadoTransaccion = EstadoTransaccion; // expone el enum al template

  constructor(
    private fb: FormBuilder,
    private usuarioAdminService: UsuarioAdminService
  ) {
    this.filtroForm = this.fb.group({
      nombreCompleto: [''],
      dni: [''],
      localidad: [''],
      estado: ['']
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
    const filtro = {
      nombreCompleto: valores.nombreCompleto || undefined,
      dni: valores.dni ? Number(valores.dni) : undefined,
      localidad: valores.localidad || undefined,
      estado: valores.estado || undefined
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
  }

  limpiarFiltros(): void {
    this.filtroForm.reset({ nombreCompleto: '', dni: '', localidad: '', estado: '' });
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
    if (!usuario.transaccionUuid) return;
    if (!confirm(`¿Confirmás acreditar a ${usuario.nombreCompleto}?`)) return;

    this.usuarioAdminService.acreditar(usuario.transaccionUuid).subscribe({
      next: () => this.buscar(this.paginaActual()),
      error: () => this.errorMessage.set('No se pudo acreditar al usuario. Probá de nuevo.')
    });
  }

  eliminarUsuario(usuario: UsuarioDTO): void {
    if (!confirm(`¿Confirmás eliminar a ${usuario.nombreCompleto}? Esta acción no se puede deshacer.`)) return;

    this.usuarioAdminService.eliminar(usuario.id).subscribe({
      next: () => this.buscar(this.paginaActual()),
      error: (err) => {
        this.errorMessage.set(
          err.status === 409
            ? 'Solo se pueden eliminar usuarios en estado No Acreditado.'
            : 'No se pudo eliminar al usuario. Probá de nuevo.'
        );
      }
    });
  }
}