import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  readonly orgName = input<string>('Iglesia Vida con Propósito');

  readonly labelImgSrc = input<string>('/5-comunicate-con-nosotros.png');
  readonly labelImgAlt = input<string>('Comunicate con nosotros');

  readonly whatsappNumber = input<string>('+54 9 3541 65-0080');
  readonly instagramUrl = input<string>(
    'https://www.instagram.com/jovenesivcp/?hl=es-la'
  );
  readonly instagramHandle = input<string>('jovenesivcp');

  readonly whatsappLink = computed<string>(() => {
    const digitsOnly = this.whatsappNumber().replace(/\D/g, '');
    return `https://wa.me/${digitsOnly}`;
  });

  readonly currentYear = new Date().getFullYear();
}