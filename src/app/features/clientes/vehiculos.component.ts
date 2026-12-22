import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { mensajeError, Pagina } from '../../core/api';
import { Cliente } from '../../core/cliente.service';
import { PaginacionComponent } from '../../core/paginacion.component';
import { obligatorio } from '../../core/validadores';
import { OrdenDeVehiculo, Vehiculo, VehiculoDatos, VehiculoService } from '../../core/vehiculo.service';

/** Vehiculos del cliente elegido: alta, edicion, eliminacion e historial de ordenes. */
@Component({
  selector: 'app-vehiculos',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, PaginacionComponent],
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
  editando: number | null = null; // id del vehiculo en el formulario; null = nuevo
  enviando = false;
  error = '';
  errorForm = '';
  readonly anioActual = new Date().getFullYear();
  private peticionLista?: Subscription;
  private peticionHistorial?: Subscription;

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
    this.pagina = null;
    this.historialDe = null;
    this.mostrarForm = false;
    this.cargar(0);
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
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
    this.editando = vehiculo?.id ?? null;
    this.errorForm = '';
    this.form.reset(vehiculo ?? {});
    this.mostrarForm = true;
  }

  guardar(): void {
    this.errorForm = '';
    this.enviando = true;
    const datos = { ...this.form.value, clienteId: this.cliente.id } as VehiculoDatos;
    this.vehiculos.guardar(this.editando, datos).subscribe({
      next: () => {
        this.enviando = false;
        this.mostrarForm = false;
        this.historialDe = null; // la placa pudo cambiar
        this.cargar(this.pagina?.page.number ?? 0);
        this.cambio.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        this.errorForm = mensajeError(e);
      },
    });
  }

  eliminar(vehiculo: Vehiculo): void {
    if (!confirm(`¿Eliminar el vehículo ${vehiculo.placa}?`)) {
      return;
    }
    this.error = '';
    this.vehiculos.eliminar(vehiculo.id).subscribe({
      next: () => {
        if (this.editando === vehiculo.id) {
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
