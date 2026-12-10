import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';

import { I18nService } from '../../service/i18n.service';
import { RecursoService } from '../../service/recurso.service';
import { SessionService } from '../../service/session.service';
import { Recurso, TIPO } from '../../model';

@Component({
    selector: 'app-videos',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './videos.component.html',
    styleUrl: './videos.component.css',
})
export class VideosComponent implements OnInit {
    readonly i18n = inject(I18nService);
    private readonly session = inject(SessionService);
    private readonly api = inject(RecursoService);
    readonly videos = signal<Recurso[]>([]);

    ngOnInit(): void {
        this.api.publicados(this.session.idioma()!.idiomaId!, TIPO.VIDEO).subscribe(v => this.videos.set(v));
    }
}
