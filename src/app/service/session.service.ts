import { Injectable, effect, signal } from '@angular/core';
import { codigoCorto, esRtl, Idioma, Pais } from '../model';


const read = <T>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') ?? d; } catch { return d; } };

// Guarda el país e idioma elegidos, el progreso (ids de recursos leídos) y el modo discreto.
@Injectable({ providedIn: 'root' })
export class SessionService {
  readonly pais = signal<Pais | null>(read('pais', null));
  readonly idioma = signal<Idioma | null>(read('idioma', null));
  readonly leidos = signal<number[]>(read('leidos', []));
  readonly discreto = signal<boolean>(read('discreto', false));

  constructor() {
    effect(() => {
      const i = this.idioma();
      const html = document.documentElement;
      html.lang = codigoCorto(i);
      html.dir = esRtl(i) ? 'rtl' : 'ltr';
      html.dataset['l'] = codigoCorto(i);
    });
    effect(() => {
      localStorage.setItem('pais', JSON.stringify(this.pais()));
      localStorage.setItem('idioma', JSON.stringify(this.idioma()));
      localStorage.setItem('leidos', JSON.stringify(this.leidos()));
      localStorage.setItem('discreto', JSON.stringify(this.discreto()));
    });
  }

  elegir(p: Pais, i: Idioma) { this.pais.set(p); this.idioma.set(i); }
  marcarLeido(id: number) { if (!this.leidos().includes(id)) this.leidos.update(l => [...l, id]); }
  limpiar() { this.pais.set(null); this.idioma.set(null); }
}
