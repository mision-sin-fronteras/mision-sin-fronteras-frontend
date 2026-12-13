import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';


import { AuthService } from '../../service/auth.service';
import { BibliaService } from '../../service/biblia.service';
import { I18nService } from '../../service/i18n.service';
import { SessionService } from '../../service/session.service';
import { TraduccionBiblicaService } from '../../service/traduccion-biblica.service';
import { mensajeError, TraduccionBiblica } from '../../model';
import { LibroBiblico } from '../../model/LibroBiblico';
import { BloqueApi, CapituloBiblico, CapituloResumen, EnlaceCapitulo } from '../../model/CapituloBiblico';

interface Parte {
    texto: string;
    id?: string;        // verseId, ej. 'JHN.3.16'
    numero?: boolean;   // número de versículo
    jesus?: boolean;    // palabras de Jesús
}

interface Parrafo {
    clase: 'texto' | 'titulo' | 'nota' | 'poesia' | 'vacio';
    sangria: number;
    partes: Parte[];
}

type Panel = 'ninguno' | 'versiones' | 'libros' | 'capitulos';

const NUEVO_TESTAMENTO = new Set(['MAT', 'MRK', 'LUK', 'JHN', 'ACT', 'ROM', '1CO', '2CO', 'GAL', 'EPH', 'PHP', 'COL',
    '1TH', '2TH', '1TI', '2TI', 'TIT', 'PHM', 'HEB', 'JAS', '1PE', '2PE', '1JN', '2JN', '3JN', 'JUD', 'REV']);
// Introducciones, glosarios y otros "libros" que no tienen capítulos para leer
const NO_LIBROS = new Set(['FRT', 'INT', 'BAK', 'CNC', 'GLO', 'TDX', 'NDX', 'OTH',
    'XXA', 'XXB', 'XXC', 'XXD', 'XXE', 'XXF', 'XXG']);
const ESTILOS_TITULO = new Set(['s', 's1', 's2', 's3', 'ms', 'ms1', 'ms2', 'mt', 'mt1', 'mt2', 'mt3']);
const ESTILOS_NOTA = new Set(['r', 'sr', 'mr', 'd', 'rem', 'cl']);

const sinAcentos = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const numeroDe = (verseId: string) => Number(verseId.split('.').pop());
const esNumero = (s?: string) => !!s && /^\d+$/.test(s);

function aRangos(nums: number[]): string {
    const orden = [...new Set(nums)].sort((a, b) => a - b);
    const partes: string[] = [];
    let i = 0;
    while (i < orden.length) {
        let j = i;
        while (j + 1 < orden.length && orden[j + 1] === orden[j] + 1) {
            j++;
        }
        partes.push(j > i ? `${orden[i]}-${orden[j]}` : `${orden[i]}`);
        i = j + 1;
    }
    return partes.join(', ');
}

function recoger(items: BloqueApi[], jesus: boolean): Parte[] {
    const partes: Parte[] = [];
    for (const it of items) {
        if (it.type === 'text') {
            if (it.text) {
                partes.push({ texto: it.text, id: it.attrs?.verseId, jesus });
            }
        } else if (it.name === 'verse') {
            partes.push({ texto: it.attrs?.number ?? '', numero: true });
        } else if (it.name !== 'note') {
            partes.push(...recoger(it.items ?? [], jesus || it.attrs?.style === 'wj'));
        }
    }
    return partes;
}

// Convierte el JSON de API.Bible en párrafos con versículos que se pueden tocar
function construirParrafos(bloques: BloqueApi[]): Parrafo[] {
    const resultado: Parrafo[] = [];
    for (const b of bloques ?? []) {
        if (b.type !== 'tag') {
            continue;
        }
        const estilo = b.attrs?.style ?? 'p';
        const partes = recoger(b.items ?? [], false);
        let clase: Parrafo['clase'] = 'texto';
        let sangria = 0;
        if (ESTILOS_TITULO.has(estilo)) {
            clase = 'titulo';
        } else if (ESTILOS_NOTA.has(estilo)) {
            clase = 'nota';
        } else if (estilo === 'b') {
            clase = 'vacio';
        } else if (/^q\d?$/.test(estilo)) {
            clase = 'poesia';
            sangria = Number(estilo.slice(1) || 1);
        }
        if (clase !== 'vacio' && partes.length === 0) {
            continue;
        }
        resultado.push({ clase, sangria, partes });
    }
    return resultado;
}

@Component({
    selector: 'app-biblia',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule],
    templateUrl: './biblia.component.html',
    styleUrl: './biblia.component.css',
})
export class BibliaComponent implements OnInit {
    readonly i18n = inject(I18nService);
    private readonly api = inject(BibliaService);
    private readonly tradApi = inject(TraduccionBiblicaService);
    private readonly session = inject(SessionService);
    private readonly auth = inject(AuthService);

    readonly colores = ['#fde68a', '#bbf7d0', '#bfdbfe', '#fbcfe8'];

    readonly traducciones = signal<TraduccionBiblica[]>([]);
    readonly enMiIdioma = signal(true);
    readonly traduccion = signal<TraduccionBiblica | null>(null);
    readonly libros = signal<LibroBiblico[]>([]);
    readonly libroElegido = signal<LibroBiblico | null>(null);
    readonly capitulos = signal<CapituloResumen[]>([]);
    readonly capitulo = signal<CapituloBiblico | null>(null);
    readonly parrafos = signal<Parrafo[]>([]);

    readonly panel = signal<Panel>('ninguno');
    readonly cargando = signal(false);
    readonly error = signal('');
    readonly busquedaLibro = signal('');
    readonly busquedaVersion = signal('');

    readonly seleccion = signal<string[]>([]);
    readonly marcas = signal<Record<string, string>>({});
    readonly tamano = signal(19);
    readonly copiado = signal(false);

    readonly versionesFiltradas = computed(() => {
        const q = sinAcentos(this.busquedaVersion().trim());
        return this.traducciones().filter(t => !q || sinAcentos(`${t.nombre} ${t.abreviatura}`).includes(q));
    });

    private readonly librosFiltrados = computed(() => {
        const q = sinAcentos(this.busquedaLibro().trim());
        return this.libros().filter(l => !q || sinAcentos(l.name).includes(q));
    });
    readonly antiguo = computed(() => this.librosFiltrados().filter(l => !NUEVO_TESTAMENTO.has(l.id)));
    readonly nuevo = computed(() => this.librosFiltrados().filter(l => NUEVO_TESTAMENTO.has(l.id)));

    readonly previo = computed(() => this.enlaceValido(this.capitulo()?.previous));
    readonly siguiente = computed(() => this.enlaceValido(this.capitulo()?.next));

    readonly referenciaSeleccion = computed(() => {
        const ids = this.seleccion();
        return ids.length ? `${this.capitulo()?.reference ?? ''}:${aRangos(ids.map(numeroDe))}` : '';
    });

    ngOnInit(): void {
        this.tamano.set(this.leer<number>('biblia:fuente', 19));
        this.marcas.set(this.leer<Record<string, string>>(this.claveMarcas(), {}));

        const idiomaId = this.session.idioma()?.idiomaId;
        if (!idiomaId) {
            return;
        }
        this.tradApi.porIdioma(idiomaId).subscribe({
            next: lista => {
                const propias = lista.filter(t => t.activo !== false && !!t.codigoExterno);
                if (propias.length > 0) {
                    this.iniciar(propias, true);
                } else {
                    // Sin Biblias en su idioma: se ofrecen todas las disponibles
                    this.tradApi.listar().subscribe({
                        next: todas => this.iniciar(todas.filter(t => t.activo !== false && !!t.codigoExterno), false),
                        error: e => this.error.set(mensajeError(e)),
                    });
                }
            },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    // ---------- selección de versión, libro y capítulo ----------
    elegirTraduccion(t: TraduccionBiblica, inicial = false): void {
        this.traduccion.set(t);
        this.panel.set('ninguno');
        this.error.set('');
        this.cargando.set(true);
        this.api.libros(this.bibleId()).subscribe({
            next: libros => {
                this.libros.set(libros.filter(l => !NO_LIBROS.has(l.id)));
                const ultimo = this.leer<{ bibleId?: string; capituloId?: string }>('biblia:ultimo', {});
                const destino = this.capitulo()?.id ?? (inicial ? ultimo.capituloId : undefined) ?? 'JHN.1';
                this.cargarCapitulo(destino, true);
            },
            error: e => {
                this.cargando.set(false);
                this.error.set(mensajeError(e));
            },
        });
    }

    abrirLibros(): void {
        this.busquedaLibro.set('');
        this.panel.set('libros');
    }

    abrirVersiones(): void {
        this.busquedaVersion.set('');
        this.panel.set('versiones');
    }

    abrirLibro(libro: LibroBiblico): void {
        this.libroElegido.set(libro);
        this.capitulos.set([]);
        this.panel.set('capitulos');
        this.api.capitulos(this.bibleId(), libro.id).subscribe({
            next: lista => this.capitulos.set(lista.filter(c => esNumero(c.number))),
            error: e => this.error.set(mensajeError(e)),
        });
    }

    elegirCapitulo(c: CapituloResumen): void {
        this.panel.set('ninguno');
        this.cargarCapitulo(c.id);
    }

    irA(enlace: EnlaceCapitulo): void {
        this.cargarCapitulo(enlace.id);
    }

    // ---------- lectura ----------
    private cargarCapitulo(capituloId: string, conRespaldo = false): void {
        this.cargando.set(true);
        this.error.set('');
        this.api.capitulo(this.bibleId(), capituloId).subscribe({
            next: cap => {
                this.capitulo.set(cap);
                this.parrafos.set(construirParrafos(cap.content));
                this.libroElegido.set(this.libros().find(l => l.id === cap.bookId) ?? null);
                this.seleccion.set([]);
                this.cargando.set(false);
                this.guardar('biblia:ultimo', { bibleId: this.bibleId(), capituloId: cap.id });
                this.api.reportarFums(cap.fumsToken);
                window.scrollTo({ top: 0 });
            },
            error: e => {
                const primero = this.libros()[0];
                if (conRespaldo && primero && capituloId !== `${primero.id}.1`) {
                    // Esta versión no tiene ese capítulo (por ejemplo, solo trae el Nuevo Testamento)
                    this.cargarCapitulo(`${primero.id}.1`);
                    return;
                }
                this.cargando.set(false);
                this.error.set(mensajeError(e));
            },
        });
    }

    textoDe(p: Parrafo): string {
        return p.partes.map(x => x.texto).join('');
    }

    cambiarTamano(paso: number): void {
        this.tamano.update(t => Math.min(30, Math.max(15, t + paso)));
        this.guardar('biblia:fuente', this.tamano());
    }

    // ---------- versículos tocados ----------
    alternar(id?: string): void {
        if (!id) {
            return;
        }
        this.seleccion.update(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
    }

    marcar(color: string | null): void {
        this.marcas.update(m => {
            const nuevo = { ...m };
            this.seleccion().forEach(id => {
                if (color) {
                    nuevo[id] = color;
                } else {
                    delete nuevo[id];
                }
            });
            return nuevo;
        });
        this.guardar(this.claveMarcas(), this.marcas());
        this.seleccion.set([]);
    }

    async copiar(): Promise<void> {
        try {
            await navigator.clipboard.writeText(this.textoCompartible());
            this.copiado.set(true);
            setTimeout(() => this.copiado.set(false), 2000);
        } catch {
            this.error.set('No se pudo copiar el texto.');
        }
    }

    compartir(): void {
        window.open(`https://wa.me/?text=${encodeURIComponent(this.textoCompartible())}`, '_blank');
    }

    private textoCompartible(): string {
        const elegidos = new Set(this.seleccion());
        const porVersiculo = new Map<string, string>();
        for (const p of this.parrafos()) {
            for (const x of p.partes) {
                if (x.id && elegidos.has(x.id)) {
                    porVersiculo.set(x.id, (porVersiculo.get(x.id) ?? '') + x.texto);
                }
            }
        }
        const texto = [...porVersiculo.entries()]
            .sort((a, b) => numeroDe(a[0]) - numeroDe(b[0]))
            .map(([, t]) => t.trim())
            .join(' ');
        return `“${texto}” — ${this.referenciaSeleccion()} (${this.traduccion()?.abreviatura ?? ''})`;
    }

    // ---------- utilidades ----------
    bibleId(): string {
        return this.traduccion()?.codigoExterno ?? '';
    }

    private iniciar(lista: TraduccionBiblica[], enIdioma: boolean): void {
        this.traducciones.set(lista);
        this.enMiIdioma.set(enIdioma);
        if (lista.length === 0) {
            return;
        }
        const ultimo = this.leer<{ bibleId?: string }>('biblia:ultimo', {});
        const elegida = lista.find(t => t.codigoExterno === ultimo.bibleId) ?? lista[0];
        this.elegirTraduccion(elegida, true);
    }

    private enlaceValido(e?: EnlaceCapitulo): EnlaceCapitulo | null {
        return e && esNumero(e.number) ? e : null;
    }

    private claveMarcas(): string {
        return `biblia:marcas:${this.auth.userName() ?? 'anonimo'}`;
    }

    private leer<T>(clave: string, porDefecto: T): T {
        try {
            const raw = localStorage.getItem(clave);
            return raw ? (JSON.parse(raw) as T) : porDefecto;
        } catch {
            return porDefecto;
        }
    }

    private guardar(clave: string, valor: unknown): void {
        try {
            localStorage.setItem(clave, JSON.stringify(valor));
        } catch {
            /* almacenamiento bloqueado o lleno: no es grave */
        }
    }
}