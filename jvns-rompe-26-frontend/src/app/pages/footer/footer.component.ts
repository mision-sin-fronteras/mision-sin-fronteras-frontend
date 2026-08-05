import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  readonly orgName = input<string>('Iglesia Vida con Propósito');

  // "Comunicate con nosotros" es una imagen armada en diseño, no texto.
  readonly labelImgSrc = input<string>(
    '/5-comunicate-con-nosotros.png',
  );
  readonly labelImgAlt = input<string>('Comunicate con nosotros');

  readonly whatsappNumber = input<string>('+54 9 3541 65-0080');
  readonly instagramUrl = input<string>(
    'https://www.instagram.com/jovenesivcp/?hl=es-la',
  );
  readonly instagramHandle = input<string>('jovenesivcp');

  // wa.me necesita el número "limpio": sin +, espacios ni guiones
  readonly whatsappLink = computed<string>(() => {
    const digitsOnly = this.whatsappNumber().replace(/\D/g, '');
    return `https://wa.me/${digitsOnly}`;
  });

  // El año se calcula solo, nunca queda desactualizado
  readonly currentYear = new Date().getFullYear();
}