import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../service/auth.service';
import { I18nService } from '../../service/i18n.service';
import { SessionService } from '../../service/session.service';

@Component({
    selector: 'app-more',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    templateUrl: './more.component.html',
    styleUrl: './more.component.css',
})
export class MoreComponent {
    readonly i18n = inject(I18nService);
    readonly session = inject(SessionService);
    readonly auth = inject(AuthService);
}
