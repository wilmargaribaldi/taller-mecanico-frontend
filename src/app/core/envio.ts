import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { mensajeError } from './api';

/**
 * Una accion sobre la orden: evita el doble clic, guarda el mensaje de error y al final siempre
 * avisa para recargar (ante un 409 la pantalla pudo quedar desactualizada).
 */
export class Envio {
  enviando = false;
  error = '';

  constructor(private alTerminar: () => void) {}

  enviar(peticion: Observable<unknown>, alGuardar: () => void = () => {}): void {
    if (this.enviando) {
      return;
    }
    this.enviando = true;
    this.error = '';
    peticion.subscribe({
      next: () => {
        this.enviando = false;
        alGuardar();
        this.alTerminar();
      },
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        this.error = mensajeError(e);
        this.alTerminar();
      },
    });
  }
}
