import { CanActivateFn } from '@angular/router';

/**
 * TODO semana 5: proteger las rutas.
 *  - Si AuthService.estaAutenticado() es false, redirigir a /login con Router.
 */
export const authGuard: CanActivateFn = () => {
  return true;
};
