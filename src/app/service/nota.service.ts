import { Injectable, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { Nota } from '../model/Nota';


// Solo se conservan estas etiquetas, atributos y estilos: lo demás se elimina al guardar y al cargar.
const ETIQUETAS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'FONT', 'SPAN', 'DIV', 'P', 'BR',
  'UL', 'OL', 'LI', 'H1', 'H2', 'H3', 'BLOCKQUOTE', 'SUB', 'SUP']);
const ELIMINAR = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'SVG', 'MATH', 'TEMPLATE']);
const ATRIBUTOS = new Set(['color', 'face', 'size', 'align']);
const ESTILOS = new Set(['color', 'background-color', 'font-family', 'font-size', 'font-weight', 'font-style',
  'text-decoration', 'text-decoration-line', 'text-align']);

// Las notas viven solo en este navegador (localStorage), separadas por usuario. No se envían al backend.
@Injectable({
  providedIn: 'root'
})
export class NotaService {
  readonly notas = signal<Nota[]>([]);

  constructor(private auth: AuthService) {}

  private get clave(): string {
    return `devocional:${this.auth.userName() ?? 'anonimo'}`;
  }

  cargar(): void {
    try {
      const raw = localStorage.getItem(this.clave);
      const lista: Nota[] = raw ? JSON.parse(raw) : [];
      this.notas.set(this.ordenar(lista.map(n => ({ ...n, contenido: this.sanitizar(n.contenido ?? '') }))));
    } catch {
      this.notas.set([]);
    }
  }

  crear(): Nota {
    const ahora = new Date().toISOString();
    const nota: Nota = { id: this.generarId(), titulo: '', contenido: '', creada: ahora, modificada: ahora };
    this.notas.update(l => [nota, ...l]);
    this.persistir();
    return nota;
  }

  // Devuelve false si el navegador no pudo guardar (almacenamiento lleno o bloqueado)
  guardar(id: string, cambios: Pick<Nota, 'titulo' | 'contenido'>): boolean {
    this.notas.update(l => this.ordenar(
      l.map(n => n.id === id ? { ...n, ...cambios, modificada: new Date().toISOString() } : n)
    ));
    return this.persistir();
  }

  eliminar(id: string): void {
    this.notas.update(l => l.filter(n => n.id !== id));
    this.persistir();
  }

  // Limpia el HTML del editor: evita código malicioso pegado y conserva solo el formato permitido
  sanitizar(html: string): string {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    this.limpiarNodo(doc.body);
    return doc.body.innerHTML;
  }

  private limpiarNodo(padre: Node): void {
    Array.from(padre.childNodes).forEach(hijo => {
      if (hijo.nodeType === Node.TEXT_NODE) {
        return;
      }
      if (hijo.nodeType !== Node.ELEMENT_NODE) {
        padre.removeChild(hijo);
        return;
      }
      const el = hijo as HTMLElement;
      if (ELIMINAR.has(el.tagName)) {
        padre.removeChild(el);
        return;
      }
      this.limpiarNodo(el);
      if (!ETIQUETAS.has(el.tagName)) {
        // Etiqueta no permitida: se conserva el contenido, no la etiqueta
        while (el.firstChild) {
          padre.insertBefore(el.firstChild, el);
        }
        padre.removeChild(el);
        return;
      }
      this.limpiarAtributos(el);
    });
  }

  private limpiarAtributos(el: HTMLElement): void {
    Array.from(el.attributes).forEach(attr => {
      const nombre = attr.name.toLowerCase();
      if (nombre === 'style') {
        const limpio = attr.value.split(';').map(d => d.trim()).filter(d => {
          const [prop, ...resto] = d.split(':');
          const valor = resto.join(':').trim().toLowerCase();
          return ESTILOS.has(prop.trim().toLowerCase()) && !/url\(|expression|javascript|@import|[<>]/.test(valor);
        }).join('; ');
        if (limpio) {
          el.setAttribute('style', limpio);
        } else {
          el.removeAttribute('style');
        }
      } else if (!ATRIBUTOS.has(nombre)) {
        el.removeAttribute(attr.name);
      }
    });
  }

  private persistir(): boolean {
    try {
      localStorage.setItem(this.clave, JSON.stringify(this.notas()));
      return true;
    } catch {
      return false;
    }
  }

  private ordenar(lista: Nota[]): Nota[] {
    return [...lista].sort((a, b) => b.modificada.localeCompare(a.modificada));
  }

  private generarId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
}