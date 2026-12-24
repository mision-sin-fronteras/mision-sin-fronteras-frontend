
import { ChangeDetectionStrategy, Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '../../service/i18n.service';
import { RecursoService } from '../../service/recurso.service';
import { SessionService } from '../../service/session.service';
import { Recurso, TIPO } from '../../model';

@Component({
    selector: 'app-path',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    templateUrl: './path.component.html',
    styleUrl: './path.component.css',
})
export class PathComponent implements OnInit {
    readonly i18n = inject(I18nService);
    readonly session = inject(SessionService);
    private readonly api = inject(RecursoService);

    readonly lista = signal<Recurso[]>([]);

    hechos = () => this.lista().filter(
        r => this.session.leidos().includes(r.recursoId!)
    ).length;

    progreso = () => (
        this.lista().length
            ? (this.hechos() / this.lista().length) * 100
            : 0
    );

    readonly recorridoCompletado = computed(() =>
        this.lista().length > 0 &&
        this.hechos() === this.lista().length
    );

    ngOnInit(): void {
        this.api.publicados(
            this.session.idioma()!.idiomaId!,
            TIPO.DEVOCIONAL
        ).subscribe(r => this.lista.set(r));
    }
}
