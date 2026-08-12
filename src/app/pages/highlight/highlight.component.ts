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
export class HighlightComponent implements OnInit, OnDestroy {
  // Entradas configurables
  readonly videoSrc = input<string>('/videos/highlight-background.mp4');
  readonly posterSrc = input<string>('/images/highlight-poster.jpg');
  readonly titleBefore = input<string>('Una experiencia que te va a ayudar a');
  readonly scriptImgSrc = input<string>('/images/crecer-y-multiplicar.png');
  readonly scriptImgAlt = input<string>('crecer y multiplicar');
  readonly description = input<string>(
    'Tres días para descubrir y potenciar nuestro llamado como hijos de Dios.'
  );

  // Lista de palabras a escribir/borrar dinámicamente
  readonly words = input<string[]>([
    'tu ministerio',
    'tu llamado',
    'tu vida',
    'tu propósito'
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

  ngOnInit(): void {
    this.typeEffect();
  }

  ngOnDestroy(): void {
    if (this.timer) {
      clearTimeout(this.timer);
    }
  }

  private typeEffect(): void {
    const list = this.words();
    if (!list || list.length === 0) return;

    const currentFullWord = list[this.currentWordIndex];
    const currentText = this.displayedText();

    if (this.isDeleting) {
      this.displayedText.set(currentFullWord.substring(0, currentText.length - 1));
    } else {
      this.displayedText.set(currentFullWord.substring(0, currentText.length + 1));
    }

    let nextSpeed = this.isDeleting ? this.deletingSpeed : this.typingSpeed;

    if (!this.isDeleting && this.displayedText() === currentFullWord) {
      nextSpeed = this.pauseTime;
      this.isDeleting = true;
    } else if (this.isDeleting && this.displayedText() === '') {
      this.isDeleting = false;
      this.currentWordIndex = (this.currentWordIndex + 1) % list.length;
      nextSpeed = 350;
    }

    this.timer = setTimeout(() => this.typeEffect(), nextSpeed);
  }

  onScriptImgError(): void {
    this.scriptImgFailed.set(true);
  }
}