import { Component, computed, input, output } from '@angular/core';

/**
 * Paginador reutilizable con botones "Anterior" y "Siguiente".
 *
 * No sabe nada de los datos: recibe la página actual y el total de páginas
 * y avisa al padre con el número de la nueva página para que la pida a la API.
 * Las páginas empiezan en 0, igual que en Spring Data (Pageable).
 *
 * @example <app-paginador [pagina]="pagina()" [totalPaginas]="total()" (cambiarPagina)="cargar($event)" />
 */
@Component({
  selector: 'app-paginador',
  styleUrl: './paginador.css',
  templateUrl: './paginador.html',
})
export class Paginador {
  /** Página actual (empieza en 0). */
  readonly pagina = input.required<number>();
  /** Número total de páginas. */
  readonly totalPaginas = input.required<number>();
  /** Si es true, los botones se desactivan (por ejemplo, mientras se carga). */
  readonly deshabilitado = input(false);

  /** Se emite con el número de la página a la que se quiere ir. */
  readonly cambiarPagina = output<number>();

  protected readonly esPrimera = computed(() => this.pagina() <= 0);
  protected readonly esUltima = computed(() => this.pagina() + 1 >= this.totalPaginas());

  /**
   * Emite la nueva página si está dentro de los límites.
   * @param desplazamiento -1 para ir atrás, 1 para ir adelante.
   */
  protected mover(desplazamiento: number): void {
    const nueva = this.pagina() + desplazamiento;
    if (nueva >= 0 && nueva < this.totalPaginas()) {
      this.cambiarPagina.emit(nueva);
    }
  }
}
