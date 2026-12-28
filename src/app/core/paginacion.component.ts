import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Pagina } from './api';

@Component({
  selector: 'app-paginacion',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="paginacion">
      <small>Mostrando {{ pagina.content.length }} de {{ pagina.page.totalElements }}</small>
      @if (pagina.page.totalPages > 1) {
        <button type="button" [disabled]="pagina.page.number === 0" (click)="cambiar.emit(pagina.page.number - 1)">Anterior</button>
        <small>{{ pagina.page.number + 1 }} / {{ pagina.page.totalPages }}</small>
        <button type="button" [disabled]="pagina.page.number + 1 >= pagina.page.totalPages" (click)="cambiar.emit(pagina.page.number + 1)">Siguiente</button>
      }
    </div>
  `,
})
export class PaginacionComponent {
  @Input() pagina!: Pagina<unknown>;
  @Output() cambiar = new EventEmitter<number>(); // numero de pagina, desde 0
}
