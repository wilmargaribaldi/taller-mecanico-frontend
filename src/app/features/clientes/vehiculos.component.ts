import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { mensajeError, Pagina } from '../../core/api';
import { Cliente } from '../../core/cliente.service';
import { PaginacionComponent } from '../../core/paginacion.component';
import { OrdenDeVehiculo, Vehiculo, VehiculoService } from '../../core/vehiculo.service';
import { VehiculoFormComponent } from './vehiculo-form.component';

/** Vehiculos del cliente elegido: alta, edicion, eliminacion e historial de ordenes. */
@Component({
  selector: 'app-vehiculos',
  imports: [RouterLink, DatePipe, PaginacionComponent, VehiculoFormComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './vehiculos.component.html',
})
export class VehiculosComponent implements OnChanges {
  @Input() cliente!: Cliente;
  @Output() cambio = new EventEmitter<void>(); // se guardo o elimino un vehiculo

  pagina: Pagina<Vehiculo> | null = null;
  historialDe: Vehiculo | null = null;
  historial: Pagina<OrdenDeVehiculo> | null = null;
  mostrarForm = false;
  enForm: Vehiculo | null = null; // vehiculo que se edita; null = nuevo
  error = '';
  private peticionLista?: Subscription;
  private peticionHistorial?: Subscription;

  constructor(private vehiculos: VehiculoService) {}

  ngOnChanges(): void {
    this.pagina = null;
    this.historialDe = null;
    this.mostrarForm = false;
    this.cargar(0);
  }

  cargar(page: number): void {
    this.error = '';
    this.peticionLista?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
    this.peticionLista = this.vehiculos.listarPorCliente(this.cliente.id, page).subscribe({
      next: (p) => {
        // Al eliminar el ultimo de una pagina se retrocede a la anterior.
        if (!p.content.length && p.page.number > 0) {
          this.cargar(p.page.number - 1);
          return;
        }
        this.pagina = p;
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  abrirForm(vehiculo: Vehiculo | null): void {
    this.enForm = vehiculo;
    this.mostrarForm = true;
  }

  vehiculoGuardado(): void {
    this.mostrarForm = false;
    this.historialDe = null; // la placa pudo cambiar
    this.cargar(this.pagina?.page.number ?? 0);
    this.cambio.emit();
  }

  eliminar(vehiculo: Vehiculo): void {
    if (!confirm(`¿Eliminar el vehículo ${vehiculo.placa}?`)) {
      return;
    }
    this.error = '';
    this.vehiculos.eliminar(vehiculo.id).subscribe({
      next: () => {
        if (this.enForm?.id === vehiculo.id) {
          this.mostrarForm = false;
        }
        if (this.historialDe?.id === vehiculo.id) {
          this.historialDe = null;
        }
        this.cargar(this.pagina?.page.number ?? 0);
        this.cambio.emit();
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e), // 409 si tiene ordenes
    });
  }

  verHistorial(vehiculo: Vehiculo): void {
    this.historialDe = vehiculo;
    this.historial = null;
    this.cargarHistorial(0);
  }

  cargarHistorial(page: number): void {
    const placa = this.historialDe!.placa;
    this.error = '';
    this.peticionHistorial?.unsubscribe();
    this.peticionHistorial = this.vehiculos.historial(placa, page).subscribe({
      // shortcut: "buscar" tambien trae placas que contienen esta; se descartan aqui y el total
      // puede contarlas. Si molesta, agregar un filtro por vehiculo en GET /api/ordenes.
      next: (p) => this.historial = { ...p, content: p.content.filter((o) => o.placa === placa) },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }
}
