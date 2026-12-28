import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { mensajeError, Pagina } from '../../core/api';
import { Cliente, ClienteService, OrdenResumen } from '../../core/cliente.service';
import { PaginacionComponent } from '../../core/paginacion.component';
import { Vehiculo, VehiculoService } from '../../core/vehiculo.service';
import { ClienteFormComponent } from './cliente-form.component';
import { VehiculosComponent } from './vehiculos.component';

@Component({
  selector: 'app-clientes',
  imports: [FormsModule, RouterLink, DatePipe, PaginacionComponent, ClienteFormComponent, VehiculosComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './clientes.component.html',
})
export class ClientesComponent {
  buscar = '';
  placa = '';
  porPlaca: Pagina<Vehiculo> | null = null;
  pagina: Pagina<Cliente> | null = null;
  elegido: Cliente | null = null;
  historial: Pagina<OrdenResumen> | null = null;
  mostrarForm = false;
  enForm: Cliente | null = null; // cliente que se edita; null = nuevo
  error = '';
  private peticionLista?: Subscription;
  private peticionHistorial?: Subscription;
  private peticionPlaca?: Subscription;
  private peticionDuenio?: Subscription;

  constructor(private clientes: ClienteService, private vehiculos: VehiculoService) {
    this.cargar(0);
  }

  cargar(page: number): void {
    this.error = '';
    this.peticionLista?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
    this.peticionLista = this.clientes.listar(this.buscar, page).subscribe({
      next: (p) => {
        // Al eliminar el ultimo de una pagina se retrocede a la anterior.
        if (!p.content.length && p.page.number > 0) {
          this.cargar(p.page.number - 1);
          return;
        }
        this.pagina = p;
        if (!this.elegido && p.content.length) {
          this.elegir(p.content[0]);
        }
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  buscarPlaca(page: number): void {
    this.peticionPlaca?.unsubscribe();
    if (!this.placa.trim()) {
      this.porPlaca = null;
      return;
    }
    this.peticionPlaca = this.vehiculos.buscar(this.placa, page).subscribe({
      next: (p) => {
        if (!p.content.length && p.page.number > 0) {
          this.buscarPlaca(p.page.number - 1);
          return;
        }
        this.porPlaca = p;
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  elegirDuenio(vehiculo: Vehiculo): void {
    this.peticionDuenio?.unsubscribe();
    this.peticionDuenio = this.clientes.obtener(vehiculo.clienteId).subscribe({
      next: (cliente) => this.elegir(cliente),
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  // Un vehiculo cambio: la placa puede aparecer en el historial y en la busqueda.
  recargarPorVehiculo(): void {
    this.cargarHistorial(this.historial?.page.number ?? 0);
    this.buscarPlaca(this.porPlaca?.page.number ?? 0);
  }

  elegir(cliente: Cliente): void {
    this.error = '';
    this.elegido = cliente;
    this.historial = null;
    this.cargarHistorial(0);
  }

  cargarHistorial(page: number): void {
    this.peticionHistorial?.unsubscribe();
    this.peticionHistorial = this.clientes.ordenes(this.elegido!.id, page).subscribe({
      next: (p) => this.historial = p,
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  nuevo(): void {
    this.abrirForm(null);
  }

  editar(): void {
    this.abrirForm(this.elegido);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // en tableta el formulario queda arriba de la ficha
  }

  private abrirForm(cliente: Cliente | null): void {
    this.enForm = cliente;
    this.mostrarForm = true;
  }

  clienteGuardado(cliente: Cliente): void {
    this.mostrarForm = false;
    this.elegir(cliente);
    this.cargar(this.pagina?.page.number ?? 0);
    this.buscarPlaca(this.porPlaca?.page.number ?? 0); // muestra el nombre del duenio
  }

  eliminar(): void {
    const cliente = this.elegido!;
    if (!confirm(`¿Eliminar al cliente ${cliente.nombres}?`)) {
      return;
    }
    this.error = '';
    this.clientes.eliminar(cliente.id).subscribe({
      next: () => {
        if (this.enForm?.id === cliente.id) {
          this.mostrarForm = false;
        }
        this.elegido = null;
        this.cargar(this.pagina?.page.number ?? 0);
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e), // 409 si tiene vehiculos
    });
  }
}
