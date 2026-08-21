import { Component, ChangeDetectionStrategy } from '@angular/core';
import { HeroComponent } from '../hero/hero.component';
import { HighlightComponent } from '../highlight/highlight.component';
import { OradorComponent } from '../oradores/orador.component';
import { InfoEventoComponent } from '../info-evento/info-evento.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeroComponent, HighlightComponent, OradorComponent, InfoEventoComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {}
