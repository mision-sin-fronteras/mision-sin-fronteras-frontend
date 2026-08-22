import { 
  Component, 
  ChangeDetectionStrategy, 
  input, 
  signal, 
  OnInit, 
  OnDestroy 
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-highlight',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './highlight.component.html',
  styleUrl: './highlight.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HighlightComponent {
  // Entradas configurables
  readonly videoSrc = input<string>('/videos/highlight-background.mp4');
  readonly posterSrc = input<string>('/images/highlight-poster.jpg');
  readonly titleBefore = input<string>('R.O.M.P.E. ES UNA EXPERIENCIA PARA:');
  readonly scriptImgSrc = input<string>('/images/crecer-y-multiplicar.png');
  readonly scriptImgAlt = input<string>(' y Mostrar el Poder del Evangelio.');
  readonly description = input<string>(
    'Un día para encontrarnos, ser desafiados y salir listos para mostrar a Jesús.'
  );

  // Lista de palabras a escribir/borrar dinámicamente
  readonly words = input<string[]>([
    'Romper Obstáculos',
    'Mostrar el Poder del Evangelio.'
  ]);

  // Signals para el manejo reactivo del efecto
  readonly displayedText = signal<string>('');
  readonly scriptImgFailed = signal<boolean>(false);

  private currentWordIndex = 0;
  private isDeleting = false;
  private timer: ReturnType<typeof setTimeout> | null = null;

  private readonly typingSpeed = 90;
  private readonly deletingSpeed = 45;
  private readonly pauseTime = 1800;


  ngOnDestroy(): void {
    if (this.timer) {
      clearTimeout(this.timer);
    }
  }

  onScriptImgError(): void {
    this.scriptImgFailed.set(true);
  }
}