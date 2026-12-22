import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { mensajeError, Pagina } from '../../core/api';
import { Cliente } from '../../core/cliente.service';
import { PaginacionComponent } from '../../core/paginacion.component';
import { Vehiculo, VehiculoService } from '../../core/vehiculo.service';

/** Vehiculos del cliente elegido. */
@Component({
  selector: 'app-vehiculos',
  imports: [PaginacionComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './vehiculos.component.html',
})
export class VehiculosComponent implements OnChanges {
  @Input() cliente!: Cliente;

  pagina: Pagina<Vehiculo> | null = null;
  error = '';
  private peticion?: Subscription;

  constructor(private vehiculos: VehiculoService) {}

  ngOnChanges(): void {
    this.pagina = null;
    this.cargar(0);
  }

  cargar(page: number): void {
    this.error = '';
    this.peticion?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
    this.peticion = this.vehiculos.listarPorCliente(this.cliente.id, page).subscribe({
      next: (p) => this.pagina = p,
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }
}
