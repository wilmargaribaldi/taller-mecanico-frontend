import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL, Pagina } from './api';

export interface Vehiculo {
  id: number;
  clienteId: number;
  clienteNombres: string;
  placa: string;
  marca: string;
  modelo: string;
  anio: number | null;
  color: string | null;
  combustible: string | null;
}

@Injectable({ providedIn: 'root' })
export class VehiculoService {
  constructor(private http: HttpClient) {}

  listarPorCliente(clienteId: number, page: number): Observable<Pagina<Vehiculo>> {
    return this.http.get<Pagina<Vehiculo>>(`${API_URL}/api/clientes/${clienteId}/vehiculos`, { params: { page } });
  }
}
