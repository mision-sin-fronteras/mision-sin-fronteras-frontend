import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

interface NavLink {
  label: string;
  href: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, MatToolbarModule, MatButtonModule, MatIconModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  private readonly router = inject(Router);

  readonly logoSrc = '/logo_jovenes.png';

  readonly navLinks: NavLink[] = [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Oradores', href: '#oradores' },
    { label: 'Talleres', href: '#talleres' },
    { label: 'Registro', href: '#registro' },
    { label: 'Sobre Nosotros', href: '#sobre-nosotros' },
    { label: 'Ubicación', href: '#ubicacion' },
  ];

  // Url actual, reactiva: se actualiza en cada navegación
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  // Solo mostramos los links de sección cuando estamos en Home ('/').
  // En cualquier otra ruta (ej. /inscripcion) el navbar queda solo con el logo.
  readonly isHome = computed(() => {
    const url = this.currentUrl().split('?')[0].split('#')[0];
    return url === '/' || url === '';
  });

  readonly menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
    document.body.style.overflow = this.menuOpen() ? 'hidden' : '';
  }

  closeMenu(): void {
    this.menuOpen.set(false);
    document.body.style.overflow = '';
  }
}
