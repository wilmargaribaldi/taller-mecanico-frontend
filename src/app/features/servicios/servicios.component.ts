import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { mensajeError } from '../../core/api';
import { AuthService } from '../../core/auth.service';
import { Servicio, ServicioDatos, ServicioService } from '../../core/servicio.service';
import { obligatorio, precio } from '../../core/validadores';

@Component({
  selector: 'app-servicios',
  imports: [FormsModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './servicios.component.html',
})
export class ServiciosComponent {
  buscar = '';
  lista: Servicio[] | null = null;
  editando: number | null = null; // id del servicio en el formulario; null = nuevo
  enviando = false;
  error = '';
  errorForm = '';
  readonly esAdmin: boolean; // solo el Administrador crea, edita, cambia precios y desactiva
  private peticionLista?: Subscription;

  // Igual que ServicioRequest (los largos maximos van como maxlength en la plantilla).
  form = this.fb.group({
    nombre: ['', obligatorio],
    descripcion: [''],
    precioBase: [null as number | null, precio],
  });

  constructor(private fb: FormBuilder, private servicios: ServicioService, auth: AuthService) {
    this.esAdmin = auth.rol === 'ADMINISTRADOR';
    this.cargar();
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  cargar(): void {
    this.error = '';
    this.peticionLista?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
    this.peticionLista = this.servicios.listar(this.buscar).subscribe({
      next: (lista) => this.lista = lista,
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  // Deja el formulario vacio, listo para un servicio nuevo.
  nuevo(): void {
    this.editando = null;
    this.errorForm = '';
    this.form.reset();
  }

  editar(servicio: Servicio): void {
    this.nuevo();
    this.editando = servicio.id;
    this.form.reset(servicio);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); // el formulario esta al final
  }

  guardar(): void {
    this.errorForm = '';
    this.enviando = true;
    this.servicios.guardar(this.editando, this.form.value as ServicioDatos).subscribe({
      next: () => {
        this.enviando = false;
        this.nuevo();
        this.cargar();
      },
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        this.errorForm = mensajeError(e);
      },
    });
  }

  desactivar(servicio: Servicio): void {
    if (!confirm(`¿Desactivar el servicio ${servicio.nombre}?`)) {
      return;
    }
    this.error = '';
    this.servicios.desactivar(servicio.id).subscribe({
      next: () => {
        if (this.editando === servicio.id) {
          this.nuevo();
        }
        this.cargar();
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }
}
