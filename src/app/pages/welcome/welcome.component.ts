
import {
    ChangeDetectionStrategy,
    Component,
    OnInit,
    computed,
    inject,
    signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { PaisService } from '../../service/pais.service';
import { PaisIdiomaService } from '../../service/pais-idioma.service';
import { SessionService } from '../../service/session.service';
import { Idioma, Pais } from '../../model';

const norm = (s: string) =>
    s.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

@Component({
    selector: 'app-welcome',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule],
    templateUrl: './welcome.component.html',
    styleUrl: './welcome.component.css',
})
export class WelcomeComponent implements OnInit {

    private readonly paisSrv = inject(PaisService);
    private readonly piSrv = inject(PaisIdiomaService);
    private readonly session = inject(SessionService);
    private readonly router = inject(Router);
    private readonly location = inject(Location);

    readonly paises = signal<Pais[]>([]);
    readonly query = signal('');
    readonly open = signal(false);

    readonly pais = signal<Pais | null>(null);
    readonly idiomas = signal<Idioma[]>([]);
    readonly idioma = signal<Idioma | null>(null);

    readonly cargando = signal(false);
    readonly modoCambio = signal(false);

    readonly filtrados = computed(() =>
        this.paises().filter(p =>
            norm(p.nombre ?? '').includes(norm(this.query()))
        )
    );

    ngOnInit(): void {

        // Determina si el usuario está cambiando su configuración.
        this.modoCambio.set(
            history.state?.cambiarIdioma === true &&
            this.session.idioma() !== null
        );

        // Carga los países disponibles.
        this.paisSrv.listar().subscribe({
            next: lista => {
                this.paises.set(
                    lista
                        .filter(p => p.activo !== false)
                        .sort((a, b) =>
                            (a.nombre ?? '').localeCompare(a.nombre ?? '')
                        )
                );
            },
            error: err => {
                console.error('Error cargando países:', err);
            }
        });
    }

    // Convierte el código ISO en una bandera.
    bandera(codigoIso?: string): string {

        const codigo = (codigoIso ?? '').trim().toUpperCase();

        if (!/^[A-Z]{2}$/.test(codigo)) {
            return '🌐';
        }

        return String.fromCodePoint(
            ...Array.from(codigo, letra =>
                127397 + letra.charCodeAt(0)
            )
        );
    }

    // Convierte el código ISO en una clase de bandera.
    codigoBandera(codigoIso?: string): string {

        const codigo = (codigoIso ?? '').trim().toLowerCase();

        return /^[a-z]{2}$/.test(codigo)
            ? `fi fi-${codigo}`
            : '';
    }

    // Selecciona un país y carga sus idiomas.
    elegirPais(p: Pais): void {

        this.pais.set(p);
        this.query.set(p.nombre ?? '');
        this.open.set(false);

        this.idioma.set(null);
        this.idiomas.set([]);

        this.cargando.set(true);

        this.piSrv.porPais(p.paisId!).subscribe({

            next: lista => {

                const langs = [...lista]
                    .sort((a, b) =>
                        Number(b.esPrincipal) - Number(a.esPrincipal)
                    )
                    .map(x => x.idioma!)
                    .filter(i => i && i.activo !== false);

                this.idiomas.set(langs);

                // Selecciona automáticamente si existe un solo idioma.
                if (langs.length === 1) {
                    this.idioma.set(langs[0]);
                }

                this.cargando.set(false);
            },

            error: err => {
                console.error('Error cargando idiomas:', err);
                this.cargando.set(false);
            }
        });
    }

    // Limpia la selección para buscar otro país.
    limpiarPais(): void {

        this.pais.set(null);
        this.query.set('');

        this.idioma.set(null);
        this.idiomas.set([]);

        this.cargando.set(false);
        this.open.set(true);
    }

    // Guarda la selección y continúa.
    continuar(): void {

        if (!this.pais() || !this.idioma() || this.cargando()) {
            return;
        }

        this.session.elegir(
            this.pais()!,
            this.idioma()!
        );

        if (this.modoCambio()) {
            this.location.back();
        } else {
            this.router.navigate(['/home']);
        }
    }

    // Cancela el cambio y vuelve a la pantalla anterior.
    volver(): void {
        this.location.back();
    }
}
