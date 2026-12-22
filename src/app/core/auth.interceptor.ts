import { HttpInterceptorFn } from '@angular/common/http';

/**
 * TODO semana 5: agregar el token a cada peticion.
 *  - Leer el token del AuthService (usar inject(AuthService)).
 *  - Si existe, clonar la peticion con la cabecera Authorization: Bearer <token>.
 *  - No agregarlo al login.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req);
};
