/** Respuesta paginada de Spring (Page<T>): contenido de la página y datos de paginación. */
export interface PageResponseDto<T> {
	content: T[];
	totalElements: number;
	totalPages: number;
	size: number;
	/** Página actual (empieza en 0). */
	number: number;
}
