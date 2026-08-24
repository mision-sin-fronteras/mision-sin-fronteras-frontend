import { 
  Component, 
  ChangeDetectionStrategy, 
  input, 
  signal, 
  OnInit, 
  DestroyRef,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
  selector: 'app-highlight',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './highlight.component.html',
  styleUrl: './highlight.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HighlightComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  // Entradas configurables
  readonly videoSrc = input<string>('/videos/highlight-background.mp4');
  readonly posterSrc = input<string>('/images/highlight-poster.jpg');
  readonly titleBefore = input<string>('R.O.M.P.E. ES UNA EXPERIENCIA PARA:');
  readonly description = input<string>(
    'Un día para encontrarnos, ser desafiados y salir listos para mostrar a Jesús.'
  );

  // Lista de palabras a escribir/borrar dinámicamente
  readonly words = input<string[]>([
    'Romper Obstáculos.',
    'Mostrar el Poder del Evangelio.'
  ]);

  // Signal pública que consume el HTML
  readonly displayedText = signal<string>('');

  private currentWordIndex = 0;
  private isDeleting = false;
  private charIndex = 0;
  private isPaused = false;
  private pauseCounter = 0;

  ngOnInit(): void {
    // Ticker continuo cada 50ms para garantizar el refresco fluído en pantalla
    interval(50)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.tick();
      });
  }

  private tick(): void {
    const wordList = this.words();
    if (!wordList || wordList.length === 0) return;

    const currentWord = wordList[this.currentWordIndex];

    // Manejo de la pausa al terminar de escribir la palabra completa
    if (this.isPaused) {
      this.pauseCounter++;
      if (this.pauseCounter >= 30) { // ~1.5 segundos de pausa
        this.isPaused = false;
        this.isDeleting = true;
        this.pauseCounter = 0;
      }
      return;
    }

    if (this.isDeleting) {
      this.charIndex--;
      if (this.charIndex <= 0) {
        this.charIndex = 0;
        this.isDeleting = false;
        // Avanza a la siguiente palabra
        this.currentWordIndex = (this.currentWordIndex + 1) % wordList.length;
      }
    } else {
      this.charIndex++;
      if (this.charIndex >= currentWord.length) {
        this.charIndex = currentWord.length;
        this.isPaused = true;
      }
    }

    // Actualiza la Signal
    this.displayedText.set(currentWord.substring(0, this.charIndex));
  }
}