import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { mensajeError, Pagina } from '../../core/api';
import { AuthService } from '../../core/auth.service';
import { FiltrosOrden, OrdenListado, OrdenService } from '../../core/orden.service';
import { PaginacionComponent } from '../../core/paginacion.component';
import { Mecanico, UsuarioService } from '../../core/usuario.service';

@Component({
  selector: 'app-ordenes-lista',
  imports: [FormsModule, RouterLink, DatePipe, PaginacionComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './ordenes-lista.component.html',
})
export class OrdenesListaComponent {
  estados = ['RECIBIDO', 'DIAGNOSTICO', 'COTIZADO', 'APROBADO', 'REPARACION', 'LISTO', 'ENTREGADO', 'CANCELADO'];
  filtros: FiltrosOrden = { buscar: '', estado: '', mecanicoId: null, desde: '', hasta: '' };
  mecanicos: Mecanico[] = [];
  pagina: Pagina<OrdenListado> | null = null;
  error = '';
  readonly esMecanico: boolean;
  private peticion?: Subscription;

  constructor(private ordenes: OrdenService, auth: AuthService, usuarios: UsuarioService) {
    this.esMecanico = auth.rol === 'MECANICO';
    // El Mecanico solo ve las suyas y el backend le niega la lista de mecanicos.
    if (!this.esMecanico) {
      usuarios.mecanicos().subscribe({
        next: (m) => this.mecanicos = m,
        error: (e: HttpErrorResponse) => this.error = mensajeError(e),
      });
    }
    this.cargar(0);
  }

  get sinOrdenes(): string {
    return this.esMecanico && !Object.values(this.filtros).some(Boolean)
      ? 'No tiene órdenes asignadas'
      : 'No hay órdenes con ese filtro';
  }

  cargar(page: number): void {
    this.error = '';
    this.peticion?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
    this.peticion = this.ordenes.listar(this.filtros, page).subscribe({
      next: (p) => this.pagina = p,
      error: (e: HttpErrorResponse) => {
        this.pagina = null; // la tabla anterior no corresponde a estos filtros
        this.error = mensajeError(e); // p. ej. "desde" posterior a "hasta"
      },
    });
  }
}
