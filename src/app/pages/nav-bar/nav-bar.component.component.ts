import {
  Component,
  HostListener,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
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
  imports: [MatToolbarModule, MatButtonModule, MatIconModule],
  templateUrl: './nav-bar.component.component.html',
  styleUrl: './nav-bar.component.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  readonly logoSrc = '/logo_jovenes.png';

  readonly navLinks: NavLink[] = [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Predicadores', href: '#Predicadores' },
    { label: 'Inscripciones', href: '#Inscripciones' },
    { label: 'Sobre Nosotros', href: '#sobre-nosotros' },
    { label: 'Ubicación', href: '#ubicacion' },
  ];

  readonly menuOpen = signal(false);
  readonly scrolled = signal(false);

  toggleMenu(): void {
    console.log('ACTIVO: nav-bar.component.component')
    this.menuOpen.update((open) => !open);
    document.body.style.overflow = this.menuOpen() ? 'hidden' : '';
  }

  closeMenu(): void {
    this.menuOpen.set(false);
    document.body.style.overflow = '';
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
}