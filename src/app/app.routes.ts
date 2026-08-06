import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { InscripcionComponent } from './pages/inscripcion/inscripcion.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'inscripcion', component: InscripcionComponent },
];
