import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, from, map, mergeMap, of } from 'rxjs';


import { VersiculoService } from '../../service/versiculo.service';
import { VersiculoMarcado } from '../../model/VersiculoMarcado';
import { PasajeBiblico } from '../../model/PasajeBiblico';
import { mensajeError } from '../../model';
import { BibliaService } from '../../service/biblia.service';

type Tipo = 'guardados' | 'resaltados';

interface Grupo {
    clave: string;
    ids: number[];
    traduccionId: number;
    bibleId: string;
    abreviatura: string;
    libroCodigo: string;
    libroNombre: string;
    libroOrden: number;
    capitulo: number;
    inicio: number;
    fin: number;
    color?: string;
    fecha: string;
    capituloId: string;
}

const pasajeDe = (g: Grupo) =>
    `${g.libroCodigo}.${g.capitulo}.${g.inicio}` + (g.fin > g.inicio ? `-${g.libroCodigo}.${g.capitulo}.${g.fin}` : '');

// Los resaltados se guardan de a un versículo: acá se juntan los consecutivos del mismo color en una sola tarjeta
function agrupar(items: VersiculoMarcado[], unir: boolean): Grupo[] {
    const orden = [...items].sort((a, b) =>
        a.libroOrden - b.libroOrden || a.capitulo - b.capitulo || a.versiculoInicio - b.versiculoInicio);
    const grupos: Grupo[] = [];
    for (const it of orden) {
        const ant = grupos[grupos.length - 1];
        if (unir && ant && ant.libroCodigo === it.libroCodigo && ant.capitulo === it.capitulo
            && ant.traduccionId === it.traduccionId && ant.color === it.color && it.versiculoInicio === ant.fin + 1) {
            ant.fin = it.versiculoFin;
            ant.ids.push(it.id);
            if ((it.fecha ?? '') > ant.fecha) {
                ant.fecha = it.fecha ?? ant.fecha;
            }
        } else {
            grupos.push({
                clave: `${it.traduccionId}|${it.libroCodigo}.${it.capitulo}.${it.versiculoInicio}`,
                ids: [it.id],
                traduccionId: it.traduccionId,
                bibleId: it.bibleId,
                abreviatura: it.abreviatura,
                libroCodigo: it.libroCodigo,
                libroNombre: it.libroNombre,
                libroOrden: it.libroOrden,
                capitulo: it.capitulo,
                inicio: it.versiculoInicio,
                fin: it.versiculoFin,
                color: it.color,
                fecha: it.fecha ?? '',
                capituloId: it.capituloId,
            });
        }
    }
    return grupos.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

@Component({
    selector: 'app-versiculos-marcados',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, RouterLink],
    templateUrl: './versiculos-marcados.component.html',
    styleUrl: './versiculos-marcados.component.css',
})
export class VersiculosMarcadosComponent implements OnInit {
    private readonly route = inject(ActivatedRoute);
    private readonly api = inject(VersiculoService);
    private readonly biblia = inject(BibliaService);

    // La ruta indica si se muestran los guardados o los resaltados
    readonly tipo: Tipo = this.route.snapshot.data['tipo'] === 'resaltados' ? 'resaltados' : 'guardados';

    readonly cargando = signal(true);
    readonly error = signal('');
    readonly libroFiltro = signal('');
    readonly grupos = signal<Grupo[]>([]);
    readonly textos = signal<Record<string, PasajeBiblico>>({});

    readonly libros = computed(() => {
        const vistos = new Map<string, { codigo: string; nombre: string; orden: number }>();
        this.grupos().forEach(g => vistos.set(g.libroCodigo, { codigo: g.libroCodigo, nombre: g.libroNombre, orden: g.libroOrden }));
        return [...vistos.values()].sort((a, b) => a.orden - b.orden);
    });

    readonly visibles = computed(() => this.grupos().filter(g => !this.libroFiltro() || g.libroCodigo === this.libroFiltro()));

    readonly derechos = computed(() => [...new Set(Object.values(this.textos()).map(p => p.copyright).filter((c): c is string => !!c))]);

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.cargando.set(true);
        const peticion = this.tipo === 'resaltados' ? this.api.resaltados() : this.api.guardados();
        peticion.subscribe({
            next: items => {
                const grupos = agrupar(items, this.tipo === 'resaltados');
                this.grupos.set(grupos);
                this.cargando.set(false);
                this.cargarTextos(grupos);
            },
            error: e => {
                this.cargando.set(false);
                this.error.set(mensajeError(e));
            },
        });
    }

    // El texto no se guarda en la base: se pide a API.Bible, de a 3 por vez
    private cargarTextos(grupos: Grupo[]): void {
        const pendientes = grupos.filter(g => !this.textos()[this.claveTexto(g)]);
        from(pendientes).pipe(
            mergeMap(g => this.biblia.pasaje(g.bibleId, pasajeDe(g)).pipe(
                map(p => ({ g, p })),
                catchError(() => of(null)),
            ), 3),
        ).subscribe(r => {
            if (r) {
                this.textos.update(t => ({ ...t, [this.claveTexto(r.g)]: r.p }));
                this.biblia.reportarFums(r.p.fumsToken);
            }
        });
    }

    claveTexto(g: Grupo): string {
        return `${g.bibleId}|${pasajeDe(g)}`;
    }

    textoDe(g: Grupo): string {
        return this.textos()[this.claveTexto(g)]?.content?.trim() ?? '';
    }

    referenciaDe(g: Grupo): string {
        return this.textos()[this.claveTexto(g)]?.reference
            ?? `${g.libroNombre} ${g.capitulo}:${g.inicio}${g.fin > g.inicio ? '-' + g.fin : ''}`;
    }

    quitar(g: Grupo): void {
        if (!confirm('¿Quitar este versículo de tu lista?')) {
            return;
        }
        const borrar = (id: number) => this.tipo === 'resaltados' ? this.api.quitarResaltado(id) : this.api.quitarGuardado(id);
        forkJoin(g.ids.map(borrar)).subscribe({
            next: () => this.cargar(),
            error: e => this.error.set(mensajeError(e)),
        });
    }
}
