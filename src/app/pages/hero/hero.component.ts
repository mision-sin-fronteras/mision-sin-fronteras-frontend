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
  // Fondo difuminado del Hero (ya la tenés en /public)
  readonly backgroundImageSrc = input<string>('/fondonaranjarompe2.png');

  // El wordmark ("ROMPE 2026") es una imagen armada en diseño, no texto.
  readonly wordmarkSrc = input<string>('/rompe_2026.png');
  readonly wordmarkAlt = input<string>("Rompe '2026");

  readonly eventDates = input<string>('24 OCTUBRE');
  readonly eventLocation = input<string>('VCP, CBA, ARG.');
}

