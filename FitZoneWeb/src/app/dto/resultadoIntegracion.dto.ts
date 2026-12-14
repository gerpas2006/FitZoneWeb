/** Estados posibles de una llamada a otra API del complejo. */
export type EstadoIntegracion = 'OK' | 'NO_APLICA' | 'RECHAZADO' | 'NO_DISPONIBLE';

/**
 * Resultado de integrar con otra API (en FitZone, la bonificación de parking
 * que se pide a ParkControl al registrar una entrada).
 */
export interface ResultadoIntegracionDto {
	/** Servicio consultado, p. ej. "PARKCONTROL". */
	servicio: string;
	/** Desenlace de la llamada. */
	estado: EstadoIntegracion;
	/** Texto explicativo para mostrar a la persona (no para decidir en código). */
	detalle: string;
	/** true solo si se aplicó la bonificación. */
	aplicado: boolean;
}
