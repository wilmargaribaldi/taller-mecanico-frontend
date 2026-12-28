import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';

export interface Sesion { token: string; nombre: string; rol: string; } // rol: ADMINISTRADOR | RECEPCIONISTA | MECANICO

const CLAVE = 'sesion';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient) {}

  // Se lee siempre de localStorage para que todas las pestanas vean la misma sesion.
  private get sesion(): Sesion | null { return JSON.parse(localStorage.getItem(CLAVE) ?? 'null'); }
  get token(): string | null { return this.sesion?.token ?? null; }
  get nombre(): string { return this.sesion?.nombre ?? ''; }
  get rol(): string { return this.sesion?.rol ?? ''; }

  // Hay token y no ha vencido (campo exp del JWT, en segundos). La firma la valida el backend.
  estaAutenticado(): boolean {
    try {
      const datos = this.token!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(datos)).exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  login(correo: string, password: string): Observable<Sesion> {
    return this.http
      .post<Sesion>(`${API_URL}/api/auth/login`, { correo, password })
      .pipe(tap((sesion) => localStorage.setItem(CLAVE, JSON.stringify(sesion))));
  }

  logout(): void {
    localStorage.removeItem(CLAVE);
  }
}
