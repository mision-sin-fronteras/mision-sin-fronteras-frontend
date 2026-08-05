import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CountdownComponent } from '../countdown/countdown.component';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CountdownComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  // Video de fondo. Si todavía no tenés el archivo, dejalo vacío y se muestra
  // el posterSrc (imagen) como fallback.
  readonly videoSrc = input<string>('/videos/hero-background.mp4');
  readonly posterSrc = input<string>('/images/hero-poster.jpg');

  // El wordmark ("exp/erien/cia'26") es una imagen armada en diseño, no texto.
  readonly wordmarkSrc = input<string>('/images/wordmark-experiencia26.png');
  readonly wordmarkAlt = input<string>("Rompe 2026");

  readonly eventDates = input<string>('26 Octubre');
  readonly eventLocation = input<string>('VCP, CBA, ARG.');
}