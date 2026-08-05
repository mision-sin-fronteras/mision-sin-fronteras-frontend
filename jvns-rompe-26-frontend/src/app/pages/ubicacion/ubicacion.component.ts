import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
  inject,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { environment } from '../../enviroments/environment.development';

@Component({
  selector: 'app-ubicacion',
  standalone: true,
  templateUrl: './ubicacion.component.html',
  styleUrl: './ubicacion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UbicacionComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly title = input<string>('Ubicación');
  readonly address = input<string>(
    'Nahuel Huapi 29, X5152 Villa Carlos Paz, Córdoba',
  );

  // URL del iframe de Maps Embed API, sanitizada (Angular bloquea iframes
  // con src dinámico por seguridad si no se marca explícitamente como segura).
  readonly mapUrl = computed<SafeResourceUrl>(() => {
    const query = encodeURIComponent(this.address());
    const url = `https://www.google.com/maps/embed/v1/place?key=${environment.googleMapsApiKey}&q=${query}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  // Link directo a Google Maps para el botón "Cómo llegar" (no necesita API key)
  readonly directionsUrl = computed<string>(() => {
    const query = encodeURIComponent(this.address());
    return `https://www.google.com/maps/dir/?api=1&destination=${query}`;
  });
}