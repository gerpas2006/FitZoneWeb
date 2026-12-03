/**
 * Datos que se envían a POST /api/v1/actividad/crear para crear una actividad.
 * Mismos campos que el record CrearActividadRequest del backend.
 */
export interface CrearActividadRequestDto {
	nombre: string;
	/** Fecha y hora de inicio en formato ISO local: "2026-12-10T18:00". */
	fechaHora: string;
	duracionMinutos: number;
	sala: string;
	aforoMaximo: number;
	/** Id del monitor que impartirá la actividad. */
	monitorId: string;
}
