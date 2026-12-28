import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { Envio } from '../../core/envio';
import { Orden, OrdenService } from '../../core/orden.service';

/** Diagnostico y trabajos de la orden. Los escriben el Mecanico asignado y el Administrador. */
@Component({
  selector: 'app-trabajos',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './trabajos.component.html',
})
export class TrabajosComponent implements OnChanges {
  @Input() orden!: Orden;
  @Output() cambio = new EventEmitter<void>();

  readonly envio = new Envio(() => this.cambio.emit());
  private readonly rol: string;

  form = this.fb.group({ diagnostico: [''], trabajosRealizados: [''] });

  constructor(private fb: FormBuilder, private ordenes: OrdenService, auth: AuthService) {
    this.rol = auth.rol;
  }

  get puedeEditar(): boolean {
    return this.rol !== 'RECEPCIONISTA' && !['ENTREGADO', 'CANCELADO'].includes(this.orden.estado);
  }

  get vacio(): boolean {
    return !this.form.value.diagnostico?.trim() && !this.form.value.trabajosRealizados?.trim();
  }

  // La orden se recarga tras cada accion: no pisar lo que se esta escribiendo y aun no se guarda.
  ngOnChanges(): void {
    if (!this.form.dirty) {
      this.form.reset({
        diagnostico: this.orden.diagnostico ?? '',
        trabajosRealizados: this.orden.trabajosRealizados ?? '',
      });
    }
  }

  guardar(): void {
    const { diagnostico, trabajosRealizados } = this.form.value;
    this.envio.enviar(
      this.ordenes.diagnosticar(this.orden.id, diagnostico ?? '', trabajosRealizados ?? ''),
      () => this.form.markAsPristine(),
    );
  }
}
