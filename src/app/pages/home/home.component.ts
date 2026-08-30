import { Component, ChangeDetectionStrategy, ElementRef, AfterViewInit, ViewChild } from '@angular/core';
import { HeroComponent } from '../hero/hero.component';
import { HighlightComponent } from '../highlight/highlight.component';
import { OradorComponent } from '../oradores/orador.component';
import { InfoEventoComponent } from '../info-evento/info-evento.component';
import { UbicacionComponent } from '../ubicacion/ubicacion.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeroComponent, HighlightComponent, OradorComponent, InfoEventoComponent, UbicacionComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements AfterViewInit {
  @ViewChild('videoDesktop') videoDesktopRef?: ElementRef<HTMLVideoElement>;
  @ViewChild('videoMobile') videoMobileRef?: ElementRef<HTMLVideoElement>;

  ngAfterViewInit(): void {
    this.forzarPlay(this.videoDesktopRef);
    this.forzarPlay(this.videoMobileRef);
  }

  private forzarPlay(ref?: ElementRef<HTMLVideoElement>): void {
    const video = ref?.nativeElement;
    if (!video) return;

    video.muted = true;
    video.play().catch((err) => {
      console.warn('Autoplay bloqueado:', video.src, err);
    });
  }
}