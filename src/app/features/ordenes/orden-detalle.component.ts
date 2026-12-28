import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { mensajeError } from '../../core/api';
import { AuthService } from '../../core/auth.service';
import { Envio } from '../../core/envio';
import { CambioEstado, Orden, OrdenEdicion, OrdenService } from '../../core/orden.service';
import { Mecanico, UsuarioService } from '../../core/usuario.service';
import { largoFalla, noAntesDe } from '../../core/validadores';
import { CotizacionesComponent } from './cotizaciones.component';
import { OrdenRepuestosComponent } from './orden-repuestos.component';
import { TrabajosComponent } from './trabajos.component';

// Siguiente etapa que se pide a mano y quien puede pedirla (igual que OrdenService del backend).
// COTIZADO y APROBADO salen de las cotizaciones.
const SIGUIENTE: Record<string, { estado: string; roles: string[] }> = {
  RECIBIDO: { estado: 'DIAGNOSTICO', roles: ['ADMINISTRADOR', 'MECANICO'] },
  APROBADO: { estado: 'REPARACION', roles: ['ADMINISTRADOR', 'MECANICO'] },
  REPARACION: { estado: 'LISTO', roles: ['ADMINISTRADOR', 'MECANICO'] },
  LISTO: { estado: 'ENTREGADO', roles: ['ADMINISTRADOR', 'RECEPCIONISTA'] },
};

@Component({
  selector: 'app-orden-detalle',
  imports: [FormsModule, ReactiveFormsModule, RouterLink, DatePipe, TrabajosComponent, OrdenRepuestosComponent, CotizacionesComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './orden-detalle.component.html',
})
export class OrdenDetalleComponent {
  readonly etapas = [
    { estado: 'RECIBIDO', nombre: 'Recibido' },
    { estado: 'DIAGNOSTICO', nombre: 'Diagnóstico' },
    { estado: 'COTIZADO', nombre: 'Cotizado' },
    { estado: 'APROBADO', nombre: 'Aprobado' },
    { estado: 'REPARACION', nombre: 'Reparación' },
    { estado: 'LISTO', nombre: 'Listo' },
    { estado: 'ENTREGADO', nombre: 'Entregado' },
  ];
  readonly id: number;
  readonly rol: string;
  orden: Orden | null = null;
  historial: CambioEstado[] = [];
  mecanicos: Mecanico[] = [];
  editando = false;
  comentario = '';
  motivo = '';
  error = '';
  readonly estado = new Envio(() => this.cargar());
  readonly edicion = new Envio(() => this.cargar());
  private peticion?: Subscription;

  form = this.fb.group({
    fallaReportada: ['', largoFalla],
    prioridad: ['NORMAL'],
    mecanicoId: [null as number | null, Validators.required],
    fechaEntregaEst: [''],
  });

  constructor(
    private fb: FormBuilder, private ordenes: OrdenService, private usuarios: UsuarioService,
    auth: AuthService, route: ActivatedRoute,
  ) {
    this.id = Number(route.snapshot.paramMap.get('id'));
    this.rol = auth.rol;
    this.cargar();
  }

  get abierta(): boolean { return !!this.orden && !['ENTREGADO', 'CANCELADO'].includes(this.orden.estado); }
  get indiceActual(): number { return this.etapas.findIndex((e) => e.estado === this.orden?.estado); }

  // null = a este rol no le toca avanzar la orden ahora.
  get siguiente(): string | null {
    const paso = SIGUIENTE[this.orden?.estado ?? ''];
    return paso?.roles.includes(this.rol) ? paso.estado : null;
  }

  cargar(): void {
    this.peticion?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
    this.peticion = forkJoin({ orden: this.ordenes.obtener(this.id), historial: this.ordenes.historial(this.id) }).subscribe({
      next: ({ orden, historial }) => {
        this.error = '';
        this.orden = orden;
        this.historial = historial.content;
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e), // p. ej. 403: orden de otro mecanico
    });
  }

  cambiarEstado(nuevo: string): void {
    if (nuevo === 'ENTREGADO') {
      // Con saldo solo el Administrador puede entregar: su confirmacion es la autorizacion.
      const pregunta = this.orden!.saldo > 0 && this.rol === 'ADMINISTRADOR'
        ? `La orden tiene un saldo pendiente de S/ ${this.orden!.saldo.toFixed(2)}. ¿Autoriza la entrega?`
        : '¿Entregar el vehículo? La orden ya no se podrá modificar.';
      if (!confirm(pregunta)) {
        return;
      }
    }
    this.estado.enviar(this.ordenes.cambiarEstado(this.id, nuevo, this.comentario), () => this.comentario = '');
  }

  anular(): void {
    if (!confirm(`¿Anular la orden ${this.orden!.codigo}? Los repuestos vuelven al stock y no se puede deshacer.`)) {
      return;
    }
    this.estado.enviar(this.ordenes.anular(this.id, this.motivo.trim()), () => this.motivo = '');
  }

  // ---- edicion

  abrirEdicion(): void {
    const orden = this.orden!;
    this.edicion.error = '';
    this.form.controls.fechaEntregaEst.setValidators([Validators.required, noAntesDe(orden.fechaIngreso.slice(0, 10))]);
    this.form.reset({ ...orden, mecanicoId: orden.mecanico.id });
    this.editando = true;
    this.usuarios.mecanicos().subscribe({
      // El asignado puede estar ya inactivo y no venir en la lista: se conserva como opcion.
      next: (m) => this.mecanicos = m.some((x) => x.id === orden.mecanico.id) ? m : [orden.mecanico, ...m],
      error: (e: HttpErrorResponse) => this.edicion.error = mensajeError(e),
    });
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  guardarEdicion(): void {
    this.edicion.enviar(this.ordenes.editar(this.id, this.form.value as OrdenEdicion), () => this.editando = false);
  }
}
