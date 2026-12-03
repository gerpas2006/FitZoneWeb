/**
 * Monitor del gimnasio: imparte las actividades dirigidas.
 *
 * Refleja la entidad Monitor del backend tal y como la devuelve GET /api/v1/monitor/all
 * (mismos nombres de campo). La lista de actividades del monitor no se envía
 * porque en el backend está marcada con @JsonIgnore.
 */
export interface Monitor {
	id: string;
	nombre: string;
	/** Puede venir a null porque en la base de datos no es obligatorio. */
	apellido: string | null;
}
