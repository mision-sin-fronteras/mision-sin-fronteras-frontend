import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UbicacionComponent } from '../ubicacion/ubicacion.component';
import { HeroComponent } from '../hero/hero.component';
import { HighlightComponent } from '../highlight/highlight.component';
import { OradorComponent } from '../oradores/orador.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, HeroComponent, HighlightComponent, UbicacionComponent, OradorComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {}
