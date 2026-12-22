import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { mensajeError, Pagina } from '../../core/api';
import { PaginacionComponent } from '../../core/paginacion.component';
import { ROLES, Usuario, UsuarioDatos, UsuarioService } from '../../core/usuario.service';
import { obligatorio } from '../../core/validadores';

@Component({
  selector: 'app-usuarios',
  imports: [FormsModule, ReactiveFormsModule, PaginacionComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './usuarios.component.html',
})
export class UsuariosComponent {
  buscar = '';
  rol = '';
  pagina: Pagina<Usuario> | null = null;
  editando: number | null = null; // id del usuario en el formulario; null = nuevo
  enviando = false;
  error = '';
  errorForm = '';
  readonly roles = ROLES;
  private peticionLista?: Subscription;

  // Igual que UsuarioRequest; al editar, password se deshabilita (UsuarioEdicion no la pide).
  form = this.fb.group({
    nombre: ['', obligatorio],
    correo: ['', [Validators.required, Validators.email]],
    password: ['', [...obligatorio, Validators.minLength(8)]],
    rolId: [null as number | null, Validators.required],
  });

  constructor(private fb: FormBuilder, private usuarios: UsuarioService) {
    this.cargar(0);
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  cargar(page: number): void {
    this.error = '';
    this.peticionLista?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
    this.peticionLista = this.usuarios.listar(this.buscar, this.rol, page).subscribe({
      next: (p) => this.pagina = p,
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  // Deja el formulario vacio, listo para un usuario nuevo.
  nuevo(): void {
    this.editando = null;
    this.errorForm = '';
    this.form.controls.password.enable();
    this.form.reset();
  }

  editar(usuario: Usuario): void {
    this.nuevo();
    this.editando = usuario.id;
    this.form.controls.password.disable(); // no se valida ni se envia
    this.form.patchValue({ ...usuario, rolId: ROLES.find((r) => r.nombre === usuario.rol)?.id ?? null });
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); // el formulario esta al final
  }

  guardar(): void {
    this.errorForm = '';
    this.enviando = true;
    this.usuarios.guardar(this.editando, this.form.value as UsuarioDatos).subscribe({
      next: () => {
        this.enviando = false;
        this.nuevo();
        this.cargar(this.pagina?.page.number ?? 0);
      },
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        this.errorForm = mensajeError(e);
      },
    });
  }

  desactivar(usuario: Usuario): void {
    if (!confirm(`¿Desactivar a ${usuario.nombre}? No podrá iniciar sesión.`)) {
      return;
    }
    this.error = '';
    this.usuarios.desactivar(usuario.id).subscribe({
      next: () => this.cargar(this.pagina?.page.number ?? 0),
      error: (e: HttpErrorResponse) => this.error = mensajeError(e), // 409 si es el propio usuario
    });
  }
}
