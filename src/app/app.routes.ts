import { Routes } from '@angular/router';
import { WelcomeComponent } from './pages/welcome/welcome.component';
import { HomeComponent } from './pages/home/home.component';
import { PathComponent } from './pages/path/path.component';
import { PathDetailComponent } from './pages/path-detail/path-detail.component';
import { MoreComponent } from './pages/more/more.component';
import { LoginComponent } from './pages/login/login.component';
import { RecursoAdminComponent } from './pages/recurso-admin/recurso-admin.component';
import { CategoriaAdminComponent } from './pages/categoria-admin/categoria-admin.component';
import { TipoRecursoAdminComponent } from './pages/tipo-recurso-admin/tipo-recurso-admin.component';
import { IdiomaAdminComponent } from './pages/idioma-admin/idioma-admin.component';
import { PaisAdminComponent } from './pages/pais-admin/pais-admin.component';
import { PaisIdiomaAdminComponent } from './pages/pais-idioma-admin/pais-idioma-admin.component';
import { TraduccionBiblicaAdminComponent } from './pages/traduccion-biblica-admin/traduccion-biblica-admin.component';
import { UsuariosAdminComponent } from './pages/usuario-admin/usuario-admin.component';
import { adminGuard } from './guard/admin.guard';
import { sesionGuard } from './guard/sesion.guard';
import { authGuard } from './guard/auth.guard';
import { DevocionalComponent } from './pages/devocional/devocional.component';
import { BibliaComponent } from './pages/biblia/biblia.component';
import { VersiculosMarcadosComponent } from './pages/versiculos-marcados/versiculos-marcados.component';
import { LecturaConfigComponent } from './pages/lectura-config/lectura-config.component';
import { PerfilComponent } from './pages/perfil/perfil.component';
import { DonacionesComponent } from './pages/donaciones/donaciones.component';
import { RecuperarPasswordComponent } from './pages/recuperar-password/recuperar-password.component';
import { RestablecerPasswordComponent } from './pages/restablecer-password/restablecer-password.component';


export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },

  // Paso 1: elegir país y luego idioma
  { path: 'welcome', component: WelcomeComponent },

  // Contenido público: exige haber elegido país + idioma (si no, manda a /welcome)
  { path: 'home', component: HomeComponent, canActivate: [sesionGuard] },
  { path: 'path', component: PathComponent, canActivate: [sesionGuard] },
  { path: 'path/:id', component: PathDetailComponent, canActivate: [sesionGuard] },
  { path: 'verses', redirectTo: 'biblia', pathMatch: 'full' },
  { path: 'biblia', component: BibliaComponent, canActivate: [sesionGuard] },

  { path: 'more', component: MoreComponent, canActivate: [sesionGuard] },
  { path: 'devocional', component: DevocionalComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginComponent },
  { path: 'recuperar-password', component: RecuperarPasswordComponent },
  { path: 'restablecer-password', component: RestablecerPasswordComponent },

  // Administración (rol ADMIN): un CRUD por tabla
  { path: 'admin/recursos', component: RecursoAdminComponent, canActivate: [adminGuard] },
  { path: 'admin/categorias', component: CategoriaAdminComponent, canActivate: [adminGuard] },
  { path: 'admin/tipos-recursos', component: TipoRecursoAdminComponent, canActivate: [adminGuard] },
  { path: 'admin/idiomas', component: IdiomaAdminComponent, canActivate: [adminGuard] },
  { path: 'admin/paises', component: PaisAdminComponent, canActivate: [adminGuard] },
  { path: 'admin/paises-idiomas', component: PaisIdiomaAdminComponent, canActivate: [adminGuard] },
  { path: 'admin/traducciones-biblicas', component: TraduccionBiblicaAdminComponent, canActivate: [adminGuard] },
  { path: 'donaciones', component: DonacionesComponent },
  { path: 'admin/usuarios', component: UsuariosAdminComponent, canActivate: [adminGuard] },
  { path: 'perfil', component: PerfilComponent, canActivate: [authGuard] },
  { path: 'perfil/lectura', component: LecturaConfigComponent, canActivate: [authGuard] },
  { path: 'perfil/guardados', component: VersiculosMarcadosComponent, canActivate: [authGuard], data: { tipo: 'guardados' } },
  { path: 'perfil/resaltados', component: VersiculosMarcadosComponent, canActivate: [authGuard], data: { tipo: 'resaltados' } },

  { path: '**', redirectTo: 'home' },
   

];
