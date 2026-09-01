import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('jwt_token');
  const rol = localStorage.getItem('user_role');

  const esAdmin = rol === 'ADMIN' || rol === 'ROLE_ADMIN';

  if (token && esAdmin) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};