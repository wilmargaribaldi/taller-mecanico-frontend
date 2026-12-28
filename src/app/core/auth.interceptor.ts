import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_URL } from './api';
import { AuthService } from './auth.service';

/** Agrega el token a las peticiones de la API y, ante un 401, vuelve al login. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // El login no lleva token y su 401 es "credenciales incorrectas", no sesion expirada.
  if (!req.url.startsWith(`${API_URL}/api/`) || req.url.endsWith('/api/auth/login')) {
    return next(req);
  }

  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token;

  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        auth.logout();
        router.navigate(['/login'], { queryParams: { expirada: 1 } });
      }
      return throwError(() => error);
    }),
  );
};
