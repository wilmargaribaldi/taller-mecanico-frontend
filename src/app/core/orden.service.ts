import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL, Pagina } from './api';

// Como OrdenRequest: sin precios ni fecha de ingreso, los pone el servidor.
export interface OrdenNueva {
  vehiculoId: number;
  mecanicoId: number;
  kilometraje: number;
  fallaReportada: string;
  prioridad: string;
  fechaEntregaEst: string;
  servicios: { servicioId: number; cantidad: number }[];
  repuestos: { repuestoId: number; cantidad: number }[];
}

export interface OrdenListado {
  id: number;
  codigo: string;
  cliente: string;
  placa: string;
  mecanico: string;
  estado: string;
  fechaIngreso: string;
  total: number;
}
// Vacio o null = sin ese filtro.
export interface FiltrosOrden {
  buscar: string;
  estado: string;
  mecanicoId: number | null;
  desde: string;
  hasta: string;
}

const URL = `${API_URL}/api/ordenes`;

@Injectable({ providedIn: 'root' })
export class OrdenService {
  constructor(private http: HttpClient) {}

  listar(filtros: FiltrosOrden, page: number): Observable<Pagina<OrdenListado>> {
    const elegidos = Object.entries(filtros).filter(([, valor]) => valor);
    return this.http.get<Pagina<OrdenListado>>(URL, { params: { ...Object.fromEntries(elegidos), page } });
  }

  crear(datos: OrdenNueva): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(URL, datos);
  }
}
