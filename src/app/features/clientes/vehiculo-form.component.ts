import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { mensajeError } from '../../core/api';
import { obligatorio } from '../../core/validadores';
import { Vehiculo, VehiculoDatos, VehiculoService } from '../../core/vehiculo.service';

/** Alta y edicion de un vehiculo. Lo usan la ficha del cliente y el formulario de orden. */
@Component({
  selector: 'app-vehiculo-form',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './vehiculo-form.component.html',
})
export class VehiculoFormComponent implements OnChanges {
  @Input() clienteId!: number;
  @Input() vehiculo: Vehiculo | null = null; // null = nuevo
  @Output() guardado = new EventEmitter<Vehiculo>();
  @Output() cancelado = new EventEmitter<void>();

  enviando = false;
  errorForm = '';
  readonly anioActual = new Date().getFullYear();

  // Igual que VehiculoRequest.
  form = this.fb.group({
    placa: ['', [Validators.required, Validators.pattern(/^\s*[A-Za-z0-9]{2,4}-?[A-Za-z0-9]{2,4}\s*$/)]],
    marca: ['', obligatorio],
    modelo: ['', obligatorio],
    anio: [null as number | null, [Validators.min(1900), Validators.max(this.anioActual), Validators.pattern(/^\d+$/)]],
    color: [''],
    combustible: [''],
  });

  constructor(private fb: FormBuilder, private vehiculos: VehiculoService) {}

  ngOnChanges(): void {
    this.errorForm = '';
    this.form.reset(this.vehiculo ?? {});
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  guardar(): void {
    this.errorForm = '';
    this.enviando = true;
    const datos = { ...this.form.value, clienteId: this.clienteId } as VehiculoDatos;
    this.vehiculos.guardar(this.vehiculo?.id ?? null, datos).subscribe({
      next: (vehiculo) => {
        this.enviando = false;
        this.guardado.emit(vehiculo);
      },
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        this.errorForm = mensajeError(e);
      },
    });
  }
}
