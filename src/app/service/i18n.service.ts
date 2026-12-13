import { Injectable } from '@angular/core';

import { SessionService } from './session.service';
import { codigoCorto } from '../model';

// Textos fijos de la interfaz. Los contenidos (devocionales, versículos, videos) vienen de la tabla RECURSO, ya en cada idioma.
const NAV: Record<string, string[]> = {
  es: ['Inicio', 'Conoce a Jesús', 'Versículos', 'Videos', 'Más'],
  en: ['Home', 'Know Jesus', 'Verses', 'Videos', 'More'],
  hi: ['होम', 'यीशु को जानें', 'वचन', 'वीडियो', 'और'],
  ur: ['ہوم', 'یسوع کو جانیں', 'آیات', 'ویڈیو', 'مزید'],
  ar: ['الرئيسية', 'تعرّف على يسوع', 'آيات', 'فيديو', 'المزيد'],
  bn: ['হোম', 'যীশুকে জানুন', 'বাক্য', 'ভিডিও', 'আরও'],
};
const UI: Record<string, Record<string, string>> = {
  es: {
    start: 'Empezar el camino',
    vd: 'Versículo del día',
    pathSub: 'Un devocional por día. Menos de 3 minutos cada uno.',
    read: 'Marcar como leído',
    next: 'Siguiente',
    back: 'Atrás',
    share: 'Compartir por WhatsApp',
    empty: 'Todavía no hay contenido en tu idioma.',
    changeLang: 'Cambiar país o idioma',
    discreet: 'Modo discreto',
    login: 'Ingresar',
    logout: 'Salir',
    watch: 'Ver video',
    source: 'Fuente',
    myDevotional: 'Mi devocional',
    newNote: 'Nueva nota',
    searchNotes: 'Buscar en mis notas',
    untitled: 'Sin título',
    noNotes: 'Todavía no tenés notas. Creá la primera.',
    writeHere: 'Escribí lo que quieras…',
    words: 'palabras',
    saved: 'Guardado',
    saving: 'Guardando…',
    deleteNote: 'Eliminar',
    loginRequired: 'Tenés que ingresar al sistema para acceder a esta función.',
    bible: 'Biblia',
    books: 'Libros',
    versions: 'Versiones',
    oldT: 'Antiguo Testamento',
    newT: 'Nuevo Testamento',
    searchBook: 'Buscar libro',
    searchVersion: 'Buscar versión',
    copy: 'Copiar',
    copied: 'Copiado',
    noVersions: 'Todavía no hay versiones de la Biblia cargadas.',
    otherLangs: 'Todavía no hay Biblias en tu idioma. Te mostramos otras.',
  },
  en: {
    start: 'Start the path',
    vd: 'Verse of the day',
    pathSub: 'One devotional a day. Under 3 minutes each.',
    read: 'Mark as read',
    next: 'Next',
    back: 'Back',
    share: 'Share on WhatsApp',
    empty: 'There is no content in your language yet.',
    changeLang: 'Change country or language',
    discreet: 'Discreet mode',
    login: 'Log in',
    logout: 'Log out',
    watch: 'Watch video',
    source: 'Source',
    myDevotional: 'My devotional',
    newNote: 'New note',
    searchNotes: 'Search my notes',
    untitled: 'Untitled',
    noNotes: 'You don\'t have any notes yet. Create the first one.',
    writeHere: 'Write what you want…',
    words: 'words',
    saved: 'Saved',
    saving: 'Saving…',
    deleteNote: 'Delete note',
    loginRequired: 'You need to log in to use this feature.',
    bible: 'Bible',
    books: 'Books',
    versions: 'Versions',
    oldT: 'Old Testament',
    newT: 'New Testament',
    searchBook: 'Search book',
    searchVersion: 'Search version',
    copy: 'Copy',
    copied: 'Copied',
    noVersions: 'No Bible versions have been loaded yet.',
    otherLangs: 'There are no Bibles in your language yet. Showing others.',
  },
};


@Injectable({ providedIn: 'root' })
export class I18nService {

  constructor(private session: SessionService) {
  }

  private code(): string {
    return codigoCorto(this.session.idioma());
  }

  nav(): string[] {
    return NAV[this.code()] ?? NAV['en'];
  }

  t(key: string): string {
    return UI[this.code()]?.[key] ?? UI['en'][key] ?? key;
  }
}