import { Component, ElementRef, afterNextRender, input, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-orador',
  standalone: true,
  templateUrl: './orador.component.html',
  styleUrl: './orador.component.css',
})
export class OradorComponent {
  nombre = input.required<string>();
  apellido = input.required<string>();
  bio = input.required<string>();
  fondoImg = input('/oradores/fondodegradeazulynegro.png');
  personaImg = input.required<string>();
  nombreImg = input.required<string>();

  sectionRef = viewChild.required<ElementRef<HTMLElement>>('section');
  enVista = signal(false);

  constructor() {
    afterNextRender(() => {
      const el = this.sectionRef().nativeElement;
      const observer = new IntersectionObserver(
        ([entry]) => {
          this.enVista.set(entry.isIntersecting);
        },
        { threshold: 0.3 }
      );
      observer.observe(el);
      // ya no hay disconnect(): sigue observando todo el ciclo de vida
    });
  }
}