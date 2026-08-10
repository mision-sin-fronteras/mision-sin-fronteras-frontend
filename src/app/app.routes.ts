import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { InscripcionComponent } from './pages/inscripcion/inscripcion.component';
import { ResultadoPagoComponent } from './pages/mercado-pago/resultado-pago.component';
 
export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'inscripcion', component: InscripcionComponent },
  {
    path: 'inscripcion/exito',
    component: ResultadoPagoComponent,
    data: { variant: 'exito' },
  },
  {
    path: 'inscripcion/error',
    component: ResultadoPagoComponent,
    data: { variant: 'error' },
  },
  {
    path: 'inscripcion/pendiente',
    component: ResultadoPagoComponent,
    data: { variant: 'pendiente' },
  },
];