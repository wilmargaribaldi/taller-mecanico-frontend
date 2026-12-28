import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { mensajeError } from '../../core/api';
import { AuthService } from '../../core/auth.service';
import { Envio } from '../../core/envio';
import { Cotizacion, Orden, OrdenService } from '../../core/orden.service';
import { precio } from '../../core/validadores';

/** Costos de la orden y, para Administrador y Recepcionista, sus cotizaciones. Los pagos son del Sprint 3. */
@Component({
  selector: 'app-cotizaciones',
  imports: [FormsModule, ReactiveFormsModule, DatePipe],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './cotizaciones.component.html',
})
export class CotizacionesComponent implements OnChanges {
  @Input() orden!: Orden;
  @Output() cambio = new EventEmitter<void>();

  lista: Cotizacion[] | null = null;
  medio = 'PRESENCIAL';
  errorLista = '';
  readonly gestiona: boolean; // el Mecanico solo ve los costos (el backend le niega las cotizaciones)
  readonly envio = new Envio(() => this.cambio.emit());
  private peticion?: Subscription;

  form = this.fb.group({ monto: [null as number | null, precio] });

  constructor(private fb: FormBuilder, private ordenes: OrdenService, auth: AuthService) {
    this.gestiona = auth.rol !== 'MECANICO';
  }

  get manoObra(): number { return this.orden.servicios.reduce((a, s) => a + s.precio * s.cantidad, 0); }
  get totalRepuestos(): number { return this.orden.repuestos.reduce((a, r) => a + r.precioUnitario * r.cantidad, 0); }
  get abierta(): boolean { return !['ENTREGADO', 'CANCELADO'].includes(this.orden.estado); }
  get pendiente(): Cotizacion | undefined { return this.lista?.find((c) => c.estado === 'PENDIENTE'); }

  // El total supera en mas de 10 % la ultima aprobada (se compara en centimos, como en el backend).
  get sobrecosto(): boolean {
    const aprobada = [...(this.lista ?? [])].reverse().find((c) => c.estado === 'APROBADA');
    return !!aprobada && Math.round(this.orden.total * 100) * 100 > Math.round(aprobada.monto * 100) * 110;
  }

  get puedeCotizar(): boolean {
    if (!this.lista || this.pendiente) {
      return false;
    }
    switch (this.orden.estado) {
      case 'DIAGNOSTICO': return !!this.orden.diagnostico;
      case 'COTIZADO': return true; // se rechazo la anterior
      case 'APROBADO':
      case 'REPARACION': return this.sobrecosto;
      default: return false;
    }
  }

  ngOnChanges(): void {
    if (!this.form.dirty) {
      this.form.reset({ monto: this.orden.total });
    }
    if (this.gestiona) {
      this.peticion?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
      this.peticion = this.ordenes.cotizaciones(this.orden.id).subscribe({
        next: (p) => {
          this.errorLista = '';
          this.lista = p.content;
        },
        error: (e: HttpErrorResponse) => this.errorLista = mensajeError(e),
      });
    }
  }

  cotizar(): void {
    this.envio.enviar(this.ordenes.cotizar(this.orden.id, this.form.value.monto!), () => this.form.markAsPristine());
  }

  responder(cotizacion: Cotizacion, estado: 'APROBADA' | 'RECHAZADA'): void {
    const verbo = estado === 'APROBADA' ? 'APROBÓ' : 'RECHAZÓ';
    if (!confirm(`¿Registrar que el cliente ${verbo} la cotización de S/ ${cotizacion.monto.toFixed(2)}?`)) {
      return;
    }
    this.envio.enviar(this.ordenes.responderCotizacion(cotizacion.id, estado, this.medio));
  }
}
