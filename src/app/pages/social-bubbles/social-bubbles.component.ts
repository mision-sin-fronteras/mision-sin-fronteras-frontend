import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';

@Component({
  selector: 'app-social-bubbles',
  standalone: true,
  templateUrl: './social-bubbles.component.html',
  styleUrl: './social-bubbles.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SocialBubblesComponent {
  readonly whatsappNumber = input<string>('+54 9 3541 65-0080');
  readonly instagramUrl = input<string>('https://www.instagram.com/jovenesivcp/?hl=es-la');

  readonly whatsappLink = computed<string>(() => {
    const digitsOnly = this.whatsappNumber().replace(/\D/g, '');
    return `https://wa.me/${digitsOnly}`;
  });
}