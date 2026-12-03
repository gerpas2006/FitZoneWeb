import { Component, input } from '@angular/core';

/** Colores disponibles para el valor de la tarjeta. */
export type ColorKpi = 'oscuro' | 'gris' | 'verde' | 'rojo' | 'ambar' | 'acento';

/**
 * Tarjeta de indicador (KPI): un número grande con una etiqueta debajo.
 *
 * Se reutiliza en las páginas de cuotas, accesos e informes, que antes repetían
 * el mismo HTML y CSS cada una por su cuenta.
 *
 * @example <app-kpi-card [valor]="pagadas()" etiqueta="PAGADAS" color="verde" />
 */
@Component({
  selector: 'app-kpi-card',
  styleUrl: './kpi-card.css',
  templateUrl: './kpi-card.html',
})
export class KpiCard {
  /** Valor principal que se muestra en grande. */
  readonly valor = input.required<string | number>();
  /** Texto descriptivo que aparece debajo del valor. */
  readonly etiqueta = input.required<string>();
  /** Color del valor (por defecto, oscuro). */
  readonly color = input<ColorKpi>('oscuro');
}
