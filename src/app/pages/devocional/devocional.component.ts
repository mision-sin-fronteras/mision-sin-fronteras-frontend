import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, HostListener, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { I18nService } from '../../service/i18n.service';
import { NotaService } from '../../service/nota.service';
import { Nota } from '../../model/Nota';

const sinAcentos = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const aTexto = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

@Component({
    selector: 'app-devocional',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, DatePipe],
    templateUrl: './devocional.component.html',
    styleUrl: './devocional.component.css',
})
export class DevocionalComponent implements OnInit {
    readonly i18n = inject(I18nService);
    private readonly notaApi = inject(NotaService);
    private readonly destroyRef = inject(DestroyRef);

    private readonly editor = viewChild<ElementRef<HTMLDivElement>>('editor');

    readonly busqueda = signal('');
    readonly activaId = signal<string | null>(null);
    readonly titulo = signal('');
    readonly estado = signal<'guardado' | 'guardando'>('guardado');
    readonly palabras = signal(0);
    readonly error = signal('');

    readonly notas = computed(() => {
        const q = sinAcentos(this.busqueda().trim());
        const lista = this.notaApi.notas();
        return q ? lista.filter(n => sinAcentos(n.titulo + ' ' + aTexto(n.contenido)).includes(q)) : lista;
    });

    readonly fuentes = ['Arial', 'Georgia', 'Times New Roman', 'Verdana', 'Trebuchet MS', 'Courier New', 'Comic Sans MS'];
    readonly tamanos = [
        { valor: '2', nombre: 'Pequeño' },
        { valor: '3', nombre: 'Normal' },
        { valor: '4', nombre: 'Mediano' },
        { valor: '5', nombre: 'Grande' },
        { valor: '6', nombre: 'Muy grande' },
        { valor: '7', nombre: 'Enorme' },
    ];

    private temporizador: ReturnType<typeof setTimeout> | null = null;
    private rango: Range | null = null;

    constructor() {
        this.destroyRef.onDestroy(() => this.guardarAhora());
    }

    ngOnInit(): void {
        this.notaApi.cargar();
        const primera = this.notaApi.notas()[0];
        if (primera) {
            this.abrir(primera);
        }
    }

    // ---------- notas ----------
    abrir(nota: Nota): void {
        this.guardarAhora();
        this.activaId.set(nota.id);
        this.titulo.set(nota.titulo);
        const ed = this.editor()?.nativeElement;
        if (ed) {
            ed.innerHTML = nota.contenido;
        }
        this.contarPalabras();
        this.estado.set('guardado');
        this.error.set('');
    }

    nueva(): void {
        this.guardarAhora();
        this.abrir(this.notaApi.crear());
        this.editor()?.nativeElement.focus();
    }

    eliminar(): void {
        const id = this.activaId();
        if (!id || !confirm('¿Eliminar esta nota? No se puede deshacer.')) {
            return;
        }
        this.cancelarTemporizador();
        this.notaApi.eliminar(id);
        this.activaId.set(null);
        const siguiente = this.notaApi.notas()[0];
        if (siguiente) {
            this.abrir(siguiente);
        } else {
            const ed = this.editor()?.nativeElement;
            if (ed) {
                ed.innerHTML = '';
            }
        }
    }

    resumen(n: Nota): string {
        return aTexto(n.contenido).slice(0, 70);
    }

    exportar(): void {
        const ed = this.editor()?.nativeElement;
        if (!ed) {
            return;
        }
        const nombre = (this.titulo().trim() || 'nota').replace(/[\\/:*?"<>|]/g, '-');
        const blob = new Blob([`${this.titulo()}\n\n${ed.innerText}`], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${nombre}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // ---------- edición ----------
    alCambiarTitulo(valor: string): void {
        this.titulo.set(valor);
        this.alEscribir();
    }

    alEscribir(): void {
        this.estado.set('guardando');
        this.contarPalabras();
        this.cancelarTemporizador();
        this.temporizador = setTimeout(() => this.guardarAhora(), 600);
    }

    // Pega siempre como texto plano: evita traer formato (o código) de otras páginas
    pegar(evento: ClipboardEvent): void {
        evento.preventDefault();
        const texto = evento.clipboardData?.getData('text/plain') ?? '';
        document.execCommand('insertText', false, texto);
    }

    exec(comando: string, valor?: string): void {
        const ed = this.editor()?.nativeElement;
        if (!ed || !this.activaId()) {
            return;
        }
        ed.focus();
        this.restaurarSeleccion();
        document.execCommand('styleWithCSS', false, 'true');
        document.execCommand(comando, false, valor);
        this.alEscribir();
    }

    valorDe(evento: Event): string {
        return (evento.target as HTMLInputElement | HTMLSelectElement).value;
    }

    @HostListener('document:selectionchange')
    guardarSeleccion(): void {
        const sel = window.getSelection();
        const ed = this.editor()?.nativeElement;
        if (sel && sel.rangeCount > 0 && ed && ed.contains(sel.anchorNode)) {
            this.rango = sel.getRangeAt(0).cloneRange();
        }
    }

    @HostListener('window:beforeunload')
    guardarAhora(): void {
        this.cancelarTemporizador();
        const id = this.activaId();
        const ed = this.editor()?.nativeElement;
        if (!id || !ed) {
            return;
        }
        const ok = this.notaApi.guardar(id, {
            titulo: this.titulo(),
            contenido: this.notaApi.sanitizar(ed.innerHTML),
        });
        this.error.set(ok ? '' : 'No se pudo guardar: el navegador bloqueó o llenó el almacenamiento.');
        this.estado.set('guardado');
    }

    private restaurarSeleccion(): void {
        const sel = window.getSelection();
        if (sel && this.rango) {
            sel.removeAllRanges();
            sel.addRange(this.rango);
        }
    }

    private contarPalabras(): void {
        const texto = this.editor()?.nativeElement.innerText.trim() ?? '';
        this.palabras.set(texto ? texto.split(/\s+/).length : 0);
    }

    private cancelarTemporizador(): void {
        if (this.temporizador) {
            clearTimeout(this.temporizador);
            this.temporizador = null;
        }
    }
}