import { ChangeDetectionStrategy, Component, ElementRef, ViewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormBuilder, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { mensajeError, Pagina } from '../../core/api';
import { Cliente, ClienteService } from '../../core/cliente.service';
import { OrdenNueva, OrdenService } from '../../core/orden.service';
import { Repuesto, RepuestoService } from '../../core/repuesto.service';
import { Servicio, ServicioService } from '../../core/servicio.service';
import { Mecanico, UsuarioService } from '../../core/usuario.service';
import { Vehiculo, VehiculoService } from '../../core/vehiculo.service';
import { ClienteFormComponent } from '../clientes/cliente-form.component';
import { VehiculoFormComponent } from '../clientes/vehiculo-form.component';

// AAAA-MM-DD en hora local (toISOString daria la fecha UTC: otro dia desde las 19:00 en Peru).
const HOY = new Date().toLocaleDateString('en-CA');

// Como OrdenRequest: de 10 a 500 caracteres sin contar los espacios de los extremos.
function largoFalla(c: AbstractControl): ValidationErrors | null {
  const largo = (c.value ?? '').trim().length;
  return largo >= 10 && largo <= 500 ? null : { largo: true };
}

function desdeHoy(c: AbstractControl): ValidationErrors | null {
  return c.value && c.value < HOY ? { pasada: true } : null;
}

const entero = Validators.pattern(/^\d+$/);

@Component({
  selector: 'app-orden-form',
  imports: [FormsModule, ReactiveFormsModule, ClienteFormComponent, VehiculoFormComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './orden-form.component.html',
})
export class OrdenFormComponent {
  @ViewChild('dialogo') dialogo!: ElementRef<HTMLDialogElement>;

  readonly hoy = HOY;
  buscarCliente = '';
  clientesHallados: Pagina<Cliente> | null = null;
  cliente: Cliente | null = null;
  vehiculos: Vehiculo[] = [];
  mecanicos: Mecanico[] = [];
  catalogo: Servicio[] = [];
  buscarRepuesto = '';
  repuestosHallados: Pagina<Repuesto> | null = null;
  modal: '' | 'cliente' | 'vehiculo' = '';
  enviando = false;
  error = '';
  errorForm = '';
  private peticionClientes?: Subscription;
  private peticionVehiculos?: Subscription;
  private peticionRepuestos?: Subscription;

  form = this.fb.group({
    vehiculoId: [null as number | null, Validators.required],
    kilometraje: [null as number | null, [Validators.required, Validators.min(0), Validators.max(2147483647), entero]],
    fallaReportada: ['', largoFalla],
    mecanicoId: [null as number | null, Validators.required],
    prioridad: ['NORMAL'],
    fechaEntregaEst: ['', [Validators.required, desdeHoy]],
    servicios: this.fb.array([this.filaServicio()], Validators.required), // required: al menos una fila
    repuestos: this.fb.array<ReturnType<OrdenFormComponent['filaRepuesto']>>([]),
  });

  constructor(
    private fb: FormBuilder, private router: Router, private ordenes: OrdenService,
    private clienteService: ClienteService, private vehiculoService: VehiculoService,
    private repuestoService: RepuestoService, servicios: ServicioService, usuarios: UsuarioService,
  ) {
    const error = (e: HttpErrorResponse) => this.error = mensajeError(e);
    usuarios.mecanicos().subscribe({ next: (m) => this.mecanicos = m, error });
    servicios.listar('').subscribe({ next: (s) => this.catalogo = s, error });
  }

  get servicios() { return this.form.controls.servicios; }
  get repuestos() { return this.form.controls.repuestos; }
  get totalServicios(): number { return this.servicios.controls.reduce((a, f) => a + this.precioServicio(f.value.servicioId) * (f.value.cantidad ?? 0), 0); }
  get totalRepuestos(): number { return this.repuestos.controls.reduce((a, f) => a + f.value.repuesto!.precioVenta * (f.value.cantidad ?? 0), 0); }
  get total(): number { return this.totalServicios + this.totalRepuestos; }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  // Solo para mostrar: el precio que vale es el que copia el servidor.
  precioServicio(id: number | null | undefined): number {
    return this.catalogo.find((s) => s.id === id)?.precioBase ?? 0;
  }

  // ---- cliente y vehiculo

  buscarClientes(): void {
    this.peticionClientes?.unsubscribe(); // una respuesta atrasada no debe pisar a la actual
    if (!this.buscarCliente.trim()) {
      this.clientesHallados = null;
      return;
    }
    this.peticionClientes = this.clienteService.listar(this.buscarCliente, 0).subscribe({
      next: (p) => this.clientesHallados = p,
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  // Al escribir se deja de tener cliente elegido (y vehiculo).
  escribirCliente(): void {
    this.quitarCliente();
    this.buscarClientes();
  }

  elegirCliente(cliente: Cliente): void {
    this.quitarCliente();
    this.peticionClientes?.unsubscribe();
    this.clientesHallados = null;
    this.cliente = cliente;
    this.buscarCliente = cliente.nombres;
    this.cargarVehiculos();
  }

  private quitarCliente(): void {
    this.peticionVehiculos?.unsubscribe();
    this.cliente = null;
    this.vehiculos = [];
    this.form.controls.vehiculoId.reset();
  }

  private cargarVehiculos(elegir: number | null = null): void {
    // shortcut: trae los primeros 100 vehiculos del cliente; si alguno tiene mas, poner un buscador por placa.
    this.peticionVehiculos?.unsubscribe();
    this.peticionVehiculos = this.vehiculoService.listarPorCliente(this.cliente!.id, 0, 100).subscribe({
      next: (p) => {
        this.vehiculos = p.content;
        if (elegir !== null) {
          this.form.controls.vehiculoId.setValue(elegir);
        }
      },
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  // ---- ventana modal

  abrirModal(modal: 'cliente' | 'vehiculo'): void {
    this.modal = modal;
    this.dialogo.nativeElement.showModal();
  }

  cerrarModal(): void {
    this.modal = ''; // no esperar al evento (close), que llega despues
    this.dialogo.nativeElement.close();
  }

  clienteCreado(cliente: Cliente): void {
    this.elegirCliente(cliente);
    this.modal = 'vehiculo'; // un cliente nuevo todavia no tiene vehiculos
  }

  vehiculoCreado(vehiculo: Vehiculo): void {
    this.cerrarModal();
    this.cargarVehiculos(vehiculo.id);
  }

  // ---- servicios y repuestos

  private filaServicio() {
    return this.fb.group({
      servicioId: [null as number | null, Validators.required],
      cantidad: [1 as number | null, [Validators.required, Validators.min(1), Validators.max(100), entero]],
    });
  }

  private filaRepuesto(repuesto: Repuesto) {
    return this.fb.group({
      repuesto: [repuesto],
      cantidad: [1 as number | null, [Validators.required, Validators.min(1), Validators.max(repuesto.stock), entero]],
    });
  }

  agregarServicio(): void { this.servicios.push(this.filaServicio()); }

  buscarRepuestos(): void {
    this.peticionRepuestos?.unsubscribe();
    if (!this.buscarRepuesto.trim()) {
      this.repuestosHallados = null;
      return;
    }
    this.peticionRepuestos = this.repuestoService.listar(this.buscarRepuesto, '', false, 0, 5).subscribe({
      next: (p) => this.repuestosHallados = p,
      error: (e: HttpErrorResponse) => this.error = mensajeError(e),
    });
  }

  // Cada repuesto va en una sola fila: asi el maximo de la cantidad es su stock.
  agregado(id: number): boolean {
    return this.repuestos.controls.some((f) => f.value.repuesto!.id === id);
  }

  agregarRepuesto(repuesto: Repuesto): void { this.repuestos.push(this.filaRepuesto(repuesto)); }

  // ---- envio

  guardar(): void {
    if (this.form.invalid || this.enviando) {
      return;
    }
    const v = this.form.getRawValue();
    const datos = {
      ...v,
      repuestos: v.repuestos.map((r) => ({ repuestoId: r.repuesto!.id, cantidad: r.cantidad })),
    } as OrdenNueva;
    this.errorForm = '';
    this.enviando = true;
    this.ordenes.crear(datos).subscribe({
      next: (orden) => this.router.navigate(['/ordenes', orden.id]),
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        this.errorForm = mensajeError(e); // p. ej. kilometraje menor al ultimo o sin stock
      },
    });
  }

  cancelar(): void { this.router.navigate(['/ordenes']); }
}
