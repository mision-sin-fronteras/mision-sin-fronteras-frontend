import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { I18nService } from './service/i18n.service';
import { SessionService } from './service/session.service';
import { AuthService } from './service/auth.service';

interface EnlaceMenu {
    path: string;
    nav?: number;            // posición del texto en i18n.nav()
    key?: string;            // o clave de texto en i18n.t()
    soloLogueado?: boolean;  // sin sesión se ve apagado y avisa al tocarlo
}

@Component({
    selector: 'app-root',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
})
export class AppComponent {
    readonly i18n = inject(I18nService);
    readonly session = inject(SessionService);
    readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    readonly links: EnlaceMenu[] = [
        { path: '/home', nav: 0 },
        { path: '/path', nav: 1 },
        { path: '/verses', nav: 2 },
        { path: '/videos', nav: 3 },
        { path: '/devocional', key: 'myDevotional', soloLogueado: true },
        { path: '/more', nav: 4 },
    ];

    readonly aviso = signal(false);
    private temporizador: ReturnType<typeof setTimeout> | null = null;

    private readonly url = toSignal(
        this.router.events.pipe(
            filter(e => e instanceof NavigationEnd),
            map(() => this.router.url)
        ),
        { initialValue: this.router.url }
    );

    readonly showNav = computed(
        () => !!this.session.idioma() && !/^\/(welcome|login|admin)/.test(this.url())
    );

    texto(l: EnlaceMenu): string {
        return l.key ? this.i18n.t(l.key) : this.i18n.nav()[l.nav!];
    }

    // Se toca una opción que requiere sesión sin haber ingresado
    avisar(): void {
        this.aviso.set(true);
        this.cancelarTemporizador();
        this.temporizador = setTimeout(() => this.aviso.set(false), 6000);
    }

    cerrarAviso(): void {
        this.cancelarTemporizador();
        this.aviso.set(false);
    }

    irALogin(): void {
        this.cerrarAviso();
        this.router.navigate(['/login'], { queryParams: { returnUrl: '/devocional' } });
    }

    private cancelarTemporizador(): void {
        if (this.temporizador) {
            clearTimeout(this.temporizador);
            this.temporizador = null;
        }
    }
}