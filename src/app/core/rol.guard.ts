import { CanActivateFn } from '@angular/router';

/**
 * TODO semana 5: validar el rol segun route.data['roles'].
 *  - Si el rol del usuario no esta en la lista, redirigir a /dashboard (o a /ordenes para el mecanico).
 */
export const rolGuard: CanActivateFn = (route) => {
  return true;
};
