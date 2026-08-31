import {
  Component,
  ChangeDetectionStrategy,
  input,
  signal,
  computed,
  OnInit,
  OnDestroy,
} from '@angular/core';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

@Component({
  selector: 'app-countdown',
  standalone: true,
  templateUrl: './countdown.component.html',
  styleUrl: './countdown.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountdownComponent implements OnInit, OnDestroy {
  // Fecha objetivo. Formato ISO, para que new Date() lo parsee sin ambigüedad.
  readonly targetDate = input<string>('2026-10-24T09:00:00-03:00');

  // Versión más chica, para usar al lado de otro contenido (ej: fecha/ubicación)
  readonly compact = input<boolean>(false);

  private readonly now = signal(Date.now());
  private intervalId?: ReturnType<typeof setInterval>;

  readonly timeLeft = computed<TimeLeft>(() => {
    const target = new Date(this.targetDate()).getTime();
    const diff = Math.max(0, target - this.now());

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    return { days, hours, minutes, seconds };
  });

  ngOnInit(): void {
    // Se actualiza solo, cada 1 segundo
    this.intervalId = setInterval(() => this.now.set(Date.now()), 1000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  // Para mostrar horas/minutos/segundos siempre con 2 dígitos (07, no 7)
  pad(value: number): string {
    return value.toString().padStart(2, '0');
  }
}
