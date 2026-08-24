import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-info-evento',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './info-evento.component.html',
  styleUrl: './info-evento.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InfoEventoComponent {
  readonly fecha = input('Sábado 24 de octubre');
  readonly horario = input('9:00hs a 22:00hs');

  readonly aclaracionTexto = input(
    '*Tu inscripción incluye materiales para toda la jornada, almuerzo, merienda y cena.'
  );
}