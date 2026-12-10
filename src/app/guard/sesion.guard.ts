import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '../service/session.service';

// Exige haber elegido país + idioma; si no, va a /welcome.
export const sesionGuard: CanActivateFn = () => {
  const s = inject(SessionService);
  return s.idioma() ? true : inject(Router).createUrlTree(['/welcome']);
};
