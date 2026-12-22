import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api';

export interface ServicioDatos {
  nombre: string;
  descripcion: string | null;
  precioBase: number;
}
export interface Servicio extends ServicioDatos { id: number; }

const URL = `${API_URL}/api/servicios`;

@Injectable({ providedIn: 'root' })
export class ServicioService {
  constructor(private http: HttpClient) {}

  // Sin paginacion: el backend devuelve todos los activos.
  listar(buscar: string): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(URL, { params: { buscar } });
  }

  // Sin id crea el servicio; con id lo actualiza.
  guardar(id: number | null, datos: ServicioDatos): Observable<Servicio> {
    return id === null ? this.http.post<Servicio>(URL, datos) : this.http.put<Servicio>(`${URL}/${id}`, datos);
  }

  desactivar(id: number): Observable<void> {
    return this.http.delete<void>(`${URL}/${id}`);
  }
}
