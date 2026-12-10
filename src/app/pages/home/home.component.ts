import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '../../service/i18n.service';
import { RecursoService } from '../../service/recurso.service';
import { SessionService } from '../../service/session.service';
import { Recurso, TIPO } from '../../model';

@Component({
    selector: 'app-home',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    templateUrl: './home.component.html',
    styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
    readonly i18n = inject(I18nService);
    readonly session = inject(SessionService);
    private readonly api = inject(RecursoService);
    readonly versiculos = signal<Recurso[]>([]);

    

    // Un versículo distinto por día
    readonly versiculo = computed(() => {
        const l = this.versiculos();
        return l.length ? l[Math.floor(Date.now() / 86400000) % l.length] : null;
    });

   readonly destacados = signal<Recurso[]>([]);

ngOnInit(): void {
    const idiomaId = this.session.idioma()!.idiomaId!;
    this.api.publicados(idiomaId, TIPO.VERSICULO).subscribe(r => this.versiculos.set(r));
    this.api.publicados(idiomaId, TIPO.DEVOCIONAL).subscribe(r => this.destacados.set(r.slice(0, 3)));
}
}
