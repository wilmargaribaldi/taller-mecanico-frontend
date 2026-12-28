import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL, Pagina } from './api';

export interface VehiculoDatos {
  clienteId: number;
  placa: string;
  marca: string;
  modelo: string;
  anio: number | null;
  color: string | null;
  combustible: string | null;
}
export interface Vehiculo extends VehiculoDatos { id: number; clienteNombres: string; }
export interface OrdenDeVehiculo { id: number; codigo: string; placa: string; mecanico: string; estado: string; fechaIngreso: string; }

const URL = `${API_URL}/api/vehiculos`;

@Injectable({ providedIn: 'root' })
export class VehiculoService {
  constructor(private http: HttpClient) {}

  buscar(placa: string, page: number): Observable<Pagina<Vehiculo>> {
    return this.http.get<Pagina<Vehiculo>>(URL, { params: { placa, page } });
  }

  listarPorCliente(clienteId: number, page: number, size = 10): Observable<Pagina<Vehiculo>> {
    return this.http.get<Pagina<Vehiculo>>(`${API_URL}/api/clientes/${clienteId}/vehiculos`, { params: { page, size } });
  }

  // Sin id crea el vehiculo; con id lo actualiza.
  guardar(id: number | null, datos: VehiculoDatos): Observable<Vehiculo> {
    return id === null ? this.http.post<Vehiculo>(URL, datos) : this.http.put<Vehiculo>(`${URL}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${URL}/${id}`);
  }

  historial(placa: string, page: number): Observable<Pagina<OrdenDeVehiculo>> {
    return this.http.get<Pagina<OrdenDeVehiculo>>(`${API_URL}/api/ordenes`, { params: { buscar: placa, page } });
  }
}
