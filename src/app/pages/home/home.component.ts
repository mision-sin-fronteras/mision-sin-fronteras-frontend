import { Component, ChangeDetectionStrategy } from '@angular/core';
import { UbicacionComponent } from '../ubicacion/ubicacion.component';
import { HeroComponent } from '../hero/hero.component';
import { HighlightComponent } from '../highlight/highlight.component';
import { OradorComponent } from '../oradores/orador.component';
import { InfoEventoComponent } from '../info-evento/info-evento.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeroComponent, HighlightComponent, UbicacionComponent, OradorComponent, InfoEventoComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {}
