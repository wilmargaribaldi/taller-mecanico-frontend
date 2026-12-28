import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Solo deja pasar con una sesion vigente. */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.estaAutenticado()) {
    return true;
  }
  const expirada = auth.token !== null;
  auth.logout();
  return router.createUrlTree(['/login'], { queryParams: expirada ? { expirada: 1 } : {} });
};
