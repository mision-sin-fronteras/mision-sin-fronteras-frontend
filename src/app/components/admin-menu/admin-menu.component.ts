import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-admin-menu',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './admin-menu.component.html',
  styleUrl: './admin-menu.component.css',
})
export class AdminMenuComponent {
  links = [
    { path: '/admin/recursos', label: 'Recursos' },
    { path: '/admin/categorias', label: 'Categorías' },
    { path: '/admin/tipos-recursos', label: 'Tipos' },
    { path: '/admin/idiomas', label: 'Idiomas' },
    { path: '/admin/paises', label: 'Países' },
    { path: '/admin/paises-idiomas', label: 'País-Idioma' },
    { path: '/admin/traducciones-biblicas', label: 'Traducciones' },
    { path: '/admin/usuarios', label: 'Usuarios' },
  ];
}
