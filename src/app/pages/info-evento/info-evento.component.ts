import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UbicacionComponent } from '../ubicacion/ubicacion.component'; // ajustá la ruta real

@Component({
  selector: 'app-info-evento',
  standalone: true,
  imports: [RouterLink, UbicacionComponent],
  templateUrl: './info-evento.component.html',
  styleUrl: './info-evento.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InfoEventoComponent {
  readonly fecha = input('Sábado 24 de octubre');
  readonly horario = input('9:00hs a 22:00hs');
  readonly direccionLinea1 = input('Nahuel Huapi 29');
  readonly direccionLinea2 = input('Villa Carlos Paz, Córdoba');

  readonly precioTexto = input(
    'El valor de la inscripción es de $50.000 e incluye materiales para toda la jornada, almuerzo, merienda y cena.'
  );
  readonly cuposTexto = input('Cupos limitados.');
}