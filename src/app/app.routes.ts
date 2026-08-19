import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { InscripcionComponent } from './pages/inscripcion/inscripcion.component';
import { MetodoPagoComponent } from './pages/metodo-pago/metodo-pago.component';
import { ResultadoPagoComponent } from './pages/mercado-pago/resultado-pago.component';
import { LoginComponent } from './pages/login/login.component';
import { UsuariosAdminComponent } from './pages/usuario-admin/usuario-admin.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'admin/usuarios', component: UsuariosAdminComponent },
  { path: 'inscripcion', component: InscripcionComponent },
  { path: 'inscripcion/pago', component: MetodoPagoComponent },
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
  { path: '**', redirectTo: 'login' },
];