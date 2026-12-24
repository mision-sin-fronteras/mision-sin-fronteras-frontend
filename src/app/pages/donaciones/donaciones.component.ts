
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'app-donaciones',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './donaciones.component.html',
    styleUrl: './donaciones.component.css',
})
export class DonacionesComponent {

    readonly mercadoPagoUrl =
        'https://link.mercadopago.com.ar/misionsinfronteras';

    readonly paypalUrl =
        'https://www.paypal.com/donate/?hosted_button_id=JHW6S2VLR2S6Y';
}
