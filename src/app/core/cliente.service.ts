import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL, Pagina } from './api';

export interface ClienteDatos {
  tipoDocumento: string;
  numeroDocumento: string;
  nombres: string;
  telefono: string;
  correo: string | null;
  direccion: string | null;
}
export interface Cliente extends ClienteDatos { id: number; }
export interface OrdenResumen { id: number; codigo: string; placa: string; fechaIngreso: string; estado: string; }

const URL = `${API_URL}/api/clientes`;

@Injectable({ providedIn: 'root' })
export class ClienteService {
  constructor(private http: HttpClient) {}

  listar(buscar: string, page: number): Observable<Pagina<Cliente>> {
    return this.http.get<Pagina<Cliente>>(URL, { params: { buscar, page } });
  }

  obtener(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${URL}/${id}`);
  }

  // Sin id crea el cliente; con id lo actualiza.
  guardar(id: number | null, datos: ClienteDatos): Observable<Cliente> {
    return id === null ? this.http.post<Cliente>(URL, datos) : this.http.put<Cliente>(`${URL}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${URL}/${id}`);
  }

  ordenes(id: number, page: number): Observable<Pagina<OrdenResumen>> {
    return this.http.get<Pagina<OrdenResumen>>(`${URL}/${id}/ordenes`, { params: { page } });
  }
}
