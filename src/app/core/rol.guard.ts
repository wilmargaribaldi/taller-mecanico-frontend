import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Valida el rol contra route.data['roles']; si no le toca, lo manda a su pantalla de inicio. */
export const rolGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const roles: string[] = route.data['roles'];
  return roles.includes(auth.rol) || router.createUrlTree([auth.rol === 'MECANICO' ? '/ordenes' : '/dashboard']);
};
