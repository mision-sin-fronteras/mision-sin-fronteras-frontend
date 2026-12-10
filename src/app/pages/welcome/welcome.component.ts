import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { PaisService } from '../../service/pais.service';
import { PaisIdiomaService } from '../../service/pais-idioma.service';
import { SessionService } from '../../service/session.service';
import { Idioma, Pais } from '../../model';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Paso 1: elegir país (select con buscador). Paso 2: elegir idioma entre los de ese país (PAIS_IDIOMA).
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

    readonly paises = signal<Pais[]>([]);
    readonly query = signal('');
    readonly open = signal(false);
    readonly pais = signal<Pais | null>(null);
    readonly idiomas = signal<Idioma[]>([]);
    readonly idioma = signal<Idioma | null>(null);
    readonly cargando = signal(false);

    readonly filtrados = computed(() => this.paises().filter(p => norm(p.nombre ?? '').includes(norm(this.query()))));

    ngOnInit(): void {
        this.paisSrv.listar().subscribe(p =>
            this.paises.set(p.filter(x => x.activo !== false).sort((a, b) => (a.nombre ?? '').localeCompare(b.nombre ?? ''))));
    }

    elegirPais(p: Pais): void {
        this.pais.set(p); this.query.set(p.nombre ?? ''); this.open.set(false);
        this.idioma.set(null); this.idiomas.set([]); this.cargando.set(true);
        this.piSrv.porPais(p.paisId!).subscribe({
            next: lista => {
                // principal primero; solo idiomas activos
                const langs = [...lista]
                    .sort((a, b) => Number(b.esPrincipal) - Number(a.esPrincipal))
                    .map(x => x.idioma!)
                    .filter(i => i && i.activo !== false);
                this.idiomas.set(langs);
                if (langs.length === 1) this.idioma.set(langs[0]); // un solo idioma: se elige solo
                this.cargando.set(false);
            },
            error: () => this.cargando.set(false),
        });
    }

    continuar(): void {
        this.session.elegir(this.pais()!, this.idioma()!);
        this.router.navigate(['/home']);
    }
}
