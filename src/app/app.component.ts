import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NavbarComponent } from './pages/nav-bar/nav-bar.component.component';
import { FooterComponent } from './pages/footer/footer.component';
import { ToastComponent } from './pages/toast/toast.component';
import { SocialBubblesComponent } from './pages/social-bubbles/social-bubbles.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    ToastComponent,
    SocialBubblesComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  mostrarLayoutGeneral = true;

  constructor(private router: Router) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.mostrarLayoutGeneral = event.urlAfterRedirects !== '/login';
    });
  }
}