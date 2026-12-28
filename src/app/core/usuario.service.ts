import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL, Pagina } from './api';

// Sin password al editar: el backend no la cambia desde ahi.
export interface UsuarioDatos {
  nombre: string;
  correo: string;
  password?: string;
  rolId: number;
}
export interface Usuario { id: number; nombre: string; correo: string; rol: string; activo: boolean; }
export interface Mecanico { id: number; nombre: string; }

// shortcut: no hay endpoint de roles; los ids son los de datos_iniciales.sql del backend.
// Si cambian los datos semilla, cambiarlos aqui.
export const ROLES = [
  { id: 1, nombre: 'ADMINISTRADOR' },
  { id: 2, nombre: 'RECEPCIONISTA' },
  { id: 3, nombre: 'MECANICO' },
];

const URL = `${API_URL}/api/usuarios`;

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  constructor(private http: HttpClient) {}

  listar(buscar: string, rol: string, page: number): Observable<Pagina<Usuario>> {
    return this.http.get<Pagina<Usuario>>(URL, { params: { buscar, rol, page } });
  }

  // Solo los mecanicos activos; sin paginacion. Al Mecanico el backend le responde 403.
  mecanicos(): Observable<Mecanico[]> {
    return this.http.get<Mecanico[]>(`${URL}/mecanicos`);
  }

  // Sin id crea el usuario; con id lo actualiza.
  guardar(id: number | null, datos: UsuarioDatos): Observable<Usuario> {
    return id === null ? this.http.post<Usuario>(URL, datos) : this.http.put<Usuario>(`${URL}/${id}`, datos);
  }

  desactivar(id: number): Observable<void> {
    return this.http.delete<void>(`${URL}/${id}`);
  }
}
