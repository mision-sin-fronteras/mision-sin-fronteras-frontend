import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';


import { AuthService } from '../../service/auth.service';
import { AudioBiblia, AudioCapitulo, BibliaService } from '../../service/biblia.service';
import { I18nService } from '../../service/i18n.service';
import { PreferenciasService } from '../../service/preferencias.service';
import { SessionService } from '../../service/session.service';
import { TraduccionBiblicaService } from '../../service/traduccion-biblica.service';
import { VersiculoService } from '../../service/versiculo.service';
import { BloqueApi, CapituloBiblico, CapituloResumen, EnlaceCapitulo } from '../../model/CapituloBiblico';
import { mensajeError, TraduccionBiblica } from '../../model';
import { LibroBiblico } from '../../model/LibroBiblico';
import { VersiculoMarcado } from '../../model/VersiculoMarcado';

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
const PALETA = ['#B388E3', '#75B9EA', '#80CFA5', '#F4C66A', '#F18B91'];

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

// [16, 17, 18, 20] -> [[16, 18], [20, 20]]
function agruparConsecutivos(nums: number[]): [number, number][] {
    const orden = [...new Set(nums)].sort((a, b) => a - b);
    const rangos: [number, number][] = [];
    for (const n of orden) {
        const ultimo = rangos[rangos.length - 1];
        if (ultimo && n === ultimo[1] + 1) {
            ultimo[1] = n;
        } else {
            rangos.push([n, n]);
        }
    }
    return rangos;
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
    imports: [FormsModule, RouterLink],
    templateUrl: './biblia.component.html',
    styleUrl: './biblia.component.css',
})
export class BibliaComponent implements OnInit {
    readonly i18n = inject(I18nService);
    private readonly api = inject(BibliaService);
    private readonly tradApi = inject(TraduccionBiblicaService);
    private readonly session = inject(SessionService);
    readonly auth = inject(AuthService);
    private readonly route = inject(ActivatedRoute);
    private readonly versiculoApi = inject(VersiculoService);
    readonly prefsSrv = inject(PreferenciasService);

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
    readonly copiado = signal(false);

    // Marcas del usuario en el capítulo abierto (se guardan en la base de datos)
    readonly resaltados = signal<Record<number, string>>({});
    readonly guardadosCap = signal<VersiculoMarcado[]>([]);
    readonly avisoLogin = signal(false);

    readonly audios = signal<AudioBiblia[]>([]);
    readonly audioElegido = signal<AudioBiblia | null>(null);
    readonly audioUrl = signal('');
    readonly audioError = signal('');
    readonly velocidadAudio = signal(1);
    readonly marcasAudio = signal<AudioCapitulo['timecodes']>([]);
    readonly reproduciendoAudio = signal(false);


    private readonly tamanoLocal = signal(21);
    readonly tamano = computed(() => (this.auth.isLoggedIn() ? this.prefsSrv.prefs().tamanoLetra : this.tamanoLocal()));

    // El color elegido en la configuración va primero
    readonly paleta = computed(() => {
        const preferido = this.prefsSrv.prefs().colorResaltado;
        return [preferido, ...PALETA.filter(c => c.toLowerCase() !== preferido.toLowerCase())];
    });

    readonly numerosSeleccion = computed(() => this.seleccion().map(numeroDe).sort((a, b) => a - b));
    readonly todosGuardados = computed(() => {
        const nums = this.numerosSeleccion();
        return nums.length > 0 && nums.every(n => this.guardadosCap().some(g => n >= g.versiculoInicio && n <= g.versiculoFin));
    });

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
        this.tamanoLocal.set(this.leer<number>('biblia:fuente', 21));
        this.api.audiosDisponibles('spa').subscribe({ next: a => this.audios.set(a ?? []), error: () => this.audios.set([]) });

        if (this.auth.isLoggedIn()) {
            // Primero las preferencias (versión predeterminada, colores...) y después las versiones
            this.prefsSrv.obtener().subscribe({
                next: () => this.cargarTraducciones(),
                error: () => this.cargarTraducciones(),
            });
        } else {
            this.cargarTraducciones();
        }
    }

    private cargarTraducciones(): void {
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
                const pedido = inicial ? this.route.snapshot.queryParamMap.get('c') : null;
                const destino = this.capitulo()?.id ?? pedido ?? (inicial ? ultimo.capituloId : undefined) ?? 'JHN.1';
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
                this.cargarMarcas(cap);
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
        const nuevo = Math.min(30, Math.max(15, this.tamano() + paso));
        if (this.auth.isLoggedIn()) {
            this.prefsSrv.guardar({ ...this.prefsSrv.prefs(), tamanoLetra: nuevo }).subscribe({ error: () => undefined });
        } else {
            this.tamanoLocal.set(nuevo);
            this.guardar('biblia:fuente', nuevo);
        }
    }

    colorDe(id?: string): string | null {
        return id ? this.resaltados()[numeroDe(id)] ?? null : null;
    }

    colorJesus(jesus?: boolean): string | null {
        const p = this.prefsSrv.prefs();
        return jesus && p.palabrasJesusActivadas ? p.colorPalabrasJesus : null;
    }

    // ---------- versículos tocados ----------
    alternar(id?: string): void {
        if (!id) {
            return;
        }
        this.seleccion.update(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
    }

    private requiereLogin(): boolean {
        if (this.auth.isLoggedIn()) {
            return true;
        }
        this.avisoLogin.set(true);
        return false;
    }

    private cargarMarcas(cap: CapituloBiblico): void {
        this.resaltados.set({});
        this.guardadosCap.set([]);
        this.avisoLogin.set(false);
        if (!this.auth.isLoggedIn()) {
            return;
        }
        const capitulo = Number(cap.number);
        this.versiculoApi.resaltados(cap.bookId, capitulo).subscribe({
            next: lista => {
                const mapa: Record<number, string> = {};
                lista.forEach(r => {
                    for (let n = r.versiculoInicio; n <= r.versiculoFin; n++) {
                        mapa[n] = r.color ?? '';
                    }
                });
                this.resaltados.set(mapa);
            },
            error: () => undefined,
        });
        this.versiculoApi.guardados(cap.bookId, capitulo).subscribe({
            next: lista => this.guardadosCap.set(lista),
            error: () => undefined,
        });
    }

   resaltar(color: string): void {
    const cap = this.capitulo();
    const t = this.traduccion();

    if (!cap || !t || !this.requiereLogin()) {
        return;
    }

    const numeros = this.numerosSeleccion();
    const seleccionAnterior = [...this.seleccion()];
    const marcasAnteriores = { ...this.resaltados() };

    // 1. Mostrar el resaltado inmediatamente, sin esperar al servidor.
    this.resaltados.update(marcas => {
        const nuevas = { ...marcas };

        numeros.forEach(numero => {
            nuevas[numero] = color;
        });

        return nuevas;
    });

    // Limpiar la selección visual inmediatamente.
    this.seleccion.set([]);

    // 2. Guardar en la base de datos en segundo plano.
    this.versiculoApi.resaltar({
        traduccionId: t.traduccionId!,
        libroCodigo: cap.bookId,
        capitulo: Number(cap.number),
        versiculos: numeros,
        color,
    }).subscribe({
        next: () => {
            // El resaltado ya está aplicado. No hace falta recargarlo.
        },
        error: e => {
            // Si falla el servidor, restaurar el estado anterior.
            if (this.capitulo()?.id === cap.id) {
                this.resaltados.set(marcasAnteriores);
                this.seleccion.set(seleccionAnterior);
            }

            this.error.set(mensajeError(e));
        },
    });
}

    quitarResaltado(): void {
        const cap = this.capitulo();
        if (!cap || !this.requiereLogin()) {
            return;
        }
        this.versiculoApi.quitarResaltados(cap.bookId, Number(cap.number), this.numerosSeleccion()).subscribe({
            next: () => { this.cargarMarcas(cap); this.seleccion.set([]); },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    // Si todo lo elegido ya estaba guardado, lo quita; si no, lo guarda (en rangos de versículos seguidos)
    alternarGuardado(): void {
        const cap = this.capitulo();
        const t = this.traduccion();
        if (!cap || !t || !this.requiereLogin()) {
            return;
        }
        const nums = this.numerosSeleccion();
        const terminar = () => { this.cargarMarcas(cap); this.seleccion.set([]); };
        const fallo = (e: unknown) => this.error.set(mensajeError(e));

        if (this.todosGuardados()) {
            const ids = this.guardadosCap()
                .filter(g => nums.some(n => n >= g.versiculoInicio && n <= g.versiculoFin))
                .map(g => g.id);
            forkJoin(ids.map(id => this.versiculoApi.quitarGuardado(id))).subscribe({ next: terminar, error: fallo });
        } else {
            const rangos = agruparConsecutivos(nums);
            forkJoin(rangos.map(([ini, fin]) => this.versiculoApi.guardar({
                traduccionId: t.traduccionId!,
                libroCodigo: cap.bookId,
                capitulo: Number(cap.number),
                versiculoInicio: ini,
                versiculoFin: fin,
            }))).subscribe({ next: terminar, error: fallo });
        }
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

    cargarAudio(): void {
        const audio = this.audioElegido();
        const libro = this.libroElegido();
        const cap = this.capitulo();
        if (!audio || !libro || !cap) { this.audioError.set('Seleccioná una Biblia con audio.'); return; }
        this.audioError.set('');
        this.api.librosAudio(audio.id).subscribe({
            next: libros => {
                const libroAudio = libros.find(l => l.id === libro.id) ?? libros.find(l => l.name?.toLowerCase() === libro.name.toLowerCase());
                if (!libroAudio) { this.audioError.set('Este libro no está disponible en la grabación seleccionada.'); return; }
                this.api.capitulosAudio(audio.id, libroAudio.id).subscribe({
                    next: caps => {
                        const capAudio = caps.find(c => c.number === cap.number);
                        if (!capAudio) { this.audioError.set('Este capítulo no tiene audio disponible.'); return; }
                        this.api.capituloAudio(audio.id, capAudio.id).subscribe({
                            next: data => { this.audioUrl.set(data.resourceUrl); this.marcasAudio.set(data.timecodes ?? []); this.reproduciendoAudio.set(false); },
                            error: () => this.audioError.set('No se pudo obtener el audio del capítulo.')
                        });
                    }, error: () => this.audioError.set('No se pudieron consultar los capítulos de audio.')
                });
            }, error: () => this.audioError.set('No se pudieron consultar los libros de audio.')
        });
    }

    elegirAudio(id: string): void { this.audioElegido.set(this.audios().find(a => a.id === id) ?? null); this.audioUrl.set(''); this.audioError.set(''); }

    cambiarVelocidadAudio(valor: string): void { this.velocidadAudio.set(Number(valor) || 1); }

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
        // Prioridad: la pedida por la URL, la predeterminada del usuario, la última leída, la primera
        const ultimo = this.leer<{ bibleId?: string }>('biblia:ultimo', {});
        const pedida = Number(this.route.snapshot.queryParamMap.get('t'));
        const predeterminada = this.auth.isLoggedIn() ? this.prefsSrv.prefs().versionPredeterminadaId : null;
        const elegida = lista.find(t => t.traduccionId === pedida)
            ?? lista.find(t => t.traduccionId === predeterminada)
            ?? lista.find(t => t.codigoExterno === ultimo.bibleId)
            ?? lista[0];
        this.elegirTraduccion(elegida, true);
    }

    private enlaceValido(e?: EnlaceCapitulo): EnlaceCapitulo | null {
        return e && esNumero(e.number) ? e : null;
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
