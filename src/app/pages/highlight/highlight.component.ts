import { Component, ChangeDetectionStrategy, input, signal } from '@angular/core';

@Component({
  selector: 'app-highlight',
  standalone: true,
  templateUrl: './highlight.component.html',
  styleUrl: './highlight.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HighlightComponent {
  // Video de fondo (el "videito de fotos"). Si todavía no tenés el archivo,
  // dejalo vacío y se muestra el posterSrc (imagen) como fallback.
  readonly videoSrc = input<string>('/videos/highlight-background.mp4');
  readonly posterSrc = input<string>('/images/highlight-poster.jpg');

  // Texto plano (usa la tipografía normal del sitio)
  readonly titleBefore = input<string>('Una experiencia que te va a ayudar a');
  readonly titleAfter = input<string>('tu ministerio');

  // "crecer y multiplicar" es una imagen armada en diseño, no texto.
  readonly scriptImgSrc = input<string>('/images/crecer-y-multiplicar.png');
  readonly scriptImgAlt = input<string>('crecer y multiplicar');

  readonly description = input<string>(
    'Tres días para descubrir y potenciar nuestro llamado como hijos de Dios.',
  );

  // Mientras no exista el asset real, ocultamos el ícono de "imagen rota"
  // en vez de mostrarlo — apenas la ruta sea válida, se muestra sola.
  readonly scriptImgFailed = signal(false);

  onScriptImgError(): void {
    this.scriptImgFailed.set(true);
  }
}
