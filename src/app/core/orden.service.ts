import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL, Pagina } from './api';
import { Cliente } from './cliente.service';
import { Mecanico } from './usuario.service';
import { Vehiculo } from './vehiculo.service';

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

export interface LineaServicio { id: number; nombre: string; cantidad: number; precio: number; }
export interface LineaRepuesto { id: number; repuestoId: number; codigo: string; nombre: string; cantidad: number; precioUnitario: number; }
// Como OrdenResponse: trae cliente y vehiculo porque el Mecanico no puede pedirlos aparte.
export interface Orden {
  id: number;
  codigo: string;
  estado: string;
  prioridad: string;
  fechaIngreso: string;
  fechaEntregaEst: string;
  fechaEntrega: string | null;
  kilometraje: number;
  fallaReportada: string;
  diagnostico: string | null;
  trabajosRealizados: string | null;
  cliente: Cliente;
  vehiculo: Vehiculo;
  mecanico: Mecanico;
  servicios: LineaServicio[];
  repuestos: LineaRepuesto[];
  total: number;
  pagado: number;
  saldo: number;
}
export interface OrdenEdicion {
  fallaReportada: string;
  prioridad: string;
  mecanicoId: number;
  fechaEntregaEst: string;
}
export interface CambioEstado { fecha: string; estado: string; usuario: string; comentario: string | null; }
// usuario (quien registro la respuesta), medio y fechaRespuesta son null mientras esta PENDIENTE.
export interface Cotizacion {
  id: number;
  monto: number;
  estado: string;
  fechaEmision: string;
  fechaRespuesta: string | null;
  medio: string | null;
  usuario: string | null;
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

  obtener(id: number): Observable<Orden> {
    return this.http.get<Orden>(`${URL}/${id}`);
  }

  editar(id: number, datos: OrdenEdicion): Observable<Orden> {
    return this.http.put<Orden>(`${URL}/${id}`, datos);
  }

  // shortcut: una sola pagina de 100 cambios; una orden normal tiene menos de 10.
  historial(id: number): Observable<Pagina<CambioEstado>> {
    return this.http.get<Pagina<CambioEstado>>(`${URL}/${id}/historial`, { params: { size: 100 } });
  }

  cambiarEstado(id: number, estado: string, comentario: string): Observable<Orden> {
    return this.http.patch<Orden>(`${URL}/${id}/estado`, { estado, comentario });
  }

  anular(id: number, comentario: string): Observable<Orden> {
    return this.http.patch<Orden>(`${URL}/${id}/anular`, { comentario });
  }

  // Un campo vacio conserva lo que ya estaba guardado.
  diagnosticar(id: number, diagnostico: string, trabajosRealizados: string): Observable<Orden> {
    return this.http.patch<Orden>(`${URL}/${id}/diagnostico`, { diagnostico, trabajosRealizados });
  }

  agregarRepuesto(id: number, repuestoId: number, cantidad: number): Observable<unknown> {
    return this.http.post(`${URL}/${id}/repuestos`, { repuestoId, cantidad });
  }

  quitarRepuesto(id: number, detalleId: number): Observable<void> {
    return this.http.delete<void>(`${URL}/${id}/repuestos/${detalleId}`);
  }

  // shortcut: una sola pagina de 100 cotizaciones; una orden normal tiene una o dos.
  cotizaciones(id: number): Observable<Pagina<Cotizacion>> {
    return this.http.get<Pagina<Cotizacion>>(`${URL}/${id}/cotizaciones`, { params: { size: 100 } });
  }

  cotizar(id: number, monto: number): Observable<Cotizacion> {
    return this.http.post<Cotizacion>(`${URL}/${id}/cotizaciones`, { monto });
  }

  // estado: APROBADA o RECHAZADA; medio: PRESENCIAL, TELEFONO, WHATSAPP o CORREO.
  responderCotizacion(cotizacionId: number, estado: string, medio: string): Observable<Cotizacion> {
    return this.http.patch<Cotizacion>(`${API_URL}/api/cotizaciones/${cotizacionId}`, { estado, medio });
  }
}
