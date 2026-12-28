import { HttpErrorResponse } from '@angular/common/http';

/** Direccion del backend de Spring Boot. */
export const API_URL = 'http://localhost:8080';

/** Respuesta de los listados paginados. number empieza en 0. */
export interface Pagina<T> {
  content: T[];
  page: { size: number; number: number; totalElements: number; totalPages: number };
}

/** Texto para mostrar de un error de la API: mensaje y, si vienen, los detalles. */
export function mensajeError(e: HttpErrorResponse): string {
  if (!e.error?.mensaje) {
    return 'No se pudo conectar con el servidor';
  }
  return [e.error.mensaje, ...(e.error.detalles ?? [])].join(' · ');
}
