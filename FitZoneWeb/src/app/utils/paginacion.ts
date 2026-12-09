import { Signal, computed, signal } from '@angular/core';

/** Tamaño de página por defecto de los listados. */
export const TAM_PAGINA = 10;

/**
 * Tamaño que se pide a la API cuando se quiere traer "todo" de una vez
 * (Spring limita el tamaño de página a 2000 por defecto).
 */
export const TAM_TODO = 2000;

/**
 * Paginación en el cliente sobre una lista ya filtrada.
 *
 * Se usa en las páginas que filtran en el navegador (por mes, rol, búsqueda...):
 * si se paginara en el servidor y luego se filtrara, una página podría quedarse vacía
 * aunque hubiera resultados en otras. Aquí primero se filtra y después se trocea.
 *
 * Si la lista se reduce (por ejemplo al cambiar un filtro) y la página actual deja de existir,
 * se muestra automáticamente la última página disponible.
 *
 * @param lista Signal con la lista completa (ya filtrada).
 * @param tam Elementos por página.
 */
export function crearPaginacion<T>(lista: Signal<T[]>, tam = TAM_PAGINA) {
  const paginaElegida = signal(0);

  const totalPaginas = computed(() => Math.ceil(lista().length / tam));
  const pagina = computed(() => Math.max(0, Math.min(paginaElegida(), totalPaginas() - 1)));
  const elementos = computed(() => lista().slice(pagina() * tam, (pagina() + 1) * tam));

  return {
    /** Página que se está viendo (empieza en 0). */
    pagina,
    /** Número total de páginas de la lista filtrada. */
    totalPaginas,
    /** Elementos de la página actual. */
    elementos,
    /** Cambia a la página indicada. */
    irA: (nueva: number) => paginaElegida.set(nueva),
    /** Vuelve a la primera página (útil al cambiar un filtro). */
    reiniciar: () => paginaElegida.set(0),
  };
}
