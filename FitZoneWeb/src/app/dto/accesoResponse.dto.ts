import { ResultadoIntegracionDto } from './resultadoIntegracion.dto';

export interface AccesoResponseDto {
	id: string;
	fechaHoraEntrada: string | null;
	fechaHoraSalida: string | null;
	resultado: boolean;
	estadoAcceso: string;
	motivoRechazo: string | null;
	bonificacionParkingAplicada: boolean;
	socioId: string;
    socioNombre: string;
}

/**
 * Respuesta del torno al registrar una ENTRADA. Es como AccesoResponseDto pero
 * incluye el bloque `integracion` con el resultado de pedir la bonificación de
 * parking a ParkControl. La salida y el listado de accesos recientes no lo traen.
 */
export interface AccesoIntegracionResponseDto extends AccesoResponseDto {
	integracion: ResultadoIntegracionDto;
}
