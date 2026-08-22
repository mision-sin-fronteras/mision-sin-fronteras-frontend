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
  readonly backgroundImageSrc = input<string>('/cielo_techo2.png');

  readonly logoSrc = input<string>('/logojovenesblanco.png');
  readonly logoAlt = input<string>('Logo Iglesia');

  readonly wordmarkSrc = input<string>('/rompe_2026.png');
  readonly wordmarkAlt = input<string>("Rompe '2026");

  readonly eventDates = input<string>('24 OCTUBRE');
  readonly eventLocation = input<string>('VCP, CBA, ARG.');
}