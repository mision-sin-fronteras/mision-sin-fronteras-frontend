import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { PreferenciasService } from '../../service/preferencias.service';
import { SessionService } from '../../service/session.service';
import { TraduccionBiblicaService } from '../../service/traduccion-biblica.service';
import { mensajeError, TraduccionBiblica } from '../../model';
import { PreferenciasLectura } from '../../model/PreferenciasLectura';

@Component({
    selector: 'app-lectura-config',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, RouterLink],
    templateUrl: './lectura-config.component.html',
    styleUrl: './lectura-config.component.css',
})
export class LecturaConfigComponent implements OnInit {
    private readonly prefsApi = inject(PreferenciasService);
    private readonly tradApi = inject(TraduccionBiblicaService);
    private readonly session = inject(SessionService);

    readonly prefs = this.prefsApi.prefs;
    readonly coloresResaltado = ['#B388E3', '#75B9EA', '#80CFA5', '#F4C66A', '#F18B91'];
    readonly coloresJesus = ['#E57373', '#B91C1C', '#F18B91', '#F4C66A', '#75B9EA'];

    readonly versiones = signal<TraduccionBiblica[]>([]);
    readonly error = signal('');
    readonly guardado = signal(false);

    ngOnInit(): void {
        this.prefsApi.obtener().subscribe({ error: e => this.error.set(mensajeError(e)) });

        const idiomaId = this.session.idioma()?.idiomaId;
        const validas = (l: TraduccionBiblica[]) => l.filter(t => t.activo !== false && !!t.codigoExterno);
        if (idiomaId) {
            this.tradApi.porIdioma(idiomaId).subscribe({
                next: lista => {
                    const propias = validas(lista);
                    if (propias.length > 0) {
                        this.versiones.set(propias);
                    } else {
                        this.tradApi.listar().subscribe(todas => this.versiones.set(validas(todas)));
                    }
                },
            });
        }
    }

    // Cada cambio se guarda enseguida
    cambiar(cambios: Partial<PreferenciasLectura>): void {
        this.error.set('');
        this.prefsApi.guardar({ ...this.prefs(), ...cambios }).subscribe({
            next: () => {
                this.guardado.set(true);
                setTimeout(() => this.guardado.set(false), 1500);
            },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    numero(evento: Event): number {
        return Number((evento.target as HTMLInputElement).value);
    }
}
