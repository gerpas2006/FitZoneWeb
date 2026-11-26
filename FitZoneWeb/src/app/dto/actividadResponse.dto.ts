export interface ActividadResponseDto {
	id: string;
	nombre: string;
	fechaHora: string;
	duracionMinutos: number;
	sala: string;
	aforoMaximo: number;
	reservasActuales: number;
	plazasDisponibles: number;
	monitorId: string | null;
}