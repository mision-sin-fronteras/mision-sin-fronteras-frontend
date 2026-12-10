import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';

import { I18nService } from '../../service/i18n.service';
import { RecursoService } from '../../service/recurso.service';
import { SessionService } from '../../service/session.service';
import { Recurso, TIPO } from '../../model';

@Component({
    selector: 'app-verses',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './verses.component.html',
    styleUrl: './verses.component.css',
})
export class VersesComponent implements OnInit {
    readonly i18n = inject(I18nService);
    private readonly session = inject(SessionService);
    private readonly api = inject(RecursoService);
    readonly versiculos = signal<Recurso[]>([]);

    ngOnInit(): void {
        this.api.publicados(this.session.idioma()!.idiomaId!, TIPO.VERSICULO).subscribe(v => this.versiculos.set(v));
    }

    compartir(v: Recurso): void {
        const texto = `“${v.descripcion}” — ${v.referenciaExterna}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank');
    }
}
