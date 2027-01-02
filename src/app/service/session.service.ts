
import { Injectable, effect, signal } from '@angular/core';
import { codigoCorto, esRtl, Idioma, Pais } from '../model';

const DURACION_COOKIE = 60 * 60 * 24 * 365;

const read = <T>(k: string, d: T): T => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? '') ?? d;
  } catch {
    return d;
  }
};

// Lee una cookie y recupera su valor.
const readCookie = <T>(nombre: string, defecto: T): T => {
  try {
    if (typeof document === 'undefined') return defecto;

    const cookie = document.cookie
      .split('; ')
      .find(c => c.startsWith(`${nombre}=`));

    if (!cookie) return defecto;

    return JSON.parse(
      decodeURIComponent(cookie.substring(nombre.length + 1))
    ) ?? defecto;

  } catch {
    return defecto;
  }
};

// Guarda un valor en una cookie durante un año.
const writeCookie = (nombre: string, valor: unknown): void => {
  if (typeof document === 'undefined') return;

  const secure = location.protocol === 'https:' ? '; Secure' : '';

  if (valor === null || valor === undefined) {
    document.cookie =
      `${nombre}=; path=/; max-age=0; SameSite=Lax${secure}`;
    return;
  }

  document.cookie =
    `${nombre}=${encodeURIComponent(JSON.stringify(valor))}; path=/; max-age=${DURACION_COOKIE}; SameSite=Lax${secure}`;
};

@Injectable({ providedIn: 'root' })
export class SessionService {

  readonly pais = signal<Pais | null>(
    readCookie('pais', read('pais', null))
  );

  readonly idioma = signal<Idioma | null>(
    readCookie('idioma', read('idioma', null))
  );

  readonly leidos = signal<number[]>(read('leidos', []));
  readonly discreto = signal<boolean>(read('discreto', false));

  constructor() {

    // Configura el idioma y la dirección de lectura.
    effect(() => {
      const i = this.idioma();
      const html = document.documentElement;

      html.lang = codigoCorto(i);
      html.dir = esRtl(i) ? 'rtl' : 'ltr';
      html.dataset['l'] = codigoCorto(i);
    });

    // Persiste las preferencias.
    effect(() => {
      const pais = this.pais();
      const idioma = this.idioma();

      localStorage.setItem('pais', JSON.stringify(pais));
      localStorage.setItem('idioma', JSON.stringify(idioma));

      localStorage.setItem('leidos', JSON.stringify(this.leidos()));
      localStorage.setItem('discreto', JSON.stringify(this.discreto()));

      writeCookie('pais', pais);
      writeCookie('idioma', idioma);
    });
  }

  elegir(p: Pais, i: Idioma): void {
    this.pais.set(p);
    this.idioma.set(i);
  }

  marcarLeido(id: number): void {
    if (!this.leidos().includes(id)) {
      this.leidos.update(l => [...l, id]);
    }
  }

  limpiar(): void {
    this.pais.set(null);
    this.idioma.set(null);

    writeCookie('pais', null);
    writeCookie('idioma', null);
  }
}
