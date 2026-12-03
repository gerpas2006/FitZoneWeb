import { Component, input, output } from '@angular/core';

/**
 * Muestra el estado de una petición: un spinner mientras se carga
 * o un mensaje de error con un botón para reintentar.
 *
 * Se usa en las páginas del socio para no repetir el mismo bloque en cada una.
 *
 * @example
 * <app-estado-carga [cargando]="cargando()" [error]="error()"
 *   mensajeCarga="Cargando cuotas..." (reintentar)="cargarCuotas()" />
 */
@Component({
  selector: 'app-estado-carga',
  styleUrl: './estado-carga.css',
  templateUrl: './estado-carga.html',
})
export class EstadoCarga {
  /** true mientras la petición está en curso. */
  readonly cargando = input(false);
  /** Mensaje de error; si está vacío no hay error. */
  readonly error = input('');
  /** Texto que acompaña al spinner. */
  readonly mensajeCarga = input('Cargando...');

  /** Se emite al pulsar "Reintentar" para que el padre repita la petición. */
  readonly reintentar = output<void>();
}
