import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { I18nService } from '../../service/i18n.service';
import { RecursoService } from '../../service/recurso.service';
import { SessionService } from '../../service/session.service';
import { Recurso, TIPO } from '../../model';

@Component({
    selector: 'app-path-detail',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    templateUrl: './path-detail.component.html',
    styleUrl: './path-detail.component.css',
})
export class PathDetailComponent implements OnInit {
    readonly i18n = inject(I18nService);
    readonly session = inject(SessionService);
    private readonly api = inject(RecursoService);
    private readonly route = inject(ActivatedRoute);

    readonly lista = signal<Recurso[]>([]);
    readonly id = signal(0);
    readonly indice = computed(() => this.lista().findIndex(r => r.recursoId === this.id()));
    readonly actual = computed(() => this.lista()[this.indice()] ?? null);
    readonly anterior = computed(() => this.lista()[this.indice() - 1] ?? null);
    readonly siguiente = computed(() => this.lista()[this.indice() + 1] ?? null);
    // La descripción del recurso se muestra en párrafos (separados por saltos de línea)
    readonly parrafos = computed(() => (this.actual()?.descripcion ?? '').split(/\n+/).map(p => p.trim()).filter(Boolean));

    ngOnInit(): void {
        this.api.publicados(this.session.idioma()!.idiomaId!, TIPO.DEVOCIONAL).subscribe(r => this.lista.set(r));
        this.route.paramMap.subscribe(p => { this.id.set(Number(p.get('id'))); window.scrollTo(0, 0); });
    }
}
