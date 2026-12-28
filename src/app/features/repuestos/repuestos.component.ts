import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { mensajeError, Pagina } from '../../core/api';
import { AuthService } from '../../core/auth.service';
import { PaginacionComponent } from '../../core/paginacion.component';
import { Repuesto, RepuestoDatos, RepuestoService } from '../../core/repuesto.service';
import { obligatorio, precio } from '../../core/validadores';

// Stock: entero de 0 en adelante.
const cantidad = [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)];

@Component({
  selector: 'app-repuestos',
  imports: [FormsModule, ReactiveFormsModule, PaginacionComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './repuestos.component.html',
})
export class RepuestosComponent {
  buscar = '';
  categoria = '';
  soloBajos = false;
  categorias: string[] = [];
  pagina: Pagina<Repuesto> | null = null;
  editando: number | null = null; // id del repuesto en el formulario; null = nuevo
  enviando = false;
  error = '';
  errorForm = '';
  readonly esAdmin: boolean; // solo el Administrador crea, edita y desactiva
  private peticionLista?: Subscription;
  private peticionRepuesto?: Subscription;

  // Igual que RepuestoRequest (los largos maximos van como maxlength en la plantilla).
  form = this.fb.group({
    codigo: ['', obligatorio],
    nombre: ['', obligatorio],
    categoria: [''],
    precioVenta: [null as number | null, precio],
    stock: [null as number | null, cantidad],
    stockMinimo: [null as number | null, cantidad],
  });

  constructor(private fb: FormBuilder, private repuestos: RepuestoService, auth: AuthService) {
    this.esAdmin = auth.rol === 'ADMINISTRADOR';
    this.cargar(0);
    this.cargarCategorias();
  }

  // El listado resalta tambien el stock igual al minimo (HU-13); el filtro "solo stock bajo" de la API usa "menor".
  esBajo(r: Repuesto): boolean { return r.stock <= r.stockMinimo; }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  cargar(page: number): void {
    this.error = '';
    this.peticionLista?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
    this.peticionLista = this.repuestos.listar(this.buscar, this.categoria, this.soloBajos, page).subscribe({
      next: (p) => {
        // Al desactivar el ultimo de una pagina se retrocede a la anterior.
        if (!p.content.length && p.page.number > 0) {
          this.cargar(p.page.number - 1);
          return;
        }
        this.pagina = p;
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  // shortcut: no hay endpoint de categorias; salen de los primeros 100 repuestos (maximo por pagina).
  // Si el catalogo crece, agregar un endpoint que las liste.
  cargarCategorias(): void {
    this.repuestos.listar('', '', false, 0, 100).subscribe({
      next: (p) => {
        this.categorias = [...new Set(p.content.flatMap((r) => r.categoria ?? []))].sort();
        if (this.categoria && !this.categorias.includes(this.categoria)) {
          this.categoria = '';
          this.cargar(0);
        }
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  // Deja el formulario vacio, listo para un repuesto nuevo.
  nuevo(): void {
    this.peticionRepuesto?.unsubscribe();
    this.editando = null;
    this.errorForm = '';
    this.form.reset();
  }

  // Se vuelve a pedir el repuesto: el stock de la tabla pudo cambiar por una orden y guardar lo reemplaza.
  editar(id: number): void {
    this.nuevo();
    this.peticionRepuesto = this.repuestos.obtener(id).subscribe({
      next: (r) => {
        this.editando = r.id;
        this.form.reset(r);
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); // el formulario esta al final
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  guardar(): void {
    this.errorForm = '';
    this.enviando = true;
    this.repuestos.guardar(this.editando, this.form.value as RepuestoDatos).subscribe({
      next: () => {
        this.enviando = false;
        this.nuevo();
        this.recargar();
      },
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        this.errorForm = mensajeError(e);
      },
    });
  }

  desactivar(repuesto: Repuesto): void {
    if (!confirm(`¿Desactivar el repuesto ${repuesto.nombre}?`)) {
      return;
    }
    this.error = '';
    this.repuestos.desactivar(repuesto.id).subscribe({
      next: () => {
        if (this.editando === repuesto.id) {
          this.nuevo();
        }
        this.recargar();
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  private recargar(): void {
    this.cargar(this.pagina?.page.number ?? 0);
    this.cargarCategorias();
  }
}
