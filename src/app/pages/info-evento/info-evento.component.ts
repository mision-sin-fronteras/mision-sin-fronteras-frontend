import { Component, ChangeDetectionStrategy, input, signal } from '@angular/core';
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
  readonly papelImgFailed = signal(false);
  readonly fecha = input('Sábado 24 de octubre');
  readonly horario = input('9:00hs a 22:00hs');

  readonly preventa1Texto = input('PREVENTA 1 - del 1 de septiembre al 7 de octubre:');
  readonly preventa1Precio = input('tarifa promocional $50.000');

  readonly preventa2Texto = input('PREVENTA 2 - del 8 al 17 de octubre');
  readonly preventa2Precio = input('Última etapa de inscripción: $60.000');

  readonly aclaracionTexto = input('*Tu inscripción incluye materiales para toda la jornada, almuerzo, merienda y cena.');

  onPapelImgError(): void {
    this.papelImgFailed.set(true);
  }
}