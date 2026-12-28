import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { mensajeError, Pagina } from '../../core/api';
import { Envio } from '../../core/envio';
import { LineaRepuesto, Orden, OrdenService } from '../../core/orden.service';
import { Repuesto, RepuestoService } from '../../core/repuesto.service';

/** Servicios y repuestos de la orden; los tres roles agregan y quitan repuestos (el stock lo mueve el servidor). */
@Component({
  selector: 'app-orden-repuestos',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './orden-repuestos.component.html',
})
export class OrdenRepuestosComponent implements OnChanges {
  @Input() orden!: Orden;
  @Output() cambio = new EventEmitter<void>();

  buscar = '';
  hallados: Pagina<Repuesto> | null = null;
  errorBusqueda = '';
  readonly envio = new Envio(() => this.cambio.emit());
  private peticion?: Subscription;

  constructor(private ordenes: OrdenService, private repuestos: RepuestoService) {}

  get puedeQuitar(): boolean { return !['ENTREGADO', 'CANCELADO'].includes(this.orden.estado); }
  // En LISTO ya paso el control del 10 %: el servidor no deja agregar.
  get puedeAgregar(): boolean { return this.puedeQuitar && this.orden.estado !== 'LISTO'; }

  // Al recargar la orden el stock pudo cambiar: se repite la busqueda.
  ngOnChanges(): void {
    this.buscarRepuestos();
  }

  buscarRepuestos(): void {
    this.peticion?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
    this.errorBusqueda = '';
    if (!this.buscar.trim()) {
      this.hallados = null;
      return;
    }
    this.peticion = this.repuestos.listar(this.buscar, '', false, 0, 5).subscribe({
      next: (p) => this.hallados = p,
      error: (e: HttpErrorResponse) => this.errorBusqueda = mensajeError(e),
    });
  }

  agregar(repuesto: Repuesto, cantidad: number): void {
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > repuesto.stock) {
      this.envio.error = `La cantidad de ${repuesto.nombre} debe ser un entero de 1 a ${repuesto.stock}`;
      return;
    }
    this.envio.enviar(this.ordenes.agregarRepuesto(this.orden.id, repuesto.id, cantidad));
  }

  quitar(linea: LineaRepuesto): void {
    if (!confirm(`¿Quitar ${linea.nombre} de la orden? Vuelve al stock.`)) {
      return;
    }
    this.envio.enviar(this.ordenes.quitarRepuesto(this.orden.id, linea.id));
  }
}
