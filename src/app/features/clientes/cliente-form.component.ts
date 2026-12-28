import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { mensajeError } from '../../core/api';
import { Cliente, ClienteDatos, ClienteService } from '../../core/cliente.service';
import { obligatorio } from '../../core/validadores';

// Igual que ClienteRequest: un DNI tiene 8 digitos; los demas tipos solo validan la longitud.
function dniValido(form: AbstractControl): ValidationErrors | null {
  const { tipoDocumento, numeroDocumento } = form.value;
  return tipoDocumento === 'DNI' && !/^\d{8}$/.test((numeroDocumento ?? '').trim()) ? { dni: true } : null;
}

/** Alta y edicion de un cliente. Lo usan la pantalla de clientes y el formulario de orden. */
@Component({
  selector: 'app-cliente-form',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './cliente-form.component.html',
})
export class ClienteFormComponent implements OnChanges {
  @Input() cliente: Cliente | null = null; // null = nuevo
  @Output() guardado = new EventEmitter<Cliente>();
  @Output() cancelado = new EventEmitter<void>();

  enviando = false;
  errorForm = '';

  form = this.fb.group({
    tipoDocumento: ['DNI'],
    numeroDocumento: ['', obligatorio],
    nombres: ['', obligatorio],
    telefono: ['', obligatorio],
    correo: ['', Validators.email],
    direccion: [''],
  }, { validators: dniValido });

  constructor(private fb: FormBuilder, private clientes: ClienteService) {}

  get documentoInvalido(): boolean {
    return this.invalido('numeroDocumento') || (this.form.hasError('dni') && this.form.controls.numeroDocumento.touched);
  }

  ngOnChanges(): void {
    this.errorForm = '';
    this.form.reset(this.cliente ?? { tipoDocumento: 'DNI' });
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  guardar(): void {
    this.errorForm = '';
    this.enviando = true;
    this.clientes.guardar(this.cliente?.id ?? null, this.form.value as ClienteDatos).subscribe({
      next: (cliente) => {
        this.enviando = false;
        this.guardado.emit(cliente);
      },
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        this.errorForm = mensajeError(e);
      },
    });
  }
}
