import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NavbarComponent } from './pages/nav-bar/nav-bar.component.component';
import { HeroComponent } from './pages/hero/hero.component';
import { HighlightComponent } from './pages/highlight/highlight.component';
import { UbicacionComponent } from './pages/ubicacion/ubicacion.component';
import { FooterComponent } from './pages/footer/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    NavbarComponent,
    HeroComponent,
    HighlightComponent,
    UbicacionComponent,
    FooterComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}