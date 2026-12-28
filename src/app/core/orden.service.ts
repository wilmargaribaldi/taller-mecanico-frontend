import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api';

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

const URL = `${API_URL}/api/ordenes`;

@Injectable({ providedIn: 'root' })
export class OrdenService {
  constructor(private http: HttpClient) {}

  crear(datos: OrdenNueva): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(URL, datos);
  }
}
