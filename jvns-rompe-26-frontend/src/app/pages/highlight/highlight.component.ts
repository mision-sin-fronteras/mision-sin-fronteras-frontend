import { Component, ChangeDetectionStrategy, input, signal } from '@angular/core';
 
@Component({
  selector: 'app-highlight',
  standalone: true,
  templateUrl: './highlight.component.html',
  styleUrl: './highlight.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HighlightComponent {
  // Texto plano (usa la tipografía normal del sitio)
  readonly titleBefore = input<string>('Rompiendo obstáculos para mostrar');
  readonly titleAfter = input<string>('el poder del evangelio.');
 
  // "crecer y multiplicar" es una imagen armada en diseño, no texto.
  readonly scriptImgSrc = input<string>('/images/crecer-y-multiplicar.png');
  readonly scriptImgAlt = input<string>('crecer y multiplicar');

 
  // Mientras no exista el asset real, ocultamos el ícono de "imagen rota"
  // en vez de mostrarlo — apenas la ruta sea válida, se muestra sola.
  readonly scriptImgFailed = signal(false);
 
  onScriptImgError(): void {
    this.scriptImgFailed.set(true);
  }
}
 