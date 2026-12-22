import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL, Pagina } from './api';

export interface RepuestoDatos {
  codigo: string;
  nombre: string;
  categoria: string | null;
  stock: number;
  stockMinimo: number;
  precioVenta: number;
}
export interface Repuesto extends RepuestoDatos { id: number; }

const URL = `${API_URL}/api/repuestos`;

@Injectable({ providedIn: 'root' })
export class RepuestoService {
  constructor(private http: HttpClient) {}

  listar(buscar: string, categoria: string, stockBajo: boolean, page: number, size = 10): Observable<Pagina<Repuesto>> {
    return this.http.get<Pagina<Repuesto>>(URL, { params: { buscar, categoria, stockBajo, page, size } });
  }

  obtener(id: number): Observable<Repuesto> {
    return this.http.get<Repuesto>(`${URL}/${id}`);
  }

  // Sin id crea el repuesto; con id lo actualiza.
  guardar(id: number | null, datos: RepuestoDatos): Observable<Repuesto> {
    return id === null ? this.http.post<Repuesto>(URL, datos) : this.http.put<Repuesto>(`${URL}/${id}`, datos);
  }

  desactivar(id: number): Observable<void> {
    return this.http.delete<void>(`${URL}/${id}`);
  }
}
