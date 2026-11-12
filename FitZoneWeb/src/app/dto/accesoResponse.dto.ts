export interface AccesoResponseDto {
	id: string;
	fechaHoraEntrada: string | null;
	fechaHoraSalida: string | null;
	resultado: boolean;
	motivoRechazo: string | null;
	bonificacionParkingAplicada: boolean;
	socioId: string;
    socioNombre: string;
}
